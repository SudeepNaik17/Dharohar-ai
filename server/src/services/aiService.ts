import { env } from '../config/env';
import { prisma } from '../config/prisma';
import { ciContains } from '../utils/pagination';

export interface VerifiedSource {
  id: string;
  type: 'heritage' | 'story' | 'archive';
  title: string;
  subtitle?: string;
  url: string;
  state?: string;
}

export interface AIResponseResult {
  reply: string;
  sources: VerifiedSource[];
  relatedHeritage: Array<{ id: string; title: string; slug: string; coverImageUrl: string; state: string; category: string }>;
  isVerified: boolean;
  provider: 'groq' | 'gemini' | 'archive-fallback';
  disclaimer: string;
}

async function gatherVerifiedContext(query: string) {
  const tokens = query
    .toLowerCase()
    .replace(/[^\w\s]/g, ' ')
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !['the', 'and', 'about', 'tell', 'what', 'explain', 'india', 'indian', 'are', 'for', 'with', 'suggest', 'places', 'visit', 'history', 'importance'].includes(w));

  const searchTerms = tokens.length > 0 ? tokens.slice(0, 6) : [query.trim()].filter(Boolean);

  const heritageItems = await prisma.heritageItem.findMany({
    where: {
      status: 'PUBLISHED',
      ...(searchTerms.length > 0
        ? {
            OR: searchTerms.flatMap((term) => [
              { title: ciContains(term) },
              { shortDescription: ciContains(term) },
              { historicalBackground: ciContains(term) },
              { architecturalInfo: ciContains(term) },
              { culturalSignificance: ciContains(term) },
              { location: { state: ciContains(term) } },
              { location: { city: ciContains(term) } },
              { category: { name: ciContains(term) } },
            ]),
          }
        : {}),
    },
    include: { location: true, category: true },
    orderBy: [{ isFeatured: 'desc' }, { viewCount: 'desc' }],
    take: 6,
  });

  const culturalStories = await prisma.culturalStory.findMany({
    where: {
      status: 'PUBLISHED',
      ...(searchTerms.length > 0
        ? {
            OR: searchTerms.flatMap((term) => [
              { title: ciContains(term) },
              { summary: ciContains(term) },
              { content: ciContains(term) },
              { state: ciContains(term) },
              { region: ciContains(term) },
              { storyType: ciContains(term) },
            ]),
          }
        : {}),
    },
    orderBy: [{ isFeatured: 'desc' }, { viewCount: 'desc' }],
    take: 4,
  });

  const archiveResources = await prisma.archiveResource.findMany({
    where: {
      status: 'PUBLISHED',
      ...(searchTerms.length > 0
        ? {
            OR: searchTerms.flatMap((term) => [
              { title: ciContains(term) },
              { description: ciContains(term) },
              { state: ciContains(term) },
              { tagsCsv: ciContains(term) },
            ]),
          }
        : {}),
    },
    take: 4,
  });

  // Fallback to featured records if specific query yielded nothing
  const fallbackHeritage =
    heritageItems.length === 0
      ? await prisma.heritageItem.findMany({
          where: { status: 'PUBLISHED' },
          include: { location: true, category: true },
          orderBy: [{ isFeatured: 'desc' }, { popularityScore: 'desc' }],
          take: 4,
        })
      : [];

  return {
    heritageItems,
    culturalStories,
    archiveResources,
    fallbackHeritage,
  };
}

function formatLanguageInstruction(lang: string): string {
  if (lang === 'kn') return 'Respond clearly in Kannada (ಕನ್ನಡ), preserving proper historical nouns and keeping verified facts accurate.';
  if (lang === 'hi') return 'Respond clearly in Hindi (हिन्दी), preserving proper historical nouns and keeping verified facts accurate.';
  return 'Respond clearly in concise, scholarly yet accessible English.';
}

async function callGroqAPI(messages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }>): Promise<{ text: string; model: string } | null> {
  if (!env.groqApiKey) return null;
  const candidateModels = Array.from(
    new Set([env.groqModel, 'openai/gpt-oss-120b', 'openai/gpt-oss-20b', 'qwen/qwen3.8-27b'])
  );

  for (const model of candidateModels) {
    try {
      const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${env.groqApiKey}`,
        },
        body: JSON.stringify({
          model,
          messages,
          temperature: 0.35,
          max_tokens: 700,
        }),
      });

      if (!response.ok) {
        const errBody = await response.text().catch(() => '');
        console.warn(`[AI] Groq model "${model}" returned status ${response.status}:`, errBody.slice(0, 180));
        if (response.status === 404 || response.status === 400) continue;
        return null;
      }

      const data = (await response.json()) as {
        choices?: Array<{ message?: { content?: string } }>;
      };
      const text = data?.choices?.[0]?.message?.content?.trim();
      if (text) return { text, model };
    } catch (err) {
      console.warn(`[AI] Groq call failed for "${model}":`, err);
    }
  }
  return null;
}

async function callGeminiAPI(prompt: string): Promise<string | null> {
  if (!env.geminiApiKey) return null;
  try {
    const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      env.geminiModel
    )}:generateContent?key=${encodeURIComponent(env.geminiApiKey)}`;

    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contents: [{ role: 'user', parts: [{ text: prompt }] }],
        generationConfig: {
          temperature: 0.35,
          maxOutputTokens: 700,
        },
      }),
    });

    if (!response.ok) {
      console.warn('[AI] Gemini API returned status', response.status);
      return null;
    }

    const data = (await response.json()) as {
      candidates?: Array<{ content?: { parts?: Array<{ text?: string }> } }>;
    };
    const text = data?.candidates?.[0]?.content?.parts?.[0]?.text;
    return text?.trim() || null;
  } catch (err) {
    console.warn('[AI] Gemini API call failed:', err);
    return null;
  }
}

export async function generateHeritageChatReply(params: {
  message: string;
  language?: string;
  history?: Array<{ role: string; content: string }>;
}): Promise<AIResponseResult> {
  const lang = params.language || 'en';
  const normalizedMsg = params.message.trim().toLowerCase().replace(/[!.,?]+$/g, '');
  const isGreeting = ['hi', 'hello', 'hey', 'namaste', 'namaskara', 'hola', 'good morning', 'good afternoon', 'good evening', 'hii', 'hiii'].includes(normalizedMsg);

  // Friendly direct response for simple greetings when running without LLM
  if (isGreeting && !env.groqApiKey && !env.geminiApiKey) {
    const featured = await prisma.heritageItem.findMany({
      where: { status: 'PUBLISHED' },
      include: { location: true, category: true },
      orderBy: [{ isFeatured: 'desc' }, { popularityScore: 'desc' }],
      take: 4,
    });
    return {
      reply:
        lang === 'kn'
          ? 'ನಮಸ್ಕಾರ! ನಾನು **ಧರೋಹರ್ ಪರಂಪರೆ ಮಾರ್ಗದರ್ಶಿ**. ಹಂಪಿ, ಮೈಸೂರು ಅರಮನೆ, ಯಕ್ಷಗಾನ ಅಥವಾ ಕರ್ನಾಟಕದ ಹಬ್ಬಗಳ ಬಗ್ಗೆ ಕೇಳಿ!'
          : lang === 'hi'
            ? 'नमस्ते! मैं **धरोहर विरासत मार्गदर्शक** हूँ। हम्पी, मैसूर पैलेस, यक्षगान या भारतीय त्यौहारों के बारे में पूछें!'
            : 'Namaste! 👋 I am the **Dharohar Heritage Guide**. How can I help you explore Indian cultural heritage today?\n\nYou can ask me things like:\n• *Tell me about Hampi*\n• *What is the history of Mysore Palace?*\n• *Explain Yakshagana tradition*\n• *Traditional festivals of Karnataka*',
      sources: featured.map((h) => ({
        id: h.id,
        type: 'heritage' as const,
        title: h.title,
        subtitle: `${h.category.name} • ${h.location?.state || 'India'}`,
        url: `/heritage/${h.slug}`,
      })),
      relatedHeritage: featured.map((h) => ({
        id: h.id,
        title: h.title,
        slug: h.slug,
        coverImageUrl: h.coverImageUrl,
        state: h.location?.state || 'India',
        category: h.category.name,
      })),
      isVerified: true,
      provider: 'archive-fallback',
      disclaimer: 'Add GROQ_API_KEY in server/.env and restart the backend for live Groq conversational replies.',
    };
  }

  const context = isGreeting
    ? { heritageItems: [], culturalStories: [], archiveResources: [], fallbackHeritage: [] }
    : await gatherVerifiedContext(params.message);

  const sources: VerifiedSource[] = [
    ...context.heritageItems.map((h) => ({
      id: h.id,
      type: 'heritage' as const,
      title: h.title,
      subtitle: `${h.category.name} • ${h.location?.state || 'India'}`,
      url: `/heritage/${h.slug}`,
      state: h.location?.state,
    })),
    ...context.culturalStories.map((s) => ({
      id: s.id,
      type: 'story' as const,
      title: s.title,
      subtitle: `${s.storyType.replace('_', ' ')} • ${s.state}`,
      url: `/stories?highlight=${s.slug}`,
      state: s.state,
    })),
    ...context.archiveResources.map((a) => ({
      id: a.id,
      type: 'archive' as const,
      title: a.title,
      subtitle: `${a.resourceType.replace('_', ' ')} • ${a.historicalDate || 'Archival record'}`,
      url: `/archive?resource=${a.slug}`,
      state: a.state || undefined,
    })),
  ];

  const relatedSource = context.heritageItems.length > 0 ? context.heritageItems : context.fallbackHeritage;
  const relatedHeritage = relatedSource.slice(0, 4).map((h) => ({
    id: h.id,
    title: h.title,
    slug: h.slug,
    coverImageUrl: h.coverImageUrl,
    state: h.location?.state || 'India',
    category: h.category.name,
  }));

  const contextBlock = [
    context.heritageItems.length
      ? `VERIFIED HERITAGE RECORDS:\n${context.heritageItems
          .map(
            (h) =>
              `- ${h.title} (${h.location?.city}, ${h.location?.state}; Period: ${h.historicalPeriod}; Category: ${h.category.name}${h.unescoStatus ? '; UNESCO World Heritage' : ''}): ${h.shortDescription}\n  Background: ${h.historicalBackground.slice(0, 420)}\n  Significance: ${h.culturalSignificance.slice(0, 260)}`
          )
          .join('\n')}`
      : '',
    context.culturalStories.length
      ? `VERIFIED CULTURAL STORIES & TRADITIONS:\n${context.culturalStories
          .map(
            (s) =>
              `- ${s.title} (${s.storyType}, ${s.region}, ${s.state}): ${s.summary}\n  Importance: ${s.historicalImportance.slice(0, 300)}`
          )
          .join('\n')}`
      : '',
    context.archiveResources.length
      ? `ARCHIVAL RESOURCES:\n${context.archiveResources
          .map((a) => `- ${a.title} (${a.resourceType}, ${a.historicalDate || 'undated'}): ${a.description.slice(0, 220)}`)
          .join('\n')}`
      : '',
  ]
    .filter(Boolean)
    .join('\n\n');

  const hasGroundedMatches =
    context.heritageItems.length > 0 || context.culturalStories.length > 0 || context.archiveResources.length > 0;

  const systemRules = `You are Dharohar's scholarly Cultural Heritage Assistant.
STRICT RULES:
1. Prioritize ONLY the verified records provided below whenever they cover the question.
2. Never fabricate dates, archaeological citations, or unverified claims as established facts.
3. Explicitly note when information comes from the Dharohar Portal archive versus general historical context.
4. If uncertain, state clearly that the claim requires archival verification.
5. ${formatLanguageInstruction(lang)}

${contextBlock || 'No directly matching records found in the portal database for this query.'}`;

  if (env.groqApiKey) {
    const groqMessages: Array<{ role: 'system' | 'user' | 'assistant'; content: string }> = [
      {
        role: 'system',
        content: isGreeting
          ? `You are Dharohar's warm, helpful Cultural Heritage Assistant. Respond naturally and briefly to the user's greeting and invite them to ask about Indian monuments, temples, festivals, folk arts, or manuscripts. ${formatLanguageInstruction(lang)}`
          : systemRules,
      },
      ...(params.history || []).slice(-6).map((m) => ({
        role: (m.role === 'USER' ? 'user' : 'assistant') as 'user' | 'assistant',
        content: m.content.slice(0, 600),
      })),
      { role: 'user', content: params.message },
    ];

    const groqReply = await callGroqAPI(groqMessages);
    if (groqReply) {
      return {
        reply: groqReply.text,
        sources,
        relatedHeritage,
        isVerified: hasGroundedMatches || isGreeting,
        provider: 'groq',
        disclaimer: isGreeting
          ? `Connected to live Groq AI (${groqReply.model}).`
          : hasGroundedMatches
            ? `Generated with Groq (${groqReply.model}) grounded in Dharohar Portal records. Always verify scholarly citations against linked archive sources.`
            : `AI-generated response via Groq (${groqReply.model}) — no direct match found in the Dharohar database. Treat unlinked claims as needing verification.`,
      };
    }
  }

  if (env.geminiApiKey) {
    const historySnippet = (params.history || [])
      .slice(-4)
      .map((m) => `${m.role === 'USER' ? 'Visitor' : 'Assistant'}: ${m.content.slice(0, 250)}`)
      .join('\n');

    const prompt = `${systemRules}

${historySnippet ? `RECENT CONVERSATION:\n${historySnippet}\n` : ''}
VISITOR QUESTION: ${params.message}

Write a clear, helpful, well-structured response (short paragraphs or bullet points).`;

    const geminiReply = await callGeminiAPI(prompt);
    if (geminiReply) {
      return {
        reply: geminiReply,
        sources,
        relatedHeritage,
        isVerified: hasGroundedMatches,
        provider: 'gemini',
        disclaimer: hasGroundedMatches
          ? 'Generated with Gemini AI grounded in Dharohar Portal records. Always verify scholarly citations against linked archive sources.'
          : 'AI-generated general response — no direct match found in the Dharohar database. Treat unlinked claims as needing verification.',
      };
    }
  }

  // Grounded local archive fallback (works out-of-the-box without requiring GEMINI_API_KEY)
  if (hasGroundedMatches) {
    const sections: string[] = [];

    if (context.heritageItems.length > 0) {
      sections.push(
        `**From the Dharohar Heritage Records:**\n\n` +
          context.heritageItems
            .slice(0, 3)
            .map((h) => {
              const bits = [
                `**${h.title}** — *${h.location?.city || ''}, ${h.location?.state || 'India'}* (${h.historicalPeriod}${h.unescoStatus ? ', UNESCO World Heritage Site' : ''})`,
                h.shortDescription,
                h.historicalBackground.slice(0, 340) + (h.historicalBackground.length > 340 ? '…' : ''),
              ];
              return bits.join('\n');
            })
            .join('\n\n')
      );
    }

    if (context.culturalStories.length > 0) {
      sections.push(
        `**Related Intangible Heritage & Traditions:**\n\n` +
          context.culturalStories
            .slice(0, 3)
            .map(
              (s) =>
                `**${s.title}** (*${s.region}, ${s.state}* — ${s.storyType.replace('_', ' ')}): ${s.summary}`
            )
            .join('\n\n')
      );
    }

    if (context.archiveResources.length > 0) {
      sections.push(
        `**Archival Materials Available:**\n` +
          context.archiveResources
            .slice(0, 3)
            .map((a) => `• **${a.title}** (${a.resourceType.replace('_', ' ')}, ${a.historicalDate || 'Historical'})`)
            .join('\n')
      );
    }

    const langNote =
      lang !== 'en'
        ? `\n\n*Note: Configure \`GROQ_API_KEY\` on the backend for full conversational responses in ${lang === 'kn' ? 'Kannada' : 'Hindi'}. Above are verified archive records.*`
        : '';

    return {
      reply: sections.join('\n\n---\n\n') + langNote,
      sources,
      relatedHeritage,
      isVerified: true,
      provider: 'archive-fallback',
      disclaimer:
        'Grounded directly from Dharohar Portal database records (local archive mode). Add GROQ_API_KEY in server/.env to enable live Groq AI responses.',
    };
  }

  if (isGreeting) {
    const featured = await prisma.heritageItem.findMany({
      where: { status: 'PUBLISHED' },
      include: { location: true, category: true },
      orderBy: [{ isFeatured: 'desc' }, { popularityScore: 'desc' }],
      take: 4,
    });
    return {
      reply:
        lang === 'kn'
          ? 'ನಮಸ್ಕಾರ! ನಾನು **ಧರೋಹರ್ ಪರಂಪರೆ ಮಾರ್ಗದರ್ಶಿ**. ಹಂಪಿ, ಮೈಸೂರು ಅರಮನೆ, ಯಕ್ಷಗಾನ ಅಥವಾ ಕರ್ನಾಟಕದ ಹಬ್ಬಗಳ ಬಗ್ಗೆ ಕೇಳಿ!'
          : lang === 'hi'
            ? 'नमस्ते! मैं **धरोहर विरासत मार्गदर्शक** हूँ। हम्पी, मैसूर पैलेस, यक्षगान या भारतीय त्यौहारों के बारे में पूछें!'
            : 'Namaste! 👋 I am the **Dharohar Heritage Guide**. How can I help you explore Indian cultural heritage today?\n\nYou can ask me things like:\n• *Tell me about Hampi*\n• *What is the history of Mysore Palace?*\n• *Explain Yakshagana tradition*\n• *Traditional festivals of Karnataka*',
      sources: featured.map((h) => ({
        id: h.id,
        type: 'heritage' as const,
        title: h.title,
        subtitle: `${h.category.name} • ${h.location?.state || 'India'}`,
        url: `/heritage/${h.slug}`,
      })),
      relatedHeritage: featured.map((h) => ({
        id: h.id,
        title: h.title,
        slug: h.slug,
        coverImageUrl: h.coverImageUrl,
        state: h.location?.state || 'India',
        category: h.category.name,
      })),
      isVerified: true,
      provider: 'archive-fallback',
      disclaimer: 'Add a valid GROQ_API_KEY in server/.env and restart the backend for live Groq replies.',
    };
  }

  return {
    reply:
      `I could not find an exact verified record matching **"${params.message}"** in the Dharohar archive yet.\n\n` +
      `To keep historical information accurate, I avoid inventing unverified claims. Here are some curated sites you can ask about or explore:\n` +
      context.fallbackHeritage
        .map((h) => `• **${h.title}** (${h.location?.state || 'India'} — ${h.category.name})`)
        .join('\n') +
      `\n\nYou can also contribute verified knowledge using the **Contribute** page.`,
    sources: context.fallbackHeritage.map((h) => ({
      id: h.id,
      type: 'heritage' as const,
      title: h.title,
      subtitle: `${h.category.name} • ${h.location?.state || 'India'}`,
      url: `/heritage/${h.slug}`,
    })),
    relatedHeritage,
    isVerified: false,
    provider: 'archive-fallback',
    disclaimer:
      'No matching verified record found. Avoid treating unverified claims as historical fact. Add GROQ_API_KEY in server/.env to enable live Groq AI.',
  };
}

export async function summarizeHeritageText(params: {
  text: string;
  title?: string;
  language?: string;
}): Promise<{ summary: string; provider: 'groq' | 'gemini' | 'archive-fallback'; disclaimer: string }> {
  const cleanText = params.text.trim();
  const lang = params.language || 'en';

  const summaryPrompt = `Summarize the following historical heritage text accurately in 3 concise sentences without adding unverified facts.
${formatLanguageInstruction(lang)}
${params.title ? `Title: ${params.title}\n` : ''}
Text:
${cleanText.slice(0, 6000)}`;

  if (env.groqApiKey) {
    const reply = await callGroqAPI([
      { role: 'system', content: 'You are a concise, historically accurate archival summarizer.' },
      { role: 'user', content: summaryPrompt },
    ]);
    if (reply) {
      return {
        summary: reply.text,
        provider: 'groq',
        disclaimer: `AI-generated summary from provided portal text via Groq (${reply.model}).`,
      };
    }
  }

  if (env.geminiApiKey) {
    const reply = await callGeminiAPI(summaryPrompt);
    if (reply) {
      return {
        summary: reply,
        provider: 'gemini',
        disclaimer: 'AI-generated summary from provided portal text via Gemini API.',
      };
    }
  }

  // Deterministic extractive summary fallback
  const sentences = cleanText
    .replace(/\s+/g, ' ')
    .split(/(?<=[.!?])\s+/)
    .filter((s) => s.length > 25);

  const summary =
    sentences.length >= 2
      ? sentences.slice(0, 3).join(' ')
      : cleanText.slice(0, 320) + (cleanText.length > 320 ? '…' : '');

  return {
    summary,
    provider: 'archive-fallback',
    disclaimer: 'Extractive summary derived directly from verified portal text (add GROQ_API_KEY for AI summaries).',
  };
}

export function getAIStatus() {
  const activeMode = env.groqApiKey ? 'groq' : env.geminiApiKey ? 'gemini' : 'archive-fallback';
  return {
    groqConfigured: Boolean(env.groqApiKey),
    groqModel: env.groqModel,
    geminiConfigured: Boolean(env.geminiApiKey),
    model: env.groqApiKey ? env.groqModel : env.geminiModel,
    activeMode,
  };
}

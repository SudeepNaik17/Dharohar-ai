import React, { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, Send, ShieldCheck, AlertCircle, MessageSquare, ExternalLink } from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { apiRequest } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import type { VerifiedSource } from '@/types';

interface ChatMsg {
  role: 'USER' | 'ASSISTANT';
  content: string;
  sources?: VerifiedSource[];
  isVerified?: boolean;
  provider?: string;
  disclaimer?: string;
}

const SUGGESTIONS = [
  'Tell me about Hampi',
  'History of Mysore Palace',
  'Explain Yakshagana tradition',
  'Traditional festivals of Karnataka',
  'Ancient Indian temples',
];

function renderFormattedText(text: string) {
  return text.split('\n').map((line, i) => {
    const html = line
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')
      .replace(/\*(.+?)\*/g, '<em>$1</em>');
    if (line.trim() === '---') {
      return <hr key={i} className="my-2 border-border" />;
    }
    return <p key={i} className="leading-relaxed min-h-[0.75rem]" dangerouslySetInnerHTML={{ __html: html }} />;
  });
}

export function HeritageAssistantWidget() {
  const { language, t } = useLanguage();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [conversationId, setConversationId] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMsg[]>([
    {
      role: 'ASSISTANT',
      content:
        'Namaste! I am the **Dharohar Heritage Guide**. Ask me about monuments, dynasties, temples, festivals, or manuscripts — I prioritize verified records stored inside the portal.',
      isVerified: true,
    },
  ]);

  const scrollRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, open]);

  const sendMessage = async (textOverride?: string) => {
    const q = (textOverride ?? input).trim();
    if (!q || loading) return;
    setInput('');
    setMessages((prev) => [...prev, { role: 'USER', content: q }]);
    setLoading(true);

    try {
      const res = await apiRequest<{
        success: boolean;
        conversationId: string;
        reply: string;
        sources: VerifiedSource[];
        isVerified: boolean;
        provider: string;
        disclaimer: string;
      }>('/ai/chat', {
        method: 'POST',
        body: JSON.stringify({
          message: q,
          conversationId,
          language,
        }),
      });
      setConversationId(res.conversationId);
      setMessages((prev) => [
        ...prev,
        {
          role: 'ASSISTANT',
          content: res.reply,
          sources: res.sources,
          isVerified: res.isVerified,
          provider: res.provider,
          disclaimer: res.disclaimer,
        },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'ASSISTANT',
          content: (err as Error).message || 'Unable to reach the Heritage Assistant right now.',
          isVerified: false,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      {/* Toggle Button */}
      <button
        onClick={() => setOpen((v) => !v)}
        className="fixed bottom-5 right-5 z-40 h-13 px-4 py-3 rounded-full bg-navy-900 dark:bg-gold-500 text-ivory-50 dark:text-navy-950 shadow-editorial-lg hover:scale-105 transition-transform flex items-center gap-2 font-medium text-sm border border-gold-400/40"
        aria-label="Open Dharohar AI Heritage Guide"
      >
        {open ? <X className="h-5 w-5" /> : <Sparkles className="h-4 w-4 text-gold-400 dark:text-navy-950" />}
        <span className="hidden sm:inline">{open ? 'Close Guide' : t.ai.title}</span>
      </button>

      {/* Chat Panel */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.96 }}
            transition={{ duration: 0.22 }}
            className="fixed bottom-20 right-4 sm:right-5 z-50 w-[calc(100vw-2rem)] sm:w-[400px] h-[540px] max-h-[75vh] rounded-2xl border border-border bg-card shadow-editorial-lg flex flex-col overflow-hidden"
          >
            {/* Header */}
            <div className="bg-navy-950 text-ivory-50 px-4 py-3.5 flex items-center justify-between border-b border-navy-800">
              <div className="flex items-center gap-2.5">
                <div className="h-8 w-8 rounded-lg bg-gold-500/20 border border-gold-400/40 flex items-center justify-center">
                  <Sparkles className="h-4 w-4 text-gold-300" />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-semibold">{t.ai.title}</h3>
                  <p className="text-[11px] text-navy-200">{t.ai.subtitle}</p>
                </div>
              </div>
              <button
                onClick={() => setOpen(false)}
                className="text-navy-300 hover:text-ivory-50"
                aria-label="Close chat"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Messages */}
            <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-3.5 bg-background/60">
              {messages.map((m, idx) => (
                <div
                  key={idx}
                  className={m.role === 'USER' ? 'flex justify-end' : 'flex justify-start'}
                >
                  <div
                    className={
                      m.role === 'USER'
                        ? 'max-w-[82%] rounded-2xl rounded-br-sm bg-navy-900 dark:bg-gold-500 text-ivory-50 dark:text-navy-950 px-3.5 py-2.5 text-sm'
                        : 'max-w-[92%] rounded-2xl rounded-bl-sm border border-border bg-card text-foreground px-3.5 py-3 text-xs sm:text-sm space-y-2 shadow-sm'
                    }
                  >
                    {m.role === 'ASSISTANT' && m.provider && (
                      <div className="flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider">
                        {m.isVerified ? (
                          <span className="inline-flex items-center gap-1 text-sage-600 dark:text-sage-400">
                            <ShieldCheck className="h-3 w-3" /> Verified Archive Grounded
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-gold-600 dark:text-gold-400">
                            <AlertCircle className="h-3 w-3" /> Needs Verification
                          </span>
                        )}
                      </div>
                    )}
                    <div className="space-y-1">{renderFormattedText(m.content)}</div>
                    {m.sources && m.sources.length > 0 && (
                      <div className="pt-2 border-t border-border/60 space-y-1">
                        <span className="text-[10px] uppercase tracking-wider font-semibold text-muted-foreground">
                          Portal Sources
                        </span>
                        <div className="flex flex-wrap gap-1.5">
                          {m.sources.slice(0, 4).map((s) => (
                            <Link
                              key={s.id}
                              to={s.url}
                              onClick={() => setOpen(false)}
                              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-muted hover:bg-gold-500/20 text-[11px] font-medium transition-colors"
                            >
                              {s.title} <ExternalLink className="h-2.5 w-2.5" />
                            </Link>
                          ))}
                        </div>
                      </div>
                    )}
                    {m.disclaimer && (
                      <p className="text-[10px] text-muted-foreground italic pt-1 border-t border-border/40">
                        {m.disclaimer}
                      </p>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex items-center gap-2 text-xs text-muted-foreground pl-1">
                  <MessageSquare className="h-3.5 w-3.5 animate-pulse text-gold-500" />
                  Searching verified heritage records…
                </div>
              )}

              {messages.length <= 1 && (
                <div className="pt-2 flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((s) => (
                    <button
                      key={s}
                      onClick={() => sendMessage(s)}
                      className="text-left text-[11px] px-2.5 py-1.5 rounded-full border border-border bg-card hover:border-gold-400 hover:bg-gold-500/10 transition-colors"
                    >
                      {s}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Composer */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                sendMessage();
              }}
              className="p-3 border-t border-border bg-card flex gap-2"
            >
              <input
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder={t.ai.placeholder}
                className="flex-1 h-9 px-3 rounded-lg border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <button
                type="submit"
                disabled={loading || !input.trim()}
                className="h-9 px-3 rounded-lg bg-gold-500 hover:bg-gold-400 text-navy-950 font-semibold disabled:opacity-50 flex items-center gap-1 text-xs"
                aria-label="Send message"
              >
                <Send className="h-3.5 w-3.5" />
              </button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}

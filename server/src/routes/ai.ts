import { Router } from 'express';
import { prisma } from '../config/prisma';
import { optionalAuth } from '../middleware/auth';
import { asyncHandler, validateBody } from '../middleware/errorHandler';
import { aiLimiter } from '../middleware/rateLimiter';
import { aiChatSchema, aiSummarizeSchema } from '../validators/schemas';
import {
  generateHeritageChatReply,
  summarizeHeritageText,
  getAIStatus,
} from '../services/aiService';

const router = Router();

// GET /api/ai/status
router.get('/status', (_req, res) => {
  res.json({ success: true, ...getAIStatus() });
});

// POST /api/ai/chat
router.post(
  '/chat',
  aiLimiter,
  optionalAuth,
  validateBody(aiChatSchema),
  asyncHandler(async (req, res) => {
    const { message, conversationId, sessionId, language } = req.body;

    let conversation = conversationId
      ? await prisma.aIConversation.findUnique({
          where: { id: conversationId },
          include: { messages: { orderBy: { createdAt: 'asc' }, take: 10 } },
        })
      : null;

    if (!conversation) {
      conversation = await prisma.aIConversation.create({
        data: {
          userId: req.user?.id || null,
          sessionId: sessionId || null,
          title: message.slice(0, 60),
          language,
        },
        include: { messages: true },
      });
    }

    await prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'USER',
        content: message,
      },
    });

    const result = await generateHeritageChatReply({
      message,
      language,
      history: conversation.messages.map((m) => ({ role: m.role, content: m.content })),
    });

    await prisma.aIMessage.create({
      data: {
        conversationId: conversation.id,
        role: 'ASSISTANT',
        content: result.reply,
        sourcesJson: JSON.stringify(result.sources),
        isVerified: result.isVerified,
        provider: result.provider,
      },
    });

    res.json({
      success: true,
      conversationId: conversation.id,
      ...result,
    });
  })
);

// POST /api/ai/summarize
router.post(
  '/summarize',
  aiLimiter,
  optionalAuth,
  validateBody(aiSummarizeSchema),
  asyncHandler(async (req, res) => {
    const result = await summarizeHeritageText(req.body);
    res.json({ success: true, ...result });
  })
);

export default router;

import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, optionalAuth } from '../middleware/auth';
import { asyncHandler } from '../middleware/errorHandler';
import { performGlobalSearch } from '../services/searchService';
import { ciContains } from '../utils/pagination';

const router = Router();

// GET /api/search
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const query = typeof req.query.q === 'string' ? req.query.q : '';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const type = typeof req.query.type === 'string' ? req.query.type : 'all';
    const tag = typeof req.query.tag === 'string' ? req.query.tag : undefined;

    const results = await performGlobalSearch(
      { query, category, state, type, tag },
      req.user?.id
    );

    res.json({ success: true, ...results });
  })
);

// GET /api/search/suggestions
router.get(
  '/suggestions',
  asyncHandler(async (req, res) => {
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    if (q.length < 2) {
      const popular = await prisma.heritageItem.findMany({
        where: { status: 'PUBLISHED' },
        select: { title: true, slug: true, category: { select: { name: true } } },
        orderBy: { popularityScore: 'desc' },
        take: 6,
      });
      res.json({
        success: true,
        suggestions: popular.map((p) => ({
          label: p.title,
          type: 'heritage',
          subtitle: p.category.name,
          url: `/heritage/${p.slug}`,
        })),
      });
      return;
    }

    const [heritage, stories] = await Promise.all([
      prisma.heritageItem.findMany({
        where: {
          status: 'PUBLISHED',
          OR: [{ title: ciContains(q) }, { location: { state: ciContains(q) } }, { location: { city: ciContains(q) } }],
        },
        select: { title: true, slug: true, location: { select: { state: true } } },
        take: 5,
      }),
      prisma.culturalStory.findMany({
        where: {
          status: 'PUBLISHED',
          OR: [{ title: ciContains(q) }, { state: ciContains(q) }],
        },
        select: { title: true, slug: true, state: true },
        take: 4,
      }),
    ]);

    res.json({
      success: true,
      suggestions: [
        ...heritage.map((h) => ({
          label: h.title,
          type: 'heritage',
          subtitle: h.location?.state || 'India',
          url: `/heritage/${h.slug}`,
        })),
        ...stories.map((s) => ({
          label: s.title,
          type: 'story',
          subtitle: s.state,
          url: `/stories?highlight=${s.slug}`,
        })),
      ],
    });
  })
);

// GET /api/search/recent — user's recent searches
router.get(
  '/recent',
  authenticate,
  asyncHandler(async (req, res) => {
    const recent = await prisma.searchHistory.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 10,
    });
    res.json({ success: true, data: recent });
  })
);

export default router;

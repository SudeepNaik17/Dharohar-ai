import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { parsePagination, buildPaginationMeta, slugify, ciContains } from '../utils/pagination';
import { storyCreateSchema } from '../validators/schemas';

const router = Router();

// GET /api/stories
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 12);
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const storyType = typeof req.query.type === 'string' ? req.query.type : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const featured = req.query.featured === 'true';
    const includeAll = req.query.includeAll === 'true' && req.user?.role === 'ADMIN';

    const where = {
      ...(includeAll ? {} : { status: 'PUBLISHED' }),
      ...(featured ? { isFeatured: true } : {}),
      ...(storyType && storyType !== 'all' ? { storyType } : {}),
      ...(state && state !== 'all' ? { state } : {}),
      ...(q
        ? {
            OR: [
              { title: ciContains(q) },
              { summary: ciContains(q) },
              { content: ciContains(q) },
              { region: ciContains(q) },
              { state: ciContains(q) },
              { storyType: ciContains(q) },
            ],
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      prisma.culturalStory.count({ where }),
      prisma.culturalStory.findMany({
        where,
        orderBy: [{ isFeatured: 'desc' }, { viewCount: 'desc' }, { createdAt: 'desc' }],
        skip,
        take: limit,
      }),
    ]);

    res.json({
      success: true,
      data,
      pagination: buildPaginationMeta(total, page, limit),
    });
  })
);

// GET /api/stories/:idOrSlug
router.get(
  '/:idOrSlug',
  asyncHandler(async (req, res) => {
    const story = await prisma.culturalStory.findFirst({
      where: {
        OR: [{ id: req.params.idOrSlug }, { slug: req.params.idOrSlug }],
        status: 'PUBLISHED',
      },
    });
    if (!story) throw new AppError('Cultural story not found.', 404);

    prisma.culturalStory
      .update({
        where: { id: story.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => {});

    const related = await prisma.culturalStory.findMany({
      where: {
        status: 'PUBLISHED',
        id: { not: story.id },
        OR: [{ storyType: story.storyType }, { state: story.state }],
      },
      take: 3,
    });

    res.json({ success: true, data: story, related });
  })
);

// POST /api/stories — admin create
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validateBody(storyCreateSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;
    const baseSlug = slugify(d.title);
    const exists = await prisma.culturalStory.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const created = await prisma.culturalStory.create({
      data: {
        title: d.title,
        slug,
        storyType: d.storyType,
        summary: d.summary,
        content: d.content,
        culturalBackground: d.culturalBackground,
        historicalImportance: d.historicalImportance,
        region: d.region,
        state: d.state,
        country: d.country || 'India',
        seasonOrMonth: d.seasonOrMonth || null,
        coverImageUrl: d.coverImageUrl,
        audioUrl: d.audioUrl || null,
        videoUrl: d.videoUrl || null,
        contributorName: d.contributorName,
        referencesText: d.referencesText || null,
        isFeatured: d.isFeatured ?? false,
        status: d.status || 'PUBLISHED',
        isDemoData: false,
        authorId: req.user!.id,
      },
    });

    res.status(201).json({ success: true, message: 'Cultural story created.', data: created });
  })
);

// DELETE /api/stories/:id — admin delete
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (req, res) => {
    await prisma.culturalStory.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Cultural story deleted.' });
  })
);

export default router;

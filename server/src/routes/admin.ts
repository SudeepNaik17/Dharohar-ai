import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { adminUserUpdateSchema, contributionReviewSchema } from '../validators/schemas';
import { reviewContributionHandler } from './contributions';
import { safeJsonParse } from '../utils/pagination';
import { getStorageStatus } from '../services/storageService';
import { getAIStatus } from '../services/aiService';
import { env } from '../config/env';

const router = Router();

// Protect every route in /api/admin with ADMIN role
router.use(authenticate, authorize('ADMIN'));

// GET /api/admin/dashboard — real DB statistics
router.get(
  '/dashboard',
  asyncHandler(async (_req, res) => {
    const [
      totalHeritage,
      publishedHeritage,
      totalArchive,
      totalUsers,
      totalContributions,
      pendingContributions,
      approvedContributions,
      totalStories,
      pendingReviews,
      newsletterCount,
      mostViewed,
      recentContributions,
    ] = await Promise.all([
      prisma.heritageItem.count(),
      prisma.heritageItem.count({ where: { status: 'PUBLISHED' } }),
      prisma.archiveResource.count(),
      prisma.user.count(),
      prisma.contribution.count(),
      prisma.contribution.count({ where: { status: 'PENDING' } }),
      prisma.contribution.count({ where: { status: 'APPROVED' } }),
      prisma.culturalStory.count(),
      prisma.review.count({ where: { status: 'PENDING' } }),
      prisma.newsletterSubscriber.count({ where: { isActive: true } }),
      prisma.heritageItem.findMany({
        select: {
          id: true,
          title: true,
          slug: true,
          viewCount: true,
          status: true,
          coverImageUrl: true,
          category: { select: { name: true } },
          location: { select: { state: true } },
        },
        orderBy: { viewCount: 'desc' },
        take: 6,
      }),
      prisma.contribution.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        include: {
          submitter: { select: { email: true, profile: { select: { fullName: true } } } },
        },
      }),
    ]);

    res.json({
      success: true,
      stats: {
        totalHeritage,
        publishedHeritage,
        totalArchive,
        totalUsers,
        totalContributions,
        pendingContributions,
        approvedContributions,
        totalStories,
        pendingReviews,
        newsletterCount,
      },
      mostViewed,
      recentContributions,
    });
  })
);

// GET /api/admin/contributions
router.get(
  '/contributions',
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const rows = await prisma.contribution.findMany({
      where: status && status !== 'all' ? { status } : {},
      include: {
        submitter: { select: { id: true, email: true, role: true, profile: { select: { fullName: true } } } },
        reviewedBy: { select: { id: true, profile: { select: { fullName: true } } } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({
      success: true,
      data: rows.map((c) => ({
        ...c,
        mediaUrls: safeJsonParse<string[]>(c.mediaUrlsJson, []),
      })),
    });
  })
);

// PATCH /api/admin/contributions/:id
router.patch(
  '/contributions/:id',
  validateBody(contributionReviewSchema),
  asyncHandler(async (req, res) => {
    const updated = await reviewContributionHandler(req.params.id, req.user!.id, req.body);
    res.json({
      success: true,
      message: `Contribution status updated to ${updated.status}.`,
      data: updated,
    });
  })
);

// GET /api/admin/users
router.get(
  '/users',
  asyncHandler(async (_req, res) => {
    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        authProvider: true,
        lastLoginAt: true,
        createdAt: true,
        profile: true,
        _count: {
          select: { contributions: true, bookmarks: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: users });
  })
);

// PATCH /api/admin/users/:id
router.patch(
  '/users/:id',
  validateBody(adminUserUpdateSchema),
  asyncHandler(async (req, res) => {
    if (req.params.id === req.user!.id && req.body.status === 'SUSPENDED') {
      throw new AppError('Administrators cannot suspend their own active account.', 400);
    }

    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: {
        ...(req.body.role ? { role: req.body.role } : {}),
        ...(req.body.status ? { status: req.body.status } : {}),
      },
      select: {
        id: true,
        email: true,
        role: true,
        status: true,
        profile: true,
      },
    });

    res.json({ success: true, message: 'User updated successfully.', data: updated });
  })
);

// GET /api/admin/analytics — chart data from real database queries
router.get(
  '/analytics',
  asyncHandler(async (_req, res) => {
    const [categories, itemsByState, contribsByStatus, topItems, users, views, contributions] =
      await Promise.all([
        prisma.heritageCategory.findMany({
          include: { _count: { select: { items: true } } },
          orderBy: { sortOrder: 'asc' },
        }),
        prisma.heritageLocation.groupBy({
          by: ['state'],
          _count: { state: true },
          orderBy: { _count: { state: 'desc' } },
        }),
        prisma.contribution.groupBy({
          by: ['status'],
          _count: { status: true },
        }),
        prisma.heritageItem.findMany({
          select: { title: true, viewCount: true, popularityScore: true },
          orderBy: { viewCount: 'desc' },
          take: 8,
        }),
        prisma.user.findMany({ select: { createdAt: true } }),
        prisma.heritageViewLog.findMany({ select: { viewedAt: true } }),
        prisma.contribution.findMany({ select: { createdAt: true } }),
      ]);

    // Aggregate last 6 months activity
    const months: Array<{ key: string; label: string; users: number; views: number; contributions: number }> = [];
    const now = new Date();
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
      const label = d.toLocaleString('en-US', { month: 'short' });
      months.push({ key, label, users: 0, views: 0, contributions: 0 });
    }
    const monthMap = new Map(months.map((m) => [m.key, m]));
    for (const u of users) {
      const k = `${u.createdAt.getFullYear()}-${String(u.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthMap.has(k)) monthMap.get(k)!.users += 1;
    }
    for (const v of views) {
      const k = `${v.viewedAt.getFullYear()}-${String(v.viewedAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthMap.has(k)) monthMap.get(k)!.views += 1;
    }
    for (const c of contributions) {
      const k = `${c.createdAt.getFullYear()}-${String(c.createdAt.getMonth() + 1).padStart(2, '0')}`;
      if (monthMap.has(k)) monthMap.get(k)!.contributions += 1;
    }

    res.json({
      success: true,
      popularCategories: categories
        .filter((c) => c._count.items > 0)
        .map((c) => ({ name: c.name, count: c._count.items, color: c.colorHex })),
      itemsByState: itemsByState.map((s) => ({ state: s.state, count: s._count.state })),
      contributionStats: contribsByStatus.map((c) => ({ status: c.status, count: c._count.status })),
      mostVisited: topItems,
      monthlyActivity: months,
    });
  })
);

// GET /api/admin/settings — system config status (never returns raw secret keys)
router.get(
  '/settings',
  asyncHandler(async (_req, res) => {
    const [settings, languages, reviewCount] = await Promise.all([
      prisma.platformSetting.findMany({ orderBy: { key: 'asc' } }),
      prisma.language.findMany({ orderBy: { code: 'asc' } }),
      prisma.review.count({ where: { status: 'PENDING' } }),
    ]);

    res.json({
      success: true,
      settings,
      languages,
      pendingFeedbackReviews: reviewCount,
      system: {
        environment: env.nodeEnv,
        dbProvider: env.dbProvider,
        storage: getStorageStatus(),
        ai: getAIStatus(),
        googleOAuthConfigured: Boolean(env.googleClientId && env.googleClientSecret),
        smtpConfigured: Boolean(env.smtpHost),
      },
    });
  })
);

// PATCH /api/admin/settings/:key
router.patch(
  '/settings/:key',
  asyncHandler(async (req, res) => {
    const value = String(req.body?.value ?? '').trim();
    const updated = await prisma.platformSetting.upsert({
      where: { key: req.params.key },
      create: { key: req.params.key, value },
      update: { value },
    });
    res.json({ success: true, data: updated, message: 'Setting saved.' });
  })
);

// GET /api/admin/reviews — user corrections & feedback
router.get(
  '/reviews',
  asyncHandler(async (_req, res) => {
    const reviews = await prisma.review.findMany({
      include: {
        user: { select: { email: true, profile: { select: { fullName: true } } } },
        heritageItem: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
    res.json({ success: true, data: reviews });
  })
);

// PATCH /api/admin/reviews/:id
router.patch(
  '/reviews/:id',
  asyncHandler(async (req, res) => {
    const status = req.body?.status;
    if (!['PENDING', 'REVIEWED', 'ACCEPTED', 'DISMISSED'].includes(status)) {
      throw new AppError('Invalid review status.', 400);
    }
    const updated = await prisma.review.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json({ success: true, data: updated });
  })
);

export default router;

import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { parsePagination, buildPaginationMeta, slugify, ciContains } from '../utils/pagination';
import {
  heritageCreateSchema,
  heritageUpdateSchema,
  reviewCreateSchema,
} from '../validators/schemas';

const router = Router();

// GET /api/heritage/meta — public categories, states, historical periods & site stats
router.get(
  '/meta',
  asyncHandler(async (_req, res) => {
    const [categories, locations, periods, heritageCount, archiveCount, storyCount, contributorCount, userCount] =
      await Promise.all([
        prisma.heritageCategory.findMany({
          orderBy: { sortOrder: 'asc' },
          include: {
            _count: {
              select: { items: { where: { status: 'PUBLISHED' } } },
            },
          },
        }),
        prisma.heritageLocation.findMany({
          where: { heritageItem: { status: 'PUBLISHED' } },
          select: { state: true, country: true },
          distinct: ['state'],
          orderBy: { state: 'asc' },
        }),
        prisma.heritageItem.findMany({
          where: { status: 'PUBLISHED' },
          select: { historicalPeriod: true },
          distinct: ['historicalPeriod'],
        }),
        prisma.heritageItem.count({ where: { status: 'PUBLISHED' } }),
        prisma.archiveResource.count({ where: { status: 'PUBLISHED' } }),
        prisma.culturalStory.count({ where: { status: 'PUBLISHED' } }),
        prisma.contribution.count({ where: { status: 'APPROVED' } }),
        prisma.user.count(),
      ]);

    const states = locations.map((l) => l.state).filter(Boolean);
    const countries = Array.from(new Set(locations.map((l) => l.country).filter(Boolean)));
    const historicalPeriods = periods.map((p) => p.historicalPeriod).filter(Boolean).sort();

    res.json({
      success: true,
      categories,
      states,
      countries,
      historicalPeriods,
      stats: {
        heritageCount,
        archiveCount,
        storyCount,
        statesCount: states.length,
        approvedContributions: contributorCount,
        communityMembers: userCount,
      },
    });
  })
);

// GET /api/heritage/map — all published items with coordinates for Leaflet map
router.get(
  '/map',
  asyncHandler(async (req, res) => {
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';

    const items = await prisma.heritageItem.findMany({
      where: {
        status: 'PUBLISHED',
        location:
          state && state !== 'all'
            ? { is: { state } }
            : { isNot: null },
        ...(category && category !== 'all' ? { category: { slug: category } } : {}),
        ...(q
          ? {
              OR: [
                { title: ciContains(q) },
                { shortDescription: ciContains(q) },
                { location: { city: ciContains(q) } },
                { location: { state: ciContains(q) } },
                { category: { name: ciContains(q) } },
              ],
            }
          : {}),
      },
      include: {
        category: true,
        location: true,
      },
      orderBy: { popularityScore: 'desc' },
    });

    res.json({
      success: true,
      data: items
        .filter((i) => i.location !== null)
        .map((i) => ({
          id: i.id,
          title: i.title,
          slug: i.slug,
          shortDescription: i.shortDescription,
          coverImageUrl: i.coverImageUrl,
          historicalPeriod: i.historicalPeriod,
          unescoStatus: i.unescoStatus,
          category: {
            id: i.category.id,
            name: i.category.name,
            slug: i.category.slug,
            colorHex: i.category.colorHex,
            icon: i.category.icon,
          },
          location: i.location!,
        })),
    });
  })
);

// GET /api/heritage — searchable, filterable, paginated listing
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 12);
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const category = typeof req.query.category === 'string' ? req.query.category : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const period = typeof req.query.period === 'string' ? req.query.period : undefined;
    const heritageType = typeof req.query.heritageType === 'string' ? req.query.heritageType : undefined;
    const featured = req.query.featured === 'true';
    const sort = typeof req.query.sort === 'string' ? req.query.sort : 'popular';
    const includeAll = req.query.includeAll === 'true' && req.user?.role === 'ADMIN';
    const statusFilter =
      includeAll && typeof req.query.status === 'string' && req.query.status !== 'all'
        ? req.query.status
        : includeAll
          ? undefined
          : 'PUBLISHED';

    const where = {
      ...(statusFilter ? { status: statusFilter } : {}),
      ...(featured ? { isFeatured: true } : {}),
      ...(category && category !== 'all' ? { category: { slug: category } } : {}),
      ...(state && state !== 'all' ? { location: { state } } : {}),
      ...(period && period !== 'all' ? { historicalPeriod: period } : {}),
      ...(heritageType && heritageType !== 'all' ? { heritageType } : {}),
      ...(q
        ? {
            OR: [
              { title: ciContains(q) },
              { subtitle: ciContains(q) },
              { shortDescription: ciContains(q) },
              { detailedDescription: ciContains(q) },
              { historicalPeriod: ciContains(q) },
              { location: { city: ciContains(q) } },
              { location: { state: ciContains(q) } },
              { category: { name: ciContains(q) } },
            ],
          }
        : {}),
    };

    const orderBy =
      sort === 'recent'
        ? [{ createdAt: 'desc' as const }]
        : sort === 'title'
          ? [{ title: 'asc' as const }]
          : sort === 'views'
            ? [{ viewCount: 'desc' as const }]
            : [{ isFeatured: 'desc' as const }, { popularityScore: 'desc' as const }, { viewCount: 'desc' as const }];

    const [total, items] = await Promise.all([
      prisma.heritageItem.count({ where }),
      prisma.heritageItem.findMany({
        where,
        include: {
          category: true,
          location: true,
          tags: { include: { tag: true } },
        },
        orderBy,
        skip,
        take: limit,
      }),
    ]);

    // Check localized translations if requested
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'en';
    let translationMap = new Map<string, Record<string, string>>();
    if (lang !== 'en' && items.length > 0) {
      const translations = await prisma.translation.findMany({
        where: {
          languageCode: lang,
          entityType: 'HERITAGE_ITEM',
          entityId: { in: items.map((i) => i.id) },
          isReviewed: true,
        },
      });
      for (const tr of translations) {
        const entry = translationMap.get(tr.entityId) || {};
        entry[tr.fieldName] = tr.value;
        translationMap.set(tr.entityId, entry);
      }
    }

    const mapped = items.map((item) => {
      const tr = translationMap.get(item.id);
      return {
        ...item,
        title: tr?.title || item.title,
        shortDescription: tr?.shortDescription || item.shortDescription,
        translationReviewed: Boolean(tr),
        tags: item.tags.map((ht) => ht.tag),
      };
    });

    res.json({
      success: true,
      data: mapped,
      pagination: buildPaginationMeta(total, page, limit),
    });
  })
);

// GET /api/heritage/:idOrSlug — detail page with timeline, gallery, reviews, related
router.get(
  '/:idOrSlug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const idOrSlug = req.params.idOrSlug;
    const item = await prisma.heritageItem.findFirst({
      where: {
        OR: [{ id: idOrSlug }, { slug: idOrSlug }],
      },
      include: {
        category: true,
        location: true,
        images: { orderBy: { sortOrder: 'asc' } },
        timelines: { orderBy: [{ yearNumeric: 'asc' }, { sortOrder: 'asc' }] },
        tags: { include: { tag: true } },
        archiveResources: {
          where: { status: 'PUBLISHED' },
          take: 8,
        },
        reviews: {
          where: { status: { in: ['REVIEWED', 'ACCEPTED'] } },
          include: { user: { select: { id: true, profile: { select: { fullName: true } } } } },
          orderBy: { createdAt: 'desc' },
          take: 10,
        },
      },
    });

    if (!item) {
      throw new AppError('Heritage record not found.', 404);
    }

    if (item.status !== 'PUBLISHED' && req.user?.role !== 'ADMIN') {
      throw new AppError('Heritage record not available.', 404);
    }

    // Increment view count & log view asynchronously
    prisma.heritageItem
      .update({
        where: { id: item.id },
        data: { viewCount: { increment: 1 } },
      })
      .catch(() => {});

    prisma.heritageViewLog
      .create({
        data: {
          heritageItemId: item.id,
          userId: req.user?.id || null,
        },
      })
      .catch(() => {});

    // Check bookmark state
    let isBookmarked = false;
    if (req.user) {
      const bm = await prisma.bookmark.findUnique({
        where: {
          userId_heritageItemId: {
            userId: req.user.id,
            heritageItemId: item.id,
          },
        },
      });
      isBookmarked = Boolean(bm);
    }

    // Related heritage items (same category or state)
    const related = await prisma.heritageItem.findMany({
      where: {
        status: 'PUBLISHED',
        id: { not: item.id },
        OR: [
          { categoryId: item.categoryId },
          ...(item.location?.state ? [{ location: { state: item.location.state } }] : []),
        ],
      },
      include: { category: true, location: true },
      orderBy: { popularityScore: 'desc' },
      take: 4,
    });

    // Optional reviewed translations
    const lang = typeof req.query.lang === 'string' ? req.query.lang : 'en';
    let translatedFields: Record<string, string> = {};
    if (lang !== 'en') {
      const translations = await prisma.translation.findMany({
        where: {
          languageCode: lang,
          entityType: 'HERITAGE_ITEM',
          entityId: item.id,
          isReviewed: true,
        },
      });
      translatedFields = Object.fromEntries(translations.map((t) => [t.fieldName, t.value]));
    }

    res.json({
      success: true,
      data: {
        ...item,
        title: translatedFields.title || item.title,
        shortDescription: translatedFields.shortDescription || item.shortDescription,
        detailedDescription: translatedFields.detailedDescription || item.detailedDescription,
        hasReviewedTranslation: Object.keys(translatedFields).length > 0,
        tags: item.tags.map((ht) => ht.tag),
        isBookmarked,
      },
      related,
    });
  })
);

// POST /api/heritage — admin create
router.post(
  '/',
  authenticate,
  authorize('ADMIN'),
  validateBody(heritageCreateSchema),
  asyncHandler(async (req, res) => {
    const data = req.body;
    const baseSlug = slugify(data.title);
    const existingSlug = await prisma.heritageItem.findUnique({ where: { slug: baseSlug } });
    const slug = existingSlug ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const category = await prisma.heritageCategory.findUnique({ where: { id: data.categoryId } });
    if (!category) throw new AppError('Selected category does not exist.', 400);

    const created = await prisma.heritageItem.create({
      data: {
        title: data.title,
        slug,
        subtitle: data.subtitle || null,
        shortDescription: data.shortDescription,
        detailedDescription: data.detailedDescription,
        historicalBackground: data.historicalBackground,
        culturalSignificance: data.culturalSignificance,
        architecturalInfo: data.architecturalInfo || null,
        heritageType: data.heritageType,
        historicalPeriod: data.historicalPeriod,
        eraYearStart: data.eraYearStart ?? null,
        eraYearEnd: data.eraYearEnd ?? null,
        unescoStatus: data.unescoStatus ?? false,
        coverImageUrl: data.coverImageUrl,
        audioUrl: data.audioUrl || null,
        videoUrl: data.videoUrl || null,
        referencesText: data.referencesText || null,
        contributorName: data.contributorName || req.user!.fullName,
        status: data.status || 'PUBLISHED',
        isFeatured: data.isFeatured ?? false,
        isDemoData: false,
        categoryId: data.categoryId,
        authorId: req.user!.id,
        publishedAt: data.status === 'PUBLISHED' ? new Date() : null,
        location: {
          create: {
            address: data.location.address || null,
            city: data.location.city,
            district: data.location.district || null,
            state: data.location.state,
            country: data.location.country || 'India',
            region: data.location.region || null,
            latitude: data.location.latitude,
            longitude: data.location.longitude,
          },
        },
        timelines: data.timelines?.length
          ? {
              create: data.timelines.map((t: { yearLabel: string; yearNumeric?: number | null; title: string; description: string; era?: string | null }, idx: number) => ({
                yearLabel: t.yearLabel,
                yearNumeric: t.yearNumeric ?? null,
                title: t.title,
                description: t.description,
                era: t.era || null,
                sortOrder: idx,
              })),
            }
          : undefined,
      },
      include: { category: true, location: true, timelines: true },
    });

    // Attach tags
    if (Array.isArray(data.tags) && data.tags.length > 0) {
      for (const rawTag of data.tags) {
        const tagSlug = slugify(rawTag);
        if (!tagSlug) continue;
        const tag = await prisma.tag.upsert({
          where: { slug: tagSlug },
          create: { name: rawTag.trim(), slug: tagSlug },
          update: {},
        });
        await prisma.heritageTag.upsert({
          where: { heritageItemId_tagId: { heritageItemId: created.id, tagId: tag.id } },
          create: { heritageItemId: created.id, tagId: tag.id },
          update: {},
        });
      }
    }

    res.status(201).json({
      success: true,
      message: 'Heritage item created successfully.',
      data: created,
    });
  })
);

// PUT /api/heritage/:id — admin update
router.put(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  validateBody(heritageUpdateSchema),
  asyncHandler(async (req, res) => {
    const existing = await prisma.heritageItem.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Heritage item not found.', 404);

    const data = req.body;
    const updated = await prisma.heritageItem.update({
      where: { id: req.params.id },
      data: {
        ...(data.title !== undefined ? { title: data.title } : {}),
        ...(data.subtitle !== undefined ? { subtitle: data.subtitle } : {}),
        ...(data.shortDescription !== undefined ? { shortDescription: data.shortDescription } : {}),
        ...(data.detailedDescription !== undefined ? { detailedDescription: data.detailedDescription } : {}),
        ...(data.historicalBackground !== undefined ? { historicalBackground: data.historicalBackground } : {}),
        ...(data.culturalSignificance !== undefined ? { culturalSignificance: data.culturalSignificance } : {}),
        ...(data.architecturalInfo !== undefined ? { architecturalInfo: data.architecturalInfo } : {}),
        ...(data.heritageType !== undefined ? { heritageType: data.heritageType } : {}),
        ...(data.historicalPeriod !== undefined ? { historicalPeriod: data.historicalPeriod } : {}),
        ...(data.unescoStatus !== undefined ? { unescoStatus: data.unescoStatus } : {}),
        ...(data.coverImageUrl !== undefined ? { coverImageUrl: data.coverImageUrl } : {}),
        ...(data.audioUrl !== undefined ? { audioUrl: data.audioUrl } : {}),
        ...(data.videoUrl !== undefined ? { videoUrl: data.videoUrl } : {}),
        ...(data.referencesText !== undefined ? { referencesText: data.referencesText } : {}),
        ...(data.status !== undefined
          ? {
              status: data.status,
              publishedAt: data.status === 'PUBLISHED' && !existing.publishedAt ? new Date() : existing.publishedAt,
            }
          : {}),
        ...(data.isFeatured !== undefined ? { isFeatured: data.isFeatured } : {}),
        ...(data.categoryId !== undefined ? { categoryId: data.categoryId } : {}),
        ...(data.location
          ? {
              location: {
                upsert: {
                  create: {
                    city: data.location.city,
                    state: data.location.state,
                    country: data.location.country || 'India',
                    latitude: data.location.latitude,
                    longitude: data.location.longitude,
                    address: data.location.address || null,
                    district: data.location.district || null,
                    region: data.location.region || null,
                  },
                  update: {
                    city: data.location.city,
                    state: data.location.state,
                    country: data.location.country || 'India',
                    latitude: data.location.latitude,
                    longitude: data.location.longitude,
                    address: data.location.address || null,
                    district: data.location.district || null,
                    region: data.location.region || null,
                  },
                },
              },
            }
          : {}),
      },
      include: { category: true, location: true, timelines: true },
    });

    res.json({
      success: true,
      message: 'Heritage item updated successfully.',
      data: updated,
    });
  })
);

// DELETE /api/heritage/:id — admin delete
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (req, res) => {
    const existing = await prisma.heritageItem.findUnique({ where: { id: req.params.id } });
    if (!existing) throw new AppError('Heritage item not found.', 404);

    await prisma.heritageItem.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Heritage item deleted.' });
  })
);

// POST /api/heritage/:id/reviews — registered users submit correction or feedback
router.post(
  '/:id/reviews',
  authenticate,
  validateBody(reviewCreateSchema),
  asyncHandler(async (req, res) => {
    const item = await prisma.heritageItem.findUnique({ where: { id: req.params.id } });
    if (!item) throw new AppError('Heritage record not found.', 404);

    const review = await prisma.review.create({
      data: {
        userId: req.user!.id,
        heritageItemId: item.id,
        reviewType: req.body.reviewType,
        rating: req.body.rating ?? null,
        comment: req.body.comment,
        status: 'PENDING',
      },
    });

    res.status(201).json({
      success: true,
      message: 'Thank you! Your feedback/correction has been submitted for editorial review.',
      data: review,
    });
  })
);

export default router;

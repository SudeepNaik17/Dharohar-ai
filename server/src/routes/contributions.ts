import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { contributionCreateSchema, contributionReviewSchema } from '../validators/schemas';
import { createNotification, notifyAdmins } from '../services/notificationService';
import { safeJsonParse, slugify } from '../utils/pagination';

const router = Router();

// POST /api/contributions — authenticated user submits contribution (always saved PENDING)
router.post(
  '/',
  authenticate,
  validateBody(contributionCreateSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;

    const contribution = await prisma.contribution.create({
      data: {
        heritageName: d.heritageName,
        categorySlug: d.categorySlug,
        location: d.location,
        state: d.state,
        country: d.country || 'India',
        latitude: d.latitude ?? null,
        longitude: d.longitude ?? null,
        historicalPeriod: d.historicalPeriod || null,
        description: d.description,
        historicalBackground: d.historicalBackground,
        culturalSignificance: d.culturalSignificance,
        referencesText: d.referencesText || null,
        contributorName: d.contributorName,
        mediaUrlsJson: d.mediaUrls?.length ? JSON.stringify(d.mediaUrls) : null,
        audioUrl: d.audioUrl || null,
        videoUrl: d.videoUrl || null,
        status: 'PENDING', // Enforce workflow — never self-published
        submitterId: req.user!.id,
      },
    });

    await notifyAdmins({
      title: 'New heritage contribution submitted',
      message: `${d.contributorName} submitted "${d.heritageName}" (${d.state}) for editorial review.`,
      type: 'CONTRIBUTION',
      linkUrl: '/admin/contributions',
    });

    await createNotification({
      userId: req.user!.id,
      title: 'Contribution received',
      message: `Your submission "${d.heritageName}" has been saved with Pending status and queued for admin review.`,
      type: 'INFO',
      linkUrl: '/dashboard?tab=contributions',
    });

    res.status(201).json({
      success: true,
      message: 'Contribution submitted successfully and queued for editorial review.',
      data: {
        ...contribution,
        mediaUrls: safeJsonParse<string[]>(contribution.mediaUrlsJson, []),
      },
    });
  })
);

// GET /api/contributions/my — current user's contribution history
router.get(
  '/my',
  authenticate,
  asyncHandler(async (req, res) => {
    const rows = await prisma.contribution.findMany({
      where: { submitterId: req.user!.id },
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

// GET /api/contributions/admin — admin review list (also exposed at /api/admin/contributions)
router.get(
  '/admin/all',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (req, res) => {
    const status = typeof req.query.status === 'string' ? req.query.status : undefined;
    const rows = await prisma.contribution.findMany({
      where: status && status !== 'all' ? { status } : {},
      include: {
        submitter: { select: { id: true, email: true, profile: { select: { fullName: true } } } },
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

// Shared helper to review/approve/reject contribution
export async function reviewContributionHandler(
  contributionId: string,
  reviewerId: string,
  body: {
    status: 'PENDING' | 'CHANGES_REQUESTED' | 'APPROVED' | 'REJECTED';
    reviewNotes?: string | null;
    coverImageUrl?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  }
) {
  const existing = await prisma.contribution.findUnique({ where: { id: contributionId } });
  if (!existing) throw new AppError('Contribution not found.', 404);

  let publishedHeritageId = existing.publishedHeritageId;

  // On approval, automatically create and publish a public HeritageItem record
  if (body.status === 'APPROVED' && !publishedHeritageId) {
    const category =
      (await prisma.heritageCategory.findUnique({ where: { slug: existing.categorySlug } })) ||
      (await prisma.heritageCategory.findFirst());

    if (!category) throw new AppError('No heritage categories exist in database.', 500);

    const mediaUrls = safeJsonParse<string[]>(existing.mediaUrlsJson, []);
    const coverImage = body.coverImageUrl || mediaUrls[0] || '/images/hero-hampi.jpg';
    const baseSlug = slugify(existing.heritageName);
    const existsSlug = await prisma.heritageItem.findUnique({ where: { slug: baseSlug } });
    const slug = existsSlug ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const newItem = await prisma.heritageItem.create({
      data: {
        title: existing.heritageName,
        slug,
        shortDescription: existing.description.slice(0, 260),
        detailedDescription: existing.description,
        historicalBackground: existing.historicalBackground,
        culturalSignificance: existing.culturalSignificance,
        heritageType: 'TANGIBLE',
        historicalPeriod: existing.historicalPeriod || 'Historical Era',
        coverImageUrl: coverImage,
        audioUrl: existing.audioUrl,
        videoUrl: existing.videoUrl,
        referencesText: existing.referencesText,
        contributorName: existing.contributorName,
        status: 'PUBLISHED',
        isDemoData: false,
        categoryId: category.id,
        authorId: existing.submitterId,
        publishedAt: new Date(),
        location: {
          create: {
            city: existing.location,
            state: existing.state,
            country: existing.country || 'India',
            latitude: body.latitude ?? existing.latitude ?? 15.335,
            longitude: body.longitude ?? existing.longitude ?? 76.46,
          },
        },
        images:
          mediaUrls.length > 0
            ? {
                create: mediaUrls.map((url, idx) => ({
                  imageUrl: url,
                  altText: `${existing.heritageName} image ${idx + 1}`,
                  attribution: `Contributed by ${existing.contributorName}`,
                  sortOrder: idx,
                })),
              }
            : undefined,
      },
    });
    publishedHeritageId = newItem.id;

    // Upgrade submitter from USER to CONTRIBUTOR after first approved contribution
    await prisma.user.updateMany({
      where: { id: existing.submitterId, role: 'USER' },
      data: { role: 'CONTRIBUTOR' },
    });
  }

  const updated = await prisma.contribution.update({
    where: { id: contributionId },
    data: {
      status: body.status,
      reviewNotes: body.reviewNotes || null,
      reviewedById: reviewerId,
      reviewedAt: new Date(),
      publishedHeritageId,
    },
  });

  const statusMessages: Record<string, { title: string; type: 'SUCCESS' | 'WARNING' | 'INFO'; msg: string }> = {
    APPROVED: {
      title: 'Contribution approved & published',
      type: 'SUCCESS',
      msg: `Your submission "${existing.heritageName}" has been approved and is now publicly visible on Dharohar.`,
    },
    CHANGES_REQUESTED: {
      title: 'Revisions requested on contribution',
      type: 'WARNING',
      msg: `Editors requested updates to "${existing.heritageName}". ${body.reviewNotes || ''}`,
    },
    REJECTED: {
      title: 'Contribution review update',
      type: 'WARNING',
      msg: `Your submission "${existing.heritageName}" was not approved. ${body.reviewNotes || ''}`,
    },
    PENDING: {
      title: 'Contribution returned to review queue',
      type: 'INFO',
      msg: `"${existing.heritageName}" is marked as Pending review.`,
    },
  };

  const note = statusMessages[body.status];
  if (note) {
    await createNotification({
      userId: existing.submitterId,
      title: note.title,
      message: note.msg.trim(),
      type: note.type,
      linkUrl: publishedHeritageId ? '/discover' : '/dashboard?tab=contributions',
    });
  }

  return updated;
}

// PATCH /api/contributions/:id/review
router.patch(
  '/:id/review',
  authenticate,
  authorize('ADMIN'),
  validateBody(contributionReviewSchema),
  asyncHandler(async (req, res) => {
    const updated = await reviewContributionHandler(req.params.id, req.user!.id, req.body);
    res.json({
      success: true,
      message: `Contribution updated to ${updated.status}.`,
      data: updated,
    });
  })
);

export default router;

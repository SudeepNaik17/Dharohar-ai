import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate, authorize, optionalAuth } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { parsePagination, buildPaginationMeta, slugify, ciContains } from '../utils/pagination';
import { archiveCreateSchema } from '../validators/schemas';

const router = Router();

// GET /api/archive
router.get(
  '/',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const { page, limit, skip } = parsePagination(req.query as Record<string, unknown>, 12);
    const q = typeof req.query.q === 'string' ? req.query.q.trim() : '';
    const resourceType = typeof req.query.type === 'string' ? req.query.type : undefined;
    const state = typeof req.query.state === 'string' ? req.query.state : undefined;
    const includeAll = req.query.includeAll === 'true' && req.user?.role === 'ADMIN';

    const where = {
      ...(includeAll ? {} : { status: 'PUBLISHED' }),
      ...(resourceType && resourceType !== 'all' ? { resourceType } : {}),
      ...(state && state !== 'all' ? { state } : {}),
      ...(q
        ? {
            OR: [
              { title: ciContains(q) },
              { description: ciContains(q) },
              { contributorName: ciContains(q) },
              { state: ciContains(q) },
              { location: ciContains(q) },
              { tagsCsv: ciContains(q) },
              { resourceType: ciContains(q) },
            ],
          }
        : {}),
    };

    const [total, data] = await Promise.all([
      prisma.archiveResource.count({ where }),
      prisma.archiveResource.findMany({
        where,
        include: {
          heritageItem: { select: { id: true, title: true, slug: true } },
        },
        orderBy: { createdAt: 'desc' },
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

// GET /api/archive/:idOrSlug
router.get(
  '/:idOrSlug',
  optionalAuth,
  asyncHandler(async (req, res) => {
    const resource = await prisma.archiveResource.findFirst({
      where: {
        OR: [{ id: req.params.idOrSlug }, { slug: req.params.idOrSlug }],
      },
      include: {
        heritageItem: { select: { id: true, title: true, slug: true } },
      },
    });
    if (!resource) throw new AppError('Archive resource not found.', 404);
    if (resource.status !== 'PUBLISHED' && req.user?.role !== 'ADMIN') {
      throw new AppError('Archive resource not found.', 404);
    }

    res.json({ success: true, data: resource });
  })
);

// POST /api/archive/:id/download — increment download counter if permitted
router.post(
  '/:id/download',
  asyncHandler(async (req, res) => {
    const resource = await prisma.archiveResource.findUnique({ where: { id: req.params.id } });
    if (!resource || resource.status !== 'PUBLISHED') {
      throw new AppError('Archive resource not found.', 404);
    }
    if (!resource.downloadAllowed) {
      throw new AppError('Download is restricted for this archival resource due to licensing.', 403);
    }
    const updated = await prisma.archiveResource.update({
      where: { id: resource.id },
      data: { downloadCount: { increment: 1 } },
    });
    res.json({ success: true, downloadUrl: updated.fileUrl, downloadCount: updated.downloadCount });
  })
);

// POST /api/archive — authenticated upload/submission (Admin publishes immediately, others go PENDING)
router.post(
  '/',
  authenticate,
  validateBody(archiveCreateSchema),
  asyncHandler(async (req, res) => {
    const d = req.body;
    const baseSlug = slugify(d.title);
    const exists = await prisma.archiveResource.findUnique({ where: { slug: baseSlug } });
    const slug = exists ? `${baseSlug}-${Date.now().toString().slice(-5)}` : baseSlug;

    const initialStatus = req.user!.role === 'ADMIN' ? 'PUBLISHED' : 'PENDING';

    const created = await prisma.archiveResource.create({
      data: {
        title: d.title,
        slug,
        description: d.description,
        resourceType: d.resourceType,
        fileUrl: d.fileUrl,
        thumbnailUrl: d.thumbnailUrl || (d.resourceType === 'PHOTOGRAPH' || d.resourceType === 'ARTWORK' || d.resourceType === 'MAP' ? d.fileUrl : null),
        mimeType: d.mimeType || null,
        fileSizeBytes: d.fileSizeBytes ?? null,
        historicalDate: d.historicalDate || null,
        state: d.state || null,
        location: d.location || null,
        country: d.country || 'India',
        contributorName: d.contributorName,
        license: d.license || 'CC BY-NC-SA 4.0',
        copyrightInfo: d.copyrightInfo || null,
        languageCode: d.languageCode || 'en',
        tagsCsv: d.tagsCsv || null,
        downloadAllowed: d.downloadAllowed ?? true,
        heritageItemId: d.heritageItemId || null,
        uploadedById: req.user!.id,
        status: initialStatus,
        isDemoData: false,
      },
    });

    res.status(201).json({
      success: true,
      message:
        initialStatus === 'PUBLISHED'
          ? 'Archive resource published.'
          : 'Archive resource submitted for editorial review.',
      data: created,
    });
  })
);

// PATCH /api/archive/:id/status — admin publish/reject
router.patch(
  '/:id/status',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (req, res) => {
    const status = req.body?.status;
    if (!['PENDING', 'PUBLISHED', 'REJECTED'].includes(status)) {
      throw new AppError('Invalid status value.', 400);
    }
    const updated = await prisma.archiveResource.update({
      where: { id: req.params.id },
      data: { status },
    });
    res.json({ success: true, data: updated, message: `Archive status updated to ${status}.` });
  })
);

// DELETE /api/archive/:id — admin only
router.delete(
  '/:id',
  authenticate,
  authorize('ADMIN'),
  asyncHandler(async (req, res) => {
    await prisma.archiveResource.delete({ where: { id: req.params.id } });
    res.json({ success: true, message: 'Archive resource deleted.' });
  })
);

export default router;

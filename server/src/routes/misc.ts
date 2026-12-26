import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { uploadMiddleware } from '../middleware/upload';
import { storeUploadedFile } from '../services/storageService';
import { newsletterSchema } from '../validators/schemas';

const router = Router();

// POST /api/uploads — authenticated file upload (Supabase Storage or local fallback)
router.post(
  '/uploads',
  authenticate,
  uploadMiddleware.single('file'),
  asyncHandler(async (req, res) => {
    if (!req.file) {
      throw new AppError('Please attach a file to upload.', 400);
    }
    const folder = typeof req.body?.folder === 'string' ? req.body.folder : 'contributions';
    const stored = await storeUploadedFile(req.file, folder);
    res.status(201).json({
      success: true,
      message: 'File uploaded successfully.',
      data: stored,
    });
  })
);

// GET /api/notifications — user notifications
router.get(
  '/notifications',
  authenticate,
  asyncHandler(async (req, res) => {
    const notifications = await prisma.notification.findMany({
      where: { userId: req.user!.id },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
    const unreadCount = notifications.filter((n) => !n.isRead).length;
    res.json({ success: true, data: notifications, unreadCount });
  })
);

// PATCH /api/notifications/:id/read
router.patch(
  '/notifications/:id/read',
  authenticate,
  asyncHandler(async (req, res) => {
    const updated = await prisma.notification.updateMany({
      where: { id: req.params.id, userId: req.user!.id },
      data: { isRead: true },
    });
    if (updated.count === 0) throw new AppError('Notification not found.', 404);
    res.json({ success: true, message: 'Marked as read.' });
  })
);

// PATCH /api/notifications/read-all
router.patch(
  '/notifications/read-all',
  authenticate,
  asyncHandler(async (req, res) => {
    await prisma.notification.updateMany({
      where: { userId: req.user!.id, isRead: false },
      data: { isRead: true },
    });
    res.json({ success: true, message: 'All notifications marked as read.' });
  })
);

// GET /api/user/recent-views
router.get(
  '/user/recent-views',
  authenticate,
  asyncHandler(async (req, res) => {
    const logs = await prisma.heritageViewLog.findMany({
      where: { userId: req.user!.id },
      include: {
        heritageItem: { include: { category: true, location: true } },
      },
      orderBy: { viewedAt: 'desc' },
      take: 25,
    });

    // Deduplicate preserving recency
    const seen = new Set<string>();
    const unique = [];
    for (const log of logs) {
      if (!seen.has(log.heritageItemId)) {
        seen.add(log.heritageItemId);
        unique.push({ viewedAt: log.viewedAt, item: log.heritageItem });
      }
      if (unique.length >= 10) break;
    }

    res.json({ success: true, data: unique });
  })
);

// POST /api/newsletter
router.post(
  '/newsletter',
  validateBody(newsletterSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    await prisma.newsletterSubscriber.upsert({
      where: { email },
      create: { email, isActive: true },
      update: { isActive: true },
    });
    res.status(201).json({
      success: true,
      message: 'Thank you for subscribing to the Dharohar heritage dispatch.',
    });
  })
);

// GET /api/languages
router.get(
  '/languages',
  asyncHandler(async (_req, res) => {
    const languages = await prisma.language.findMany({
      where: { isActive: true },
      orderBy: { isDefault: 'desc' },
    });
    res.json({ success: true, data: languages });
  })
);

export default router;

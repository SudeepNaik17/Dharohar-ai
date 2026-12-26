import { Router } from 'express';
import { prisma } from '../config/prisma';
import { authenticate } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { bookmarkCreateSchema } from '../validators/schemas';

const router = Router();

// GET /api/bookmarks
router.get(
  '/',
  authenticate,
  asyncHandler(async (req, res) => {
    const bookmarks = await prisma.bookmark.findMany({
      where: { userId: req.user!.id },
      include: {
        heritageItem: {
          include: {
            category: true,
            location: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ success: true, data: bookmarks });
  })
);

// POST /api/bookmarks
router.post(
  '/',
  authenticate,
  validateBody(bookmarkCreateSchema),
  asyncHandler(async (req, res) => {
    const { heritageItemId, note } = req.body;
    const item = await prisma.heritageItem.findUnique({ where: { id: heritageItemId } });
    if (!item) throw new AppError('Heritage item not found.', 404);

    const bookmark = await prisma.bookmark.upsert({
      where: {
        userId_heritageItemId: {
          userId: req.user!.id,
          heritageItemId,
        },
      },
      create: {
        userId: req.user!.id,
        heritageItemId,
        note: note || null,
      },
      update: {
        note: note ?? undefined,
      },
      include: {
        heritageItem: { include: { category: true, location: true } },
      },
    });

    res.status(201).json({
      success: true,
      message: 'Saved to your bookmarks.',
      data: bookmark,
    });
  })
);

// DELETE /api/bookmarks/:id — supports bookmark ID or heritageItemId
router.delete(
  '/:id',
  authenticate,
  asyncHandler(async (req, res) => {
    const id = req.params.id;
    const byId = await prisma.bookmark.findFirst({
      where: { id, userId: req.user!.id },
    });

    if (byId) {
      await prisma.bookmark.delete({ where: { id: byId.id } });
    } else {
      const byHeritage = await prisma.bookmark.findUnique({
        where: {
          userId_heritageItemId: {
            userId: req.user!.id,
            heritageItemId: id,
          },
        },
      });
      if (!byHeritage) throw new AppError('Bookmark not found.', 404);
      await prisma.bookmark.delete({ where: { id: byHeritage.id } });
    }

    res.json({ success: true, message: 'Bookmark removed.' });
  })
);

export default router;

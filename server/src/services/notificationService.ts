import { prisma } from '../config/prisma';

export async function createNotification(params: {
  userId: string;
  title: string;
  message: string;
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'CONTRIBUTION' | 'SYSTEM';
  linkUrl?: string;
}) {
  try {
    return await prisma.notification.create({
      data: {
        userId: params.userId,
        title: params.title,
        message: params.message,
        type: params.type || 'INFO',
        linkUrl: params.linkUrl,
      },
    });
  } catch (err) {
    console.error('[Notification] Failed to create notification:', err);
    return null;
  }
}

export async function notifyAdmins(params: {
  title: string;
  message: string;
  type?: 'INFO' | 'SUCCESS' | 'WARNING' | 'CONTRIBUTION' | 'SYSTEM';
  linkUrl?: string;
}) {
  try {
    const admins = await prisma.user.findMany({
      where: { role: 'ADMIN', status: 'ACTIVE' },
      select: { id: true },
    });
    await Promise.all(
      admins.map((admin) =>
        createNotification({
          userId: admin.id,
          ...params,
        })
      )
    );
  } catch (err) {
    console.error('[Notification] Failed to notify admins:', err);
  }
}

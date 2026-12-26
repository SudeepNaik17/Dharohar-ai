import { Router } from 'express';
import crypto from 'crypto';
import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { authenticate } from '../middleware/auth';
import { asyncHandler, AppError, validateBody } from '../middleware/errorHandler';
import { authLimiter } from '../middleware/rateLimiter';
import { hashPassword, verifyPassword } from '../utils/password';
import { signToken } from '../utils/jwt';
import {
  registerSchema,
  loginSchema,
  forgotPasswordSchema,
  resetPasswordSchema,
  updateProfileSchema,
} from '../validators/schemas';
import { createNotification } from '../services/notificationService';

const router = Router();

function serializeUser(user: {
  id: string;
  email: string;
  role: string;
  status: string;
  authProvider: string;
  emailVerified: boolean;
  createdAt: Date;
  profile: {
    fullName: string;
    displayName: string | null;
    avatarUrl: string | null;
    bio: string | null;
    location: string | null;
    state: string | null;
    country: string;
    preferredLanguage: string;
    expertise: string | null;
    websiteUrl: string | null;
  } | null;
}) {
  return {
    id: user.id,
    email: user.email,
    role: user.role,
    status: user.status,
    authProvider: user.authProvider,
    emailVerified: user.emailVerified,
    createdAt: user.createdAt,
    profile: user.profile,
  };
}

function setAuthCookie(res: import('express').Response, token: string) {
  res.cookie('dharohar_token', token, {
    httpOnly: true,
    sameSite: env.isProd ? 'none' : 'lax',
    secure: env.isProd,
    maxAge: 7 * 24 * 60 * 60 * 1000,
    path: '/',
  });
}

// POST /api/auth/register — always creates USER role (never allows privilege escalation)
router.post(
  '/register',
  authLimiter,
  validateBody(registerSchema),
  asyncHandler(async (req, res) => {
    const { fullName, email, password, state, preferredLanguage } = req.body;

    const existing = await prisma.user.findUnique({ where: { email } });
    if (existing) {
      throw new AppError('An account with this email already exists.', 409);
    }

    const passwordHash = await hashPassword(password);
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        role: 'USER',
        status: 'ACTIVE',
        authProvider: 'LOCAL',
        profile: {
          create: {
            fullName,
            displayName: fullName.split(' ')[0],
            state: state || null,
            country: 'India',
            preferredLanguage: preferredLanguage || 'en',
          },
        },
      },
      include: { profile: true },
    });

    await createNotification({
      userId: user.id,
      title: 'Welcome to Dharohar',
      message: 'Your account is ready. Explore India’s cultural heritage, save bookmarks, and submit contributions.',
      type: 'SUCCESS',
      linkUrl: '/discover',
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role as 'USER',
    });
    setAuthCookie(res, token);

    res.status(201).json({
      success: true,
      message: 'Account created successfully.',
      token,
      user: serializeUser(user),
    });
  })
);

// POST /api/auth/login
router.post(
  '/login',
  authLimiter,
  validateBody(loginSchema),
  asyncHandler(async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
      where: { email },
      include: { profile: true },
    });

    if (!user || !user.passwordHash) {
      throw new AppError('Invalid email or password.', 401);
    }

    if (user.status === 'SUSPENDED') {
      throw new AppError('This account has been suspended. Please contact an administrator.', 403);
    }

    const isValid = await verifyPassword(password, user.passwordHash);
    if (!isValid) {
      throw new AppError('Invalid email or password.', 401);
    }

    await prisma.user.update({
      where: { id: user.id },
      data: { lastLoginAt: new Date() },
    });

    const token = signToken({
      sub: user.id,
      email: user.email,
      role: user.role as 'VISITOR' | 'USER' | 'CONTRIBUTOR' | 'ADMIN',
    });
    setAuthCookie(res, token);

    res.json({
      success: true,
      message: 'Signed in successfully.',
      token,
      user: serializeUser(user),
    });
  })
);

// POST /api/auth/logout
router.post('/logout', (_req, res) => {
  res.clearCookie('dharohar_token', { path: '/' });
  res.json({ success: true, message: 'Signed out successfully.' });
});

// GET /api/auth/me
router.get(
  '/me',
  authenticate,
  asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
      where: { id: req.user!.id },
      include: { profile: true },
    });
    if (!user) throw new AppError('Account not found.', 404);
    res.json({ success: true, user: serializeUser(user) });
  })
);

// PUT /api/auth/profile — never allows changing role/status
router.put(
  '/profile',
  authenticate,
  validateBody(updateProfileSchema),
  asyncHandler(async (req, res) => {
    const {
      fullName,
      displayName,
      bio,
      location,
      state,
      country,
      preferredLanguage,
      expertise,
      websiteUrl,
    } = req.body;

    const updated = await prisma.user.update({
      where: { id: req.user!.id },
      data: {
        profile: {
          upsert: {
            create: {
              fullName: fullName || req.user!.fullName,
              displayName: displayName || null,
              bio: bio || null,
              location: location || null,
              state: state || null,
              country: country || 'India',
              preferredLanguage: preferredLanguage || 'en',
              expertise: expertise || null,
              websiteUrl: websiteUrl || null,
            },
            update: {
              ...(fullName !== undefined ? { fullName } : {}),
              ...(displayName !== undefined ? { displayName } : {}),
              ...(bio !== undefined ? { bio } : {}),
              ...(location !== undefined ? { location } : {}),
              ...(state !== undefined ? { state } : {}),
              ...(country !== undefined ? { country } : {}),
              ...(preferredLanguage !== undefined ? { preferredLanguage } : {}),
              ...(expertise !== undefined ? { expertise } : {}),
              ...(websiteUrl !== undefined ? { websiteUrl: websiteUrl || null } : {}),
            },
          },
        },
      },
      include: { profile: true },
    });

    res.json({
      success: true,
      message: 'Profile updated successfully.',
      user: serializeUser(updated),
    });
  })
);

// POST /api/auth/forgot-password
router.post(
  '/forgot-password',
  authLimiter,
  validateBody(forgotPasswordSchema),
  asyncHandler(async (req, res) => {
    const { email } = req.body;
    const user = await prisma.user.findUnique({ where: { email } });

    let devResetToken: string | undefined;

    if (user && user.status === 'ACTIVE') {
      const rawToken = crypto.randomBytes(24).toString('hex');
      const tokenHash = crypto.createHash('sha256').update(rawToken).digest('hex');

      await prisma.passwordResetToken.create({
        data: {
          userId: user.id,
          tokenHash,
          expiresAt: new Date(Date.now() + 60 * 60 * 1000),
        },
      });

      if (!env.smtpHost && !env.isProd) {
        devResetToken = rawToken;
        console.log(`[Auth Dev] Password reset token for ${email}: ${rawToken}`);
      }
    }

    res.json({
      success: true,
      message:
        'If an account exists for that email, password reset instructions have been prepared.',
      ...(devResetToken ? { devResetToken } : {}),
    });
  })
);

// POST /api/auth/reset-password
router.post(
  '/reset-password',
  authLimiter,
  validateBody(resetPasswordSchema),
  asyncHandler(async (req, res) => {
    const { token, newPassword } = req.body;
    const tokenHash = crypto.createHash('sha256').update(token).digest('hex');

    const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash } });
    if (!record || record.usedAt || record.expiresAt < new Date()) {
      throw new AppError('Reset token is invalid or has expired.', 400);
    }

    const passwordHash = await hashPassword(newPassword);
    await prisma.$transaction([
      prisma.user.update({
        where: { id: record.userId },
        data: { passwordHash },
      }),
      prisma.passwordResetToken.update({
        where: { id: record.id },
        data: { usedAt: new Date() },
      }),
    ]);

    res.json({
      success: true,
      message: 'Your password has been reset. You can now sign in with your new password.',
    });
  })
);

// GET /api/auth/oauth-status
router.get('/oauth-status', (_req, res) => {
  res.json({
    success: true,
    googleConfigured: Boolean(env.googleClientId && env.googleClientSecret),
    supabaseAuthConfigured: Boolean(env.supabaseUrl && env.supabaseAnonKey),
  });
});

export default router;

import type { Request, Response, NextFunction } from 'express';
import { ZodError, type ZodTypeAny } from 'zod';
import { Prisma } from '@prisma/client';
import { env } from '../config/env';

export class AppError extends Error {
  statusCode: number;
  details?: unknown;

  constructor(message: string, statusCode = 400, details?: unknown) {
    super(message);
    this.statusCode = statusCode;
    this.details = details;
  }
}

export function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<unknown>
) {
  return (req: Request, res: Response, next: NextFunction) => {
    Promise.resolve(fn(req, res, next)).catch(next);
  };
}

export function validateBody<T extends ZodTypeAny>(schema: T) {
  return (req: Request, _res: Response, next: NextFunction) => {
    try {
      req.body = schema.parse(req.body);
      next();
    } catch (error) {
      next(error);
    }
  };
}

export function notFoundHandler(req: Request, res: Response): void {
  res.status(404).json({
    success: false,
    message: `API endpoint not found: ${req.method} ${req.originalUrl}`,
  });
}

export function errorHandler(
  err: unknown,
  _req: Request,
  res: Response,
  _next: NextFunction
): void {
  if (err instanceof ZodError) {
    res.status(400).json({
      success: false,
      message: 'Validation failed. Please check your input.',
      errors: err.errors.map((e) => ({
        field: e.path.join('.'),
        message: e.message,
      })),
    });
    return;
  }

  if (err instanceof AppError) {
    res.status(err.statusCode).json({
      success: false,
      message: err.message,
      details: err.details,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientKnownRequestError) {
    if (err.code === 'P2002') {
      res.status(409).json({
        success: false,
        message: 'A record with this unique value already exists.',
      });
      return;
    }
    if (err.code === 'P2025') {
      res.status(404).json({
        success: false,
        message: 'Requested record was not found.',
      });
      return;
    }
  }

  if (err instanceof Error && err.message.includes('Unsupported file type')) {
    res.status(400).json({ success: false, message: err.message });
    return;
  }

  if (err instanceof Error && 'code' in err && (err as { code?: string }).code === 'LIMIT_FILE_SIZE') {
    res.status(413).json({
      success: false,
      message: `File exceeds the maximum allowed size of ${env.maxUploadSizeMb} MB.`,
    });
    return;
  }

  if (err instanceof Prisma.PrismaClientInitializationError) {
    console.error('[DB Init Error]', err.message);
    res.status(503).json({
      success: false,
      message: 'Database is temporarily unavailable. Please try again in a moment.',
    });
    return;
  }

  console.error('[API Error]', err);
  const rawMsg = (err as Error)?.message || '';
  const safeMsg = rawMsg.includes('prisma') || rawMsg.includes("Can't reach database")
    ? 'Unable to reach the database right now. Please try again shortly.'
    : rawMsg || 'An unexpected server error occurred.';
  res.status(500).json({
    success: false,
    message: env.isProd ? 'An unexpected server error occurred.' : safeMsg,
  });
}

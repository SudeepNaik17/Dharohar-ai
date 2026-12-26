import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import path from 'path';
import fs from 'fs';
import { env, validateProductionEnv } from './config/env';
import { prisma, resolvePrismaConnection } from './config/prisma';
import { generalLimiter } from './middleware/rateLimiter';
import { errorHandler, notFoundHandler } from './middleware/errorHandler';

import authRoutes from './routes/auth';
import heritageRoutes from './routes/heritage';
import archiveRoutes from './routes/archive';
import storyRoutes from './routes/stories';
import contributionRoutes from './routes/contributions';
import bookmarkRoutes from './routes/bookmarks';
import searchRoutes from './routes/search';
import aiRoutes from './routes/ai';
import adminRoutes from './routes/admin';
import miscRoutes from './routes/misc';

validateProductionEnv();

const app = express();

// Trust proxy when deployed behind reverse proxies (Nginx, Render, Railway, etc.)
app.set('trust proxy', 1);

// Security headers
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    contentSecurityPolicy: false,
  })
);

// Strict CORS configuration
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin) return callback(null, true);
      if (env.corsOrigins.includes(origin) || !env.isProd) {
        return callback(null, true);
      }
      return callback(new Error('Origin not allowed by CORS policy'));
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
  })
);

app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true, limit: '5mb' }));

// Global rate limiter
app.use('/api', generalLimiter);

// Serve local uploaded media safely
const uploadsDir = path.resolve(process.cwd(), 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }));

// Health check endpoint
app.get('/api/health', async (_req, res) => {
  try {
    await prisma.$queryRaw`SELECT 1`;
    res.json({
      success: true,
      status: 'ok',
      service: 'dharohar-api',
      dbProvider: env.dbProvider,
      timestamp: new Date().toISOString(),
    });
  } catch (err) {
    res.status(503).json({
      success: false,
      status: 'db_error',
      message: (err as Error).message,
    });
  }
});

// Mount API route modules
app.use('/api/auth', authRoutes);
app.use('/api/heritage', heritageRoutes);
app.use('/api/archive', archiveRoutes);
app.use('/api/stories', storyRoutes);
app.use('/api/contributions', contributionRoutes);
app.use('/api/bookmarks', bookmarkRoutes);
app.use('/api/search', searchRoutes);
app.use('/api/ai', aiRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api', miscRoutes);

// 404 & centralized error handling
app.use('/api/*', notFoundHandler);
app.use(errorHandler);

let server: ReturnType<typeof app.listen>;

resolvePrismaConnection().finally(() => {
  server = app.listen(env.port, () => {
    console.log(`\n  Dharohar API running on http://localhost:${env.port}`);
    console.log(`  Environment : ${env.nodeEnv}`);
    console.log(`  DB Provider : ${env.dbProvider}`);
    console.log(`  AI Mode     : ${env.groqApiKey ? `Groq (${env.groqModel})` : env.geminiApiKey ? 'Gemini API' : 'Archive Fallback'}`);
    console.log(`  Storage     : ${env.storageProvider}\n`);
  });
});

process.on('SIGTERM', async () => {
  await prisma.$disconnect();
  server?.close(() => process.exit(0));
});

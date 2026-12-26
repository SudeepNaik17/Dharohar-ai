import { PrismaClient } from '@prisma/client';
import { env } from './env';

declare global {
  // eslint-disable-next-line no-var
  var __dharoharPrisma: PrismaClient | undefined;
}

export const prisma =
  global.__dharoharPrisma ||
  new PrismaClient({
    log: env.isProd ? ['error', 'warn'] : ['error', 'warn'],
    datasources: {
      db: {
        url: env.databaseUrl,
      },
    },
  });

if (!env.isProd) {
  global.__dharoharPrisma = prisma;
}

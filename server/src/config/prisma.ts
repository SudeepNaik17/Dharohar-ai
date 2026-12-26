import dns from 'dns';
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

let activeClient: PrismaClient = prisma;

/**
 * Resolves Neon hostnames transparently when local ISP/router DNS fails to resolve *.aws.neon.tech.
 * Uses Neon's official `options=endpoint=<id>` parameter over TLS (`sslmode=require`).
 * On Render/cloud where system DNS works natively, this is a no-op.
 */
export async function resolvePrismaConnection(): Promise<void> {
  if (!env.databaseUrl.startsWith('postgres')) return;
  try {
    const parsed = new URL(env.databaseUrl);
    if (!parsed.hostname.includes('.neon.tech')) return;

    try {
      await dns.promises.lookup(parsed.hostname);
      return; // System DNS works normally — nothing to do
    } catch {
      // Fallback: resolve via public DNS (8.8.8.8 / 1.1.1.1) and pass Neon endpoint option
      const resolver = new dns.Resolver();
      resolver.setServers(['8.8.8.8', '1.1.1.1']);
      const ips = await new Promise<string[]>((resolve, reject) => {
        resolver.resolve4(parsed.hostname, (err, addresses) =>
          err || !addresses?.length ? reject(err || new Error('No A records')) : resolve(addresses)
        );
      });
      // Use unpooled URL for raw IP + Neon endpoint option compatibility
      const baseForFallback = process.env.DATABASE_URL_UNPOOLED || env.databaseUrl;
      const fallbackParsed = new URL(baseForFallback);
      const endpointId = fallbackParsed.hostname.split('.')[0].replace(/-pooler$/, '');
      fallbackParsed.hostname = ips[0];
      fallbackParsed.searchParams.set('options', `endpoint=${endpointId}`);
      fallbackParsed.searchParams.set('sslmode', 'require');
      const newUrl = fallbackParsed.toString();
      await activeClient.$disconnect().catch(() => {});
      activeClient = new PrismaClient({
        log: env.isProd ? ['error', 'warn'] : ['error', 'warn'],
        datasources: { db: { url: newUrl } },
      });
      // Mutate exported proxy properties by updating process.env & rebinding global getter helper
      Object.assign(prisma, {
        $queryRaw: activeClient.$queryRaw.bind(activeClient),
        $executeRaw: activeClient.$executeRaw.bind(activeClient),
        $transaction: activeClient.$transaction.bind(activeClient),
        $disconnect: activeClient.$disconnect.bind(activeClient),
      });
      const models = [
        'user', 'userProfile', 'passwordResetToken', 'heritageCategory', 'heritageItem',
        'heritageImage', 'heritageLocation', 'heritageTimeline', 'heritageViewLog',
        'archiveResource', 'culturalStory', 'contribution', 'bookmark', 'searchHistory',
        'notification', 'review', 'tag', 'heritageTag', 'language', 'translation',
        'aIConversation', 'aIMessage', 'newsletterSubscriber', 'platformSetting',
      ] as const;
      for (const m of models) {
        (prisma as unknown as Record<string, unknown>)[m] = (activeClient as unknown as Record<string, unknown>)[m];
      }
      console.log(`  DB Fallback : Neon resolved via public DNS -> ${ips[0]} (endpoint=${endpointId})`);
    }
  } catch (err) {
    console.warn('  DB Fallback : Could not apply Neon DNS fallback:', (err as Error).message);
  }
}

if (!env.isProd) {
  global.__dharoharPrisma = prisma;
}

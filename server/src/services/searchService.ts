import { prisma } from '../config/prisma';
import { env } from '../config/env';

export interface SearchFilters {
  query: string;
  category?: string;
  state?: string;
  type?: string;
  tag?: string;
  limit?: number;
}

export async function performGlobalSearch(filters: SearchFilters, userId?: string) {
  const q = filters.query.trim();
  const limit = Math.min(filters.limit || 24, 50);

  // PostgreSQL full-text pre-check IDs when running on PostgreSQL
  let pgMatchedHeritageIds: string[] | null = null;
  if (env.dbProvider === 'postgresql' && q.length >= 2) {
    try {
      const rows = await prisma.$queryRaw<Array<{ id: string }>>`
        SELECT id FROM "HeritageItem"
        WHERE status = 'PUBLISHED'
          AND to_tsvector('english', coalesce(title,'') || ' ' || coalesce("shortDescription",'') || ' ' || coalesce("historicalBackground",'') || ' ' || coalesce("culturalSignificance",''))
          @@ plainto_tsquery('english', ${q})
        LIMIT ${limit}
      `;
      if (rows.length > 0) {
        pgMatchedHeritageIds = rows.map((r) => r.id);
      }
    } catch {
      pgMatchedHeritageIds = null;
    }
  }

  const shouldSearchHeritage = !filters.type || filters.type === 'all' || filters.type === 'heritage';
  const shouldSearchStories = !filters.type || filters.type === 'all' || filters.type === 'story' || filters.type === 'festival';
  const shouldSearchArchive = !filters.type || filters.type === 'all' || filters.type === 'archive';

  const [heritage, stories, archive] = await Promise.all([
    shouldSearchHeritage
      ? prisma.heritageItem.findMany({
          where: {
            status: 'PUBLISHED',
            ...(filters.category && filters.category !== 'all'
              ? { category: { slug: filters.category } }
              : {}),
            ...(filters.state && filters.state !== 'all'
              ? { location: { state: filters.state } }
              : {}),
            ...(filters.tag
              ? { tags: { some: { tag: { slug: filters.tag } } } }
              : {}),
            ...(q
              ? pgMatchedHeritageIds
                ? { id: { in: pgMatchedHeritageIds } }
                : {
                    OR: [
                      { title: { contains: q } },
                      { subtitle: { contains: q } },
                      { shortDescription: { contains: q } },
                      { detailedDescription: { contains: q } },
                      { historicalPeriod: { contains: q } },
                      { location: { city: { contains: q } } },
                      { location: { state: { contains: q } } },
                      { category: { name: { contains: q } } },
                      { tags: { some: { tag: { name: { contains: q } } } } },
                    ],
                  }
              : {}),
          },
          include: {
            category: true,
            location: true,
            tags: { include: { tag: true } },
          },
          orderBy: [{ popularityScore: 'desc' }, { viewCount: 'desc' }],
          take: limit,
        })
      : Promise.resolve([]),

    shouldSearchStories
      ? prisma.culturalStory.findMany({
          where: {
            status: 'PUBLISHED',
            ...(filters.type === 'festival' ? { storyType: 'FESTIVAL' } : {}),
            ...(filters.state && filters.state !== 'all' ? { state: filters.state } : {}),
            ...(q
              ? {
                  OR: [
                    { title: { contains: q } },
                    { summary: { contains: q } },
                    { content: { contains: q } },
                    { region: { contains: q } },
                    { state: { contains: q } },
                    { storyType: { contains: q } },
                  ],
                }
              : {}),
          },
          orderBy: [{ isFeatured: 'desc' }, { viewCount: 'desc' }],
          take: Math.min(limit, 16),
        })
      : Promise.resolve([]),

    shouldSearchArchive
      ? prisma.archiveResource.findMany({
          where: {
            status: 'PUBLISHED',
            ...(filters.state && filters.state !== 'all' ? { state: filters.state } : {}),
            ...(q
              ? {
                  OR: [
                    { title: { contains: q } },
                    { description: { contains: q } },
                    { resourceType: { contains: q } },
                    { state: { contains: q } },
                    { tagsCsv: { contains: q } },
                    { contributorName: { contains: q } },
                  ],
                }
              : {}),
          },
          orderBy: { createdAt: 'desc' },
          take: Math.min(limit, 16),
        })
      : Promise.resolve([]),
  ]);

  const totalCount = heritage.length + stories.length + archive.length;

  // Save search history if query is meaningful
  if (q.length >= 2) {
    prisma.searchHistory
      .create({
        data: {
          userId: userId || null,
          query: q.slice(0, 120),
          filtersJson: JSON.stringify({
            category: filters.category || null,
            state: filters.state || null,
            type: filters.type || 'all',
          }),
          resultCount: totalCount,
        },
      })
      .catch(() => {
        // non-blocking
      });
  }

  // Helpful suggestions when no exact matches
  let suggestions: string[] = [];
  if (totalCount === 0) {
    const popular = await prisma.heritageItem.findMany({
      where: { status: 'PUBLISHED' },
      select: { title: true },
      orderBy: { viewCount: 'desc' },
      take: 6,
    });
    suggestions = popular.map((p) => p.title);
  }

  return {
    query: q,
    totalCount,
    heritage,
    stories,
    archive,
    suggestions,
  };
}

import { prisma } from '../config/prisma';
import { env } from '../config/env';
import { ciContains } from '../utils/pagination';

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
                ? {
                    OR: [
                      { id: { in: pgMatchedHeritageIds } },
                      { title: ciContains(q) },
                      { shortDescription: ciContains(q) },
                      { location: { city: ciContains(q) } },
                      { location: { state: ciContains(q) } },
                    ],
                  }
                : {
                    OR: [
                      { title: ciContains(q) },
                      { subtitle: ciContains(q) },
                      { shortDescription: ciContains(q) },
                      { detailedDescription: ciContains(q) },
                      { historicalPeriod: ciContains(q) },
                      { location: { city: ciContains(q) } },
                      { location: { state: ciContains(q) } },
                      { category: { name: ciContains(q) } },
                      { tags: { some: { tag: { name: ciContains(q) } } } },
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
                    { title: ciContains(q) },
                    { summary: ciContains(q) },
                    { content: ciContains(q) },
                    { region: ciContains(q) },
                    { state: ciContains(q) },
                    { storyType: ciContains(q) },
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
                    { title: ciContains(q) },
                    { description: ciContains(q) },
                    { resourceType: ciContains(q) },
                    { state: ciContains(q) },
                    { tagsCsv: ciContains(q) },
                    { contributorName: ciContains(q) },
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

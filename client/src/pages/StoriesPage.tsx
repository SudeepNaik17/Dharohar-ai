import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Calendar, MapPin, X, BookOpen } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { Badge } from '@/components/ui/Badge';
import { Card, Skeleton, Input } from '@/components/ui/Primitives';
import { EmptyState } from '@/components/common/Feedback';
import { resolveMediaUrl, humanizeEnum } from '@/utils/cn';
import type { CulturalStory } from '@/types';

const STORY_TYPES = [
  'all',
  'FESTIVAL',
  'FOLK_DANCE',
  'MUSIC',
  'ORAL_TRADITION',
  'RECIPE',
  'HANDICRAFT',
  'CUSTOM',
];

export function StoriesPage() {
  const [params] = useSearchParams();
  const [type, setType] = useState(params.get('type') || 'all');
  const [q, setQ] = useState('');
  const [activeStory, setActiveStory] = useState<CulturalStory | null>(null);

  const query = useQuery({
    queryKey: ['stories-list', type, q],
    queryFn: () => {
      const qs = new URLSearchParams({ limit: '24' });
      if (type !== 'all') qs.set('type', type);
      if (q.trim()) qs.set('q', q.trim());
      return apiRequest<{ success: boolean; data: CulturalStory[] }>(`/stories?${qs.toString()}`);
    },
  });

  useEffect(() => {
    const highlightSlug = params.get('highlight');
    if (highlightSlug && query.data?.data) {
      const found = query.data.data.find((s) => s.slug === highlightSlug);
      if (found) setActiveStory(found);
    }
  }, [params, query.data]);

  const stories = query.data?.data || [];

  return (
    <div className="container py-10 lg:py-14 space-y-8">
      <div className="max-w-3xl">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta-500">
          Intangible Cultural Heritage
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Cultural Stories, Festivals & Traditions
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
          Explore living festivals, classical dance-dramas, regional music, oral epics, heritage crafts, and traditional cuisine documented across India.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-4 md:items-center justify-between">
        <div className="flex flex-wrap gap-2">
          {STORY_TYPES.map((st) => (
            <button
              key={st}
              onClick={() => setType(st)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                type === st
                  ? 'bg-navy-900 dark:bg-gold-500 text-ivory-50 dark:text-navy-950 border-transparent'
                  : 'bg-card border-border hover:border-gold-400 text-foreground'
              }`}
            >
              {st === 'all' ? 'All Traditions' : humanizeEnum(st)}
            </button>
          ))}
        </div>
        <Input
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder="Search traditions…"
          className="md:w-64"
        />
      </div>

      {query.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : stories.length === 0 ? (
        <EmptyState
          title="No traditions found"
          description="Try another filter or search keyword to discover cultural stories."
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {stories.map((story) => (
            <Card
              key={story.id}
              className="overflow-hidden flex flex-col cursor-pointer hover:shadow-editorial-lg hover:border-gold-400/60 transition-all group"
              onClick={() => setActiveStory(story)}
            >
              <div className="aspect-[16/10] relative overflow-hidden bg-muted">
                <img
                  src={resolveMediaUrl(story.coverImageUrl)}
                  alt={story.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <Badge
                  variant="gold"
                  className="absolute top-3 left-3 bg-navy-950/85 text-gold-200 border-gold-400/40"
                >
                  {humanizeEnum(story.storyType)}
                </Badge>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-1.5">
                    <span className="inline-flex items-center gap-1">
                      <MapPin className="h-3 w-3 text-terracotta-500" />
                      {story.region}, {story.state}
                    </span>
                    {story.seasonOrMonth && (
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3 text-gold-500" />
                        {story.seasonOrMonth}
                      </span>
                    )}
                  </div>
                  <h2 className="font-display text-xl font-semibold group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
                    {story.title}
                  </h2>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-3 leading-relaxed">
                    {story.summary}
                  </p>
                </div>
                <div className="pt-4 mt-4 border-t border-border/50 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{story.contributorName}</span>
                  <span className="font-semibold text-gold-600 dark:text-gold-400 inline-flex items-center gap-1">
                    <BookOpen className="h-3.5 w-3.5" /> Read Story
                  </span>
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Story Reader Modal */}
      {activeStory && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setActiveStory(null)}
        >
          <article
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-editorial-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-64 sm:h-72 overflow-hidden">
              <img
                src={resolveMediaUrl(activeStory.coverImageUrl)}
                alt={activeStory.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/40 to-transparent" />
              <button
                onClick={() => setActiveStory(null)}
                className="absolute top-4 right-4 h-9 w-9 rounded-full bg-navy-950/70 text-ivory-50 flex items-center justify-center hover:bg-navy-900"
                aria-label="Close story"
              >
                <X className="h-5 w-5" />
              </button>
              <div className="absolute bottom-5 left-6 right-6 text-ivory-50">
                <Badge variant="gold" className="bg-gold-500 text-navy-950 border-transparent mb-2">
                  {humanizeEnum(activeStory.storyType)}
                </Badge>
                <h2 className="font-display text-2xl sm:text-3xl font-semibold">{activeStory.title}</h2>
                <p className="text-xs text-ivory-200 mt-1">
                  {activeStory.region}, {activeStory.state}
                  {activeStory.seasonOrMonth ? ` • ${activeStory.seasonOrMonth}` : ''}
                </p>
              </div>
            </div>

            <div className="p-6 sm:p-8 space-y-5 text-sm leading-relaxed">
              <p className="text-base font-medium text-foreground">{activeStory.summary}</p>
              <p className="text-muted-foreground whitespace-pre-line">{activeStory.content}</p>
              <div className="rounded-xl bg-muted/50 p-4 space-y-2">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                  Cultural Background
                </h3>
                <p className="text-muted-foreground">{activeStory.culturalBackground}</p>
              </div>
              <div className="rounded-xl bg-sage-500/10 border border-sage-500/20 p-4 space-y-2">
                <h3 className="font-sans text-xs font-semibold uppercase tracking-wider text-sage-700 dark:text-sage-300">
                  Historical Importance
                </h3>
                <p className="text-foreground/90">{activeStory.historicalImportance}</p>
              </div>
              <p className="text-xs text-muted-foreground pt-2 border-t border-border">
                Documented by {activeStory.contributorName}
                {activeStory.referencesText ? ` • Sources: ${activeStory.referencesText}` : ''}
              </p>
            </div>
          </article>
        </div>
      )}
    </div>
  );
}

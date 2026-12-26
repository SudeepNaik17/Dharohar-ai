import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, Clock, ArrowRight } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Input, Card, Skeleton } from '@/components/ui/Primitives';
import { EmptyState } from '@/components/common/Feedback';
import { HeritageCard } from '@/components/heritage/HeritageCard';
import { humanizeEnum, resolveMediaUrl } from '@/utils/cn';
import type { ArchiveResource, CulturalStory, HeritageItem } from '@/types';

function highlightText(text: string, query: string) {
  const q = query.trim();
  if (!q || q.length < 2) return text;
  const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const parts = text.split(new RegExp(`(${escaped})`, 'gi'));
  return parts.map((part, i) =>
    part.toLowerCase() === q.toLowerCase() ? (
      <mark key={i} className="bg-gold-200/80 dark:bg-gold-600/40 text-inherit rounded px-0.5">
        {part}
      </mark>
    ) : (
      part
    )
  );
}

export function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user } = useAuth();
  const initialQ = searchParams.get('q') || '';
  const initialTag = searchParams.get('tag') || '';

  const [input, setInput] = useState(initialQ);
  const [type, setType] = useState('all');

  const query = useQuery({
    queryKey: ['global-search', initialQ, initialTag, type],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (initialQ) qs.set('q', initialQ);
      if (initialTag) qs.set('tag', initialTag);
      if (type !== 'all') qs.set('type', type);
      return apiRequest<{
        success: boolean;
        totalCount: number;
        heritage: HeritageItem[];
        stories: CulturalStory[];
        archive: ArchiveResource[];
        suggestions: string[];
      }>(`/search?${qs.toString()}`);
    },
  });

  const recentQuery = useQuery({
    queryKey: ['recent-searches'],
    queryFn: () => apiRequest<{ data: Array<{ id: string; query: string }> }>('/search/recent'),
    enabled: Boolean(user),
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (input.trim()) params.set('q', input.trim());
    setSearchParams(params);
  };

  const data = query.data;

  return (
    <div className="container py-10 lg:py-14 space-y-8">
      <div className="max-w-3xl">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">Global Heritage Search</h1>
        <p className="text-sm text-muted-foreground mt-1.5">
          Search simultaneously across monuments, cultural stories, festivals, manuscripts, and archival media.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Search Hampi, Chola, manuscript, Karnataka, festival…"
              className="pl-10 h-11"
            />
          </div>
          <Button type="submit" variant="gold" className="h-11 px-6">
            Search
          </Button>
        </form>

        {/* Recent searches for signed-in users */}
        {recentQuery.data?.data && recentQuery.data.data.length > 0 && (
          <div className="mt-3 flex flex-wrap items-center gap-2 text-xs">
            <span className="text-muted-foreground inline-flex items-center gap-1">
              <Clock className="h-3 w-3" /> Recent:
            </span>
            {Array.from(new Set(recentQuery.data.data.map((r) => r.query)))
              .slice(0, 5)
              .map((term) => (
                <button
                  key={term}
                  onClick={() => {
                    setInput(term);
                    setSearchParams({ q: term });
                  }}
                  className="px-2.5 py-0.5 rounded-full border border-border bg-card hover:border-gold-400 transition-colors"
                >
                  {term}
                </button>
              ))}
          </div>
        )}
      </div>

      {/* Scope Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {[
          { id: 'all', label: `All Results (${data?.totalCount ?? 0})` },
          { id: 'heritage', label: `Heritage (${data?.heritage.length ?? 0})` },
          { id: 'story', label: `Traditions & Stories (${data?.stories.length ?? 0})` },
          { id: 'archive', label: `Archive (${data?.archive.length ?? 0})` },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setType(tab.id)}
            className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
              type === tab.id
                ? 'bg-navy-900 dark:bg-gold-500 text-ivory-50 dark:text-navy-950'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {query.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="h-64 rounded-2xl" />
          ))}
        </div>
      ) : data && data.totalCount === 0 ? (
        <EmptyState
          title={`No results for "${initialQ || initialTag}"`}
          description="Try one of our popular heritage records or browse by category."
          action={
            <div className="flex flex-wrap justify-center gap-2">
              {data.suggestions.map((s) => (
                <Button
                  key={s}
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    setInput(s);
                    setSearchParams({ q: s });
                  }}
                >
                  {s}
                </Button>
              ))}
            </div>
          }
        />
      ) : (
        <div className="space-y-12">
          {data && data.heritage.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Heritage Sites & Landmarks</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {data.heritage.map((h) => (
                  <HeritageCard key={h.id} item={h} />
                ))}
              </div>
            </section>
          )}

          {data && data.stories.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Cultural Stories & Festivals</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.stories.map((s) => (
                  <Link key={s.id} to={`/stories?highlight=${s.slug}`}>
                    <Card className="p-4 flex gap-4 hover:border-gold-400 transition-colors">
                      <img
                        src={resolveMediaUrl(s.coverImageUrl)}
                        alt={s.title}
                        className="h-20 w-24 rounded-xl object-cover shrink-0 bg-muted"
                      />
                      <div className="min-w-0 flex-1">
                        <Badge variant="terracotta" className="text-[10px]">
                          {humanizeEnum(s.storyType)}
                        </Badge>
                        <h3 className="font-display text-lg font-semibold mt-1 truncate">
                          {highlightText(s.title, initialQ)}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                          {highlightText(s.summary, initialQ)}
                        </p>
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {data && data.archive.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Digital Archive Resources</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {data.archive.map((a) => (
                  <Link key={a.id} to={`/archive?resource=${a.slug}`}>
                    <Card className="p-4 flex items-center justify-between gap-4 hover:border-gold-400 transition-colors">
                      <div className="min-w-0">
                        <Badge variant="outline" className="text-[10px]">
                          {humanizeEnum(a.resourceType)}
                        </Badge>
                        <h3 className="font-medium text-sm mt-1 truncate">
                          {highlightText(a.title, initialQ)}
                        </h3>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {a.historicalDate || a.state} • {a.license}
                        </p>
                      </div>
                      <ArrowRight className="h-4 w-4 text-muted-foreground shrink-0" />
                    </Card>
                  </Link>
                ))}
              </div>
            </section>
          )}
        </div>
      )}
    </div>
  );
}

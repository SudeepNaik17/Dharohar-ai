import { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, LayoutGrid, List, SlidersHorizontal, X } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { Input, SelectField, Skeleton } from '@/components/ui/Primitives';
import { Button } from '@/components/ui/Button';
import { HeritageCard } from '@/components/heritage/HeritageCard';
import { Pagination, EmptyState } from '@/components/common/Feedback';
import type { HeritageItem, MetaResponse, PaginationMeta } from '@/types';

export function DiscoveryPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { language, t } = useLanguage();

  const [q, setQ] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [state, setState] = useState(searchParams.get('state') || 'all');
  const [period, setPeriod] = useState(searchParams.get('period') || 'all');
  const [heritageType, setHeritageType] = useState(searchParams.get('type') || 'all');
  const [sort, setSort] = useState(searchParams.get('sort') || 'popular');
  const [page, setPage] = useState(Number(searchParams.get('page')) || 1);
  const [layout, setLayout] = useState<'grid' | 'list'>('grid');

  useEffect(() => {
    const params = new URLSearchParams();
    if (q.trim()) params.set('q', q.trim());
    if (category !== 'all') params.set('category', category);
    if (state !== 'all') params.set('state', state);
    if (period !== 'all') params.set('period', period);
    if (heritageType !== 'all') params.set('type', heritageType);
    if (sort !== 'popular') params.set('sort', sort);
    if (page > 1) params.set('page', String(page));
    setSearchParams(params, { replace: true });
  }, [q, category, state, period, heritageType, sort, page]);

  const metaQuery = useQuery({
    queryKey: ['heritage-meta'],
    queryFn: () => apiRequest<{ success: boolean } & MetaResponse>('/heritage/meta'),
  });

  const listQuery = useQuery({
    queryKey: ['heritage-list', q, category, state, period, heritageType, sort, page, language],
    queryFn: () => {
      const qs = new URLSearchParams({
        page: String(page),
        limit: '9',
        sort,
        lang: language,
      });
      if (q.trim()) qs.set('q', q.trim());
      if (category !== 'all') qs.set('category', category);
      if (state !== 'all') qs.set('state', state);
      if (period !== 'all') qs.set('period', period);
      if (heritageType !== 'all') qs.set('heritageType', heritageType);
      return apiRequest<{ success: boolean; data: HeritageItem[]; pagination: PaginationMeta }>(
        `/heritage?${qs.toString()}`
      );
    },
  });

  const clearFilters = () => {
    setQ('');
    setCategory('all');
    setState('all');
    setPeriod('all');
    setHeritageType('all');
    setSort('popular');
    setPage(1);
  };

  const hasActiveFilters =
    q.trim() !== '' || category !== 'all' || state !== 'all' || period !== 'all' || heritageType !== 'all';

  return (
    <div className="container py-10 lg:py-14">
      <div className="max-w-3xl mb-8">
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400">
          Heritage Catalog
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Discover Cultural Heritage
        </h1>
        <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
          Search and filter documented monuments, temples, museums, classical arts, manuscripts, and living cultural traditions.
        </p>
      </div>

      {/* Filter Bar */}
      <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 shadow-editorial mb-8 space-y-4">
        <div className="flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search by monument, city, state, dynasty…"
              className="pl-10"
            />
          </div>
          <div className="flex items-center gap-2">
            <SelectField
              value={sort}
              onChange={(e) => setSort(e.target.value)}
              className="w-44"
              aria-label="Sort results"
            >
              <option value="popular">Most Popular</option>
              <option value="recent">Recently Added</option>
              <option value="views">Most Viewed</option>
              <option value="title">Alphabetical</option>
            </SelectField>
            <div className="hidden sm:flex rounded-lg border border-border p-0.5 bg-muted/50">
              <button
                onClick={() => setLayout('grid')}
                className={`p-2 rounded-md ${layout === 'grid' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                aria-label="Grid view"
              >
                <LayoutGrid className="h-4 w-4" />
              </button>
              <button
                onClick={() => setLayout('list')}
                className={`p-2 rounded-md ${layout === 'list' ? 'bg-card shadow-sm text-foreground' : 'text-muted-foreground'}`}
                aria-label="List view"
              >
                <List className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
          <SelectField
            value={category}
            onChange={(e) => {
              setCategory(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by category"
          >
            <option value="all">All Categories</option>
            {(metaQuery.data?.categories || []).map((c) => (
              <option key={c.id} value={c.slug}>
                {c.name}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={state}
            onChange={(e) => {
              setState(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by state"
          >
            <option value="all">All States</option>
            {(metaQuery.data?.states || []).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={period}
            onChange={(e) => {
              setPeriod(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by historical period"
          >
            <option value="all">All Historical Periods</option>
            {(metaQuery.data?.historicalPeriods || []).map((p) => (
              <option key={p} value={p}>
                {p}
              </option>
            ))}
          </SelectField>

          <SelectField
            value={heritageType}
            onChange={(e) => {
              setHeritageType(e.target.value);
              setPage(1);
            }}
            aria-label="Filter by heritage type"
          >
            <option value="all">All Heritage Types</option>
            <option value="TANGIBLE">Tangible</option>
            <option value="INTANGIBLE">Intangible</option>
            <option value="DOCUMENTARY">Documentary</option>
            <option value="NATURAL">Natural</option>
          </SelectField>
        </div>

        <div className="flex items-center justify-between text-xs text-muted-foreground pt-1">
          <span className="inline-flex items-center gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {listQuery.data?.pagination.total ?? 0} heritage records matched
          </span>
          {hasActiveFilters && (
            <Button variant="ghost" size="sm" onClick={clearFilters}>
              <X className="h-3.5 w-3.5" /> {t.common.clearFilters}
            </Button>
          )}
        </div>
      </div>

      {/* Results */}
      {listQuery.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-96 rounded-2xl" />
          ))}
        </div>
      ) : (listQuery.data?.data || []).length === 0 ? (
        <EmptyState
          title="No heritage records match your filters"
          description="Try clearing a filter or broadening your search term to explore more cultural sites."
          action={<Button onClick={clearFilters}>Reset Filters</Button>}
        />
      ) : (
        <>
          <div
            className={
              layout === 'grid'
                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6'
                : 'flex flex-col gap-4'
            }
          >
            {(listQuery.data?.data || []).map((item) => (
              <HeritageCard key={item.id} item={item} layout={layout} />
            ))}
          </div>
          <Pagination meta={listQuery.data?.pagination} onPageChange={setPage} />
        </>
      )}
    </div>
  );
}

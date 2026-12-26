import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, Award, ExternalLink } from 'lucide-react';
import { apiRequest } from '@/services/api';
import { Input, SelectField } from '@/components/ui/Primitives';
import { Badge } from '@/components/ui/Badge';
import { HeritageMapView, type MapMarkerItem } from '@/components/map/HeritageMapView';
import { resolveMediaUrl } from '@/utils/cn';
import type { MetaResponse } from '@/types';

export function MapPage() {
  const [category, setCategory] = useState('all');
  const [state, setState] = useState('all');
  const [q, setQ] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const metaQuery = useQuery({
    queryKey: ['heritage-meta'],
    queryFn: () => apiRequest<{ success: boolean } & MetaResponse>('/heritage/meta'),
  });

  const mapQuery = useQuery({
    queryKey: ['heritage-map', category, state, q],
    queryFn: () => {
      const qs = new URLSearchParams();
      if (category !== 'all') qs.set('category', category);
      if (state !== 'all') qs.set('state', state);
      if (q.trim()) qs.set('q', q.trim());
      return apiRequest<{ success: boolean; data: MapMarkerItem[] }>(
        `/heritage/map?${qs.toString()}`
      );
    },
  });

  const items = mapQuery.data?.data || [];

  return (
    <div className="container py-8 lg:py-10 space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400">
            OpenStreetMap & Leaflet Atlas
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Interactive Heritage Map
          </h1>
          <p className="text-sm text-muted-foreground mt-1.5">
            Explore {items.length} geo-tagged cultural sites using verified coordinates from the portal database.
          </p>
        </div>

        <div className="flex flex-wrap gap-2">
          <SelectField
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="w-48"
            aria-label="Filter map by category"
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
            onChange={(e) => setState(e.target.value)}
            className="w-44"
            aria-label="Filter map by state"
          >
            <option value="all">All States</option>
            {(metaQuery.data?.states || []).map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </SelectField>
        </div>
      </div>

      {/* Category Color Legend */}
      <div className="flex flex-wrap gap-2">
        {(metaQuery.data?.categories || []).slice(0, 6).map((c) => (
          <button
            key={c.id}
            onClick={() => setCategory(category === c.slug ? 'all' : c.slug)}
            className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border transition-colors ${
              category === c.slug
                ? 'border-gold-500 bg-gold-500/15 font-medium'
                : 'border-border bg-card hover:bg-muted'
            }`}
          >
            <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: c.colorHex }} />
            {c.name}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Sidebar List */}
        <div className="lg:col-span-4 rounded-2xl border border-border bg-card shadow-editorial flex flex-col max-h-[600px] overflow-hidden">
          <div className="p-3.5 border-b border-border">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                value={q}
                onChange={(e) => setQ(e.target.value)}
                placeholder="Search locations…"
                className="pl-9 h-9"
              />
            </div>
          </div>
          <div className="flex-1 overflow-y-auto divide-y divide-border/60">
            {items.map((item) => (
              <button
                key={item.id}
                onClick={() => setSelectedId(item.id)}
                className={`w-full text-left p-3.5 flex gap-3 hover:bg-muted/60 transition-colors ${
                  selectedId === item.id ? 'bg-gold-500/12' : ''
                }`}
              >
                <img
                  src={resolveMediaUrl(item.coverImageUrl)}
                  alt={item.title}
                  className="h-14 w-16 rounded-lg object-cover shrink-0 bg-muted"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span
                      className="h-2 w-2 rounded-full shrink-0"
                      style={{ backgroundColor: item.category.colorHex }}
                    />
                    <span className="text-[10px] uppercase tracking-wider text-muted-foreground truncate">
                      {item.category.name}
                    </span>
                  </div>
                  <h3 className="text-sm font-semibold truncate mt-0.5">{item.title}</h3>
                  <div className="flex items-center justify-between text-[11px] text-muted-foreground mt-1">
                    <span className="inline-flex items-center gap-1 truncate">
                      <MapPin className="h-3 w-3 text-terracotta-500" />
                      {item.location.city}, {item.location.state}
                    </span>
                    <Link
                      to={`/heritage/${item.slug}`}
                      onClick={(e) => e.stopPropagation()}
                      className="text-gold-600 dark:text-gold-400 font-medium inline-flex items-center gap-0.5 hover:underline ml-2 shrink-0"
                    >
                      Open <ExternalLink className="h-2.5 w-2.5" />
                    </Link>
                  </div>
                </div>
              </button>
            ))}
            {items.length === 0 && (
              <p className="text-sm text-muted-foreground text-center py-10 px-4">
                No mapped sites match the selected filters.
              </p>
            )}
          </div>
        </div>

        {/* Map Canvas */}
        <div className="lg:col-span-8">
          <HeritageMapView
            items={items}
            height="600px"
            selectedId={selectedId}
            onSelect={(item) => setSelectedId(item.id)}
          />
          <div className="mt-2 flex items-center justify-between text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1">
              <Award className="h-3.5 w-3.5 text-gold-500" /> Click any marker to open its heritage summary card.
            </span>
            <Badge variant="outline">Live DB Coordinates</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}

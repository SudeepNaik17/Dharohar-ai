import { Link } from 'react-router-dom';
import { MapPin, Award, ArrowUpRight, Eye, Bookmark } from 'lucide-react';
import { Badge } from '@/components/ui/Badge';
import { resolveMediaUrl, formatNumber } from '@/utils/cn';
import type { HeritageItem } from '@/types';

export function HeritageCard({
  item,
  layout = 'grid',
}: {
  item: HeritageItem;
  layout?: 'grid' | 'list';
}) {
  const locationText = item.location
    ? `${item.location.city}, ${item.location.state}`
    : 'India';

  if (layout === 'list') {
    return (
      <Link
        to={`/heritage/${item.slug}`}
        className="group flex flex-col sm:flex-row gap-5 rounded-2xl border border-border/80 bg-card overflow-hidden shadow-editorial hover:shadow-editorial-lg hover:border-gold-400/50 transition-all duration-300"
      >
        <div className="sm:w-64 h-48 sm:h-auto relative overflow-hidden bg-muted shrink-0">
          <img
            src={resolveMediaUrl(item.coverImageUrl)}
            alt={item.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            onError={(e) => {
              (e.target as HTMLImageElement).src = '/images/hero-hampi.jpg';
            }}
          />
          {item.unescoStatus && (
            <Badge variant="gold" className="absolute top-3 left-3 bg-navy-950/85 text-gold-200 border-gold-400/50 backdrop-blur-sm">
              <Award className="h-3 w-3" /> UNESCO
            </Badge>
          )}
        </div>
        <div className="flex-1 p-5 sm:py-5 sm:pr-6 sm:pl-1 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground mb-2">
              <span className="font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
                {item.category?.name}
              </span>
              <span>•</span>
              <span>{item.historicalPeriod}</span>
              {item.isDemoData && <Badge variant="outline" className="text-[10px]">Demo</Badge>}
            </div>
            <h3 className="font-display text-xl font-semibold text-foreground group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
              {item.title}
            </h3>
            <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
              {item.shortDescription}
            </p>
          </div>
          <div className="flex items-center justify-between pt-4 mt-4 border-t border-border/50 text-xs text-muted-foreground">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-terracotta-500" />
              {locationText}
            </span>
            <div className="flex items-center gap-4">
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5" /> {formatNumber(item.viewCount)}
              </span>
              <span className="inline-flex items-center gap-1 font-medium text-foreground group-hover:text-gold-600">
                Explore <ArrowUpRight className="h-3.5 w-3.5" />
              </span>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Link
      to={`/heritage/${item.slug}`}
      className="group flex flex-col rounded-2xl border border-border/80 bg-card overflow-hidden shadow-editorial hover:shadow-editorial-lg hover:-translate-y-0.5 hover:border-gold-400/50 transition-all duration-300"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <img
          src={resolveMediaUrl(item.coverImageUrl)}
          alt={item.title}
          loading="lazy"
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          onError={(e) => {
            (e.target as HTMLImageElement).src = '/images/hero-hampi.jpg';
          }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/60 via-transparent to-transparent" />
        <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
          {item.unescoStatus && (
            <Badge variant="gold" className="bg-navy-950/80 text-gold-200 border-gold-400/50 backdrop-blur-sm">
              <Award className="h-3 w-3" /> UNESCO
            </Badge>
          )}
        </div>
        <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-xs text-ivory-100">
          <span className="inline-flex items-center gap-1 drop-shadow">
            <MapPin className="h-3.5 w-3.5 text-gold-300" /> {locationText}
          </span>
          <span className="inline-flex items-center gap-1 bg-navy-950/55 backdrop-blur-sm px-2 py-0.5 rounded-full text-[11px]">
            <Eye className="h-3 w-3" /> {formatNumber(item.viewCount)}
          </span>
        </div>
      </div>

      <div className="flex-1 p-5 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 mb-1.5">
            <span className="text-[11px] font-semibold uppercase tracking-wider text-gold-600 dark:text-gold-400">
              {item.category?.name}
            </span>
            <span className="text-[11px] text-muted-foreground">{item.historicalPeriod}</span>
          </div>
          <h3 className="font-display text-lg font-semibold leading-snug text-foreground group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors line-clamp-2">
            {item.title}
          </h3>
          <p className="text-sm text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
            {item.shortDescription}
          </p>
        </div>

        <div className="flex items-center justify-between pt-4 mt-4 border-t border-border/50 text-xs">
          <span className="text-muted-foreground">
            {item.heritageType.charAt(0) + item.heritageType.slice(1).toLowerCase()}
          </span>
          <span className="inline-flex items-center gap-1 font-medium text-primary group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
            View details <ArrowUpRight className="h-3.5 w-3.5" />
          </span>
        </div>
      </div>
    </Link>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { motion } from 'framer-motion';
import {
  Search,
  Compass,
  MapPin,
  Landmark,
  Building2,
  Library,
  Palette,
  Music,
  Sparkles,
  Flame,
  Utensils,
  FileText,
  ScrollText,
  Mic,
  ArrowRight,
  Users,
  BookOpen,
  ShieldCheck,
  Mail,
  Award,
  CheckCircle2,
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Skeleton } from '@/components/ui/Primitives';
import { HeritageCard } from '@/components/heritage/HeritageCard';
import { HeritageMapView, type MapMarkerItem } from '@/components/map/HeritageMapView';
import { formatNumber, resolveMediaUrl, humanizeEnum } from '@/utils/cn';
import type { CulturalStory, HeritageItem, MetaResponse } from '@/types';

const ICON_MAP: Record<string, React.ReactNode> = {
  landmark: <Landmark className="h-5 w-5" />,
  'building-2': <Building2 className="h-5 w-5" />,
  library: <Library className="h-5 w-5" />,
  palette: <Palette className="h-5 w-5" />,
  music: <Music className="h-5 w-5" />,
  sparkles: <Sparkles className="h-5 w-5" />,
  flame: <Flame className="h-5 w-5" />,
  utensils: <Utensils className="h-5 w-5" />,
  'file-text': <FileText className="h-5 w-5" />,
  'scroll-text': <ScrollText className="h-5 w-5" />,
  mic: <Mic className="h-5 w-5" />,
  compass: <Compass className="h-5 w-5" />,
};

export function HomePage() {
  const { t, language } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [heroQuery, setHeroQuery] = useState('');
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const [subscribing, setSubscribing] = useState(false);
  const [subscribed, setSubscribed] = useState(false);

  const metaQuery = useQuery({
    queryKey: ['heritage-meta'],
    queryFn: () => apiRequest<{ success: boolean } & MetaResponse>('/heritage/meta'),
  });

  const featuredQuery = useQuery({
    queryKey: ['heritage-featured', language],
    queryFn: () =>
      apiRequest<{ success: boolean; data: HeritageItem[] }>(
        `/heritage?featured=true&limit=6&lang=${language}`
      ),
  });

  const recentQuery = useQuery({
    queryKey: ['heritage-recent', language],
    queryFn: () =>
      apiRequest<{ success: boolean; data: HeritageItem[] }>(
        `/heritage?sort=recent&limit=4&lang=${language}`
      ),
  });

  const storiesQuery = useQuery({
    queryKey: ['stories-featured'],
    queryFn: () =>
      apiRequest<{ success: boolean; data: CulturalStory[] }>('/stories?featured=true&limit=3'),
  });

  const allStoriesQuery = useQuery({
    queryKey: ['stories-home-traditions'],
    queryFn: () => apiRequest<{ success: boolean; data: CulturalStory[] }>('/stories?limit=6'),
  });

  const mapQuery = useQuery({
    queryKey: ['heritage-map-preview'],
    queryFn: () => apiRequest<{ success: boolean; data: MapMarkerItem[] }>('/heritage/map'),
  });

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (!heroQuery.trim()) {
      navigate('/discover');
      return;
    }
    navigate(`/search?q=${encodeURIComponent(heroQuery.trim())}`);
  };

  const handleSubscribe = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newsletterEmail.trim()) return;
    setSubscribing(true);
    try {
      await apiRequest('/newsletter', {
        method: 'POST',
        body: JSON.stringify({ email: newsletterEmail.trim() }),
      });
      setSubscribed(true);
      setNewsletterEmail('');
      toast('Subscribed to Heritage Dispatch', 'You will receive monthly archival updates.', 'success');
    } catch (err) {
      toast('Subscription failed', (err as Error).message, 'error');
    } finally {
      setSubscribing(false);
    }
  };

  const stats = metaQuery.data?.stats;

  return (
    <div className="bg-background">
      {/* HERO SECTION */}
      <section className="relative min-h-[600px] lg:min-h-[660px] flex items-center overflow-hidden bg-navy-950">
        <img
          src="/images/hero-hampi.jpg"
          alt="Golden sunrise over Hampi stone chariot and granite colonnades"
          className="absolute inset-0 w-full h-full object-cover object-center opacity-70 scale-[1.02]"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-navy-950/92 via-navy-950/68 to-navy-950/35" />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950/80 via-transparent to-transparent" />

        <div className="container relative z-10 py-20 lg:py-24">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: 'easeOut' }}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 rounded-full border border-gold-400/40 bg-navy-900/70 backdrop-blur-sm px-3.5 py-1.5 text-xs font-medium text-gold-300 mb-6">
              <Award className="h-3.5 w-3.5" />
              {t.hero.eyebrow}
            </div>

            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-ivory-50 leading-[1.08] tracking-tight">
              {t.hero.title}
            </h1>

            <p className="mt-5 text-base sm:text-lg text-ivory-200/90 leading-relaxed max-w-2xl font-light">
              {t.hero.subtitle}
            </p>

            {/* Hero Search Bar */}
            <form
              onSubmit={handleHeroSearch}
              className="mt-8 flex flex-col sm:flex-row gap-2.5 max-w-2xl rounded-2xl bg-ivory-50/95 dark:bg-navy-900/95 p-2 shadow-editorial-lg border border-gold-300/30"
            >
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-navy-600 dark:text-gold-400" />
                <input
                  type="text"
                  value={heroQuery}
                  onChange={(e) => setHeroQuery(e.target.value)}
                  placeholder={t.hero.searchPlaceholder}
                  className="w-full h-11 pl-10 pr-4 rounded-xl bg-transparent text-navy-950 dark:text-ivory-50 placeholder:text-navy-500/70 dark:placeholder:text-navy-300 text-sm focus:outline-none"
                />
              </div>
              <Button type="submit" variant="gold" size="lg" className="h-11 px-6 rounded-xl">
                {t.hero.searchBtn}
              </Button>
            </form>

            {/* CTAs */}
            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Button asChild variant="gold" size="lg" className="rounded-xl">
                <Link to="/discover">
                  {t.hero.exploreBtn} <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button
                asChild
                variant="outline"
                size="lg"
                className="rounded-xl border-ivory-200/35 bg-navy-950/40 text-ivory-50 hover:bg-ivory-50/15 hover:text-ivory-50"
              >
                <Link to="/map">
                  <MapPin className="h-4 w-4 text-gold-300" /> {t.hero.mapBtn}
                </Link>
              </Button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* REAL DATABASE STATISTICS STRIP */}
      <section className="border-b border-border bg-card">
        <div className="container py-8 grid grid-cols-2 lg:grid-cols-4 gap-6">
          {[
            { label: 'Documented Heritage Sites', value: stats?.heritageCount ?? 0, icon: <Landmark className="h-5 w-5 text-gold-500" /> },
            { label: 'Digital Archive Resources', value: stats?.archiveCount ?? 0, icon: <ScrollText className="h-5 w-5 text-terracotta-500" /> },
            { label: 'Cultural Traditions & Stories', value: stats?.storyCount ?? 0, icon: <BookOpen className="h-5 w-5 text-sage-500" /> },
            { label: 'States & Regions Represented', value: stats?.statesCount ?? 0, icon: <MapPin className="h-5 w-5 text-navy-600 dark:text-gold-300" /> },
          ].map((stat) => (
            <div key={stat.label} className="flex items-center gap-4">
              <div className="h-12 w-12 rounded-xl bg-muted/80 border border-border flex items-center justify-center shrink-0">
                {stat.icon}
              </div>
              <div>
                <div className="font-display text-2xl sm:text-3xl font-semibold text-foreground leading-none">
                  {metaQuery.isLoading ? '—' : formatNumber(stat.value)}
                </div>
                <div className="text-xs text-muted-foreground mt-1">{stat.label}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* EXPLORE BY CATEGORY */}
      <section className="container py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400">
              Curated Taxonomy
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
              {t.sections.categories}
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
              {t.sections.categoriesSub}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/discover">
              {t.sections.viewAll} <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {metaQuery.isLoading
            ? Array.from({ length: 8 }).map((_, i) => <Skeleton key={i} className="h-28 rounded-2xl" />)
            : (metaQuery.data?.categories || []).slice(0, 12).map((cat) => (
                <Link
                  key={cat.id}
                  to={`/discover?category=${cat.slug}`}
                  className="group rounded-2xl border border-border/80 bg-card p-5 shadow-editorial hover:shadow-editorial-lg hover:border-gold-400/60 transition-all"
                >
                  <div
                    className="h-10 w-10 rounded-xl flex items-center justify-center mb-3.5 transition-transform group-hover:scale-105"
                    style={{ backgroundColor: `${cat.colorHex}18`, color: cat.colorHex }}
                  >
                    {ICON_MAP[cat.icon] || <Landmark className="h-5 w-5" />}
                  </div>
                  <h3 className="font-sans text-sm font-semibold text-foreground group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
                    {cat.name}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {cat._count?.items || 0} records
                  </p>
                </Link>
              ))}
        </div>
      </section>

      {/* FEATURED MONUMENTS */}
      <section className="bg-muted/40 border-y border-border/60 py-16 lg:py-20">
        <div className="container">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta-500">
                Editorial Selection
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
                {t.sections.featured}
              </h2>
              <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
                {t.sections.featuredSub}
              </p>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/discover">
                Explore Catalog <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {featuredQuery.isLoading
              ? Array.from({ length: 6 }).map((_, i) => <Skeleton key={i} className="h-96 rounded-2xl" />)
              : (featuredQuery.data?.data || []).map((item) => (
                  <HeritageCard key={item.id} item={item} />
                ))}
          </div>
        </div>
      </section>

      {/* POPULAR CULTURAL TRADITIONS */}
      <section className="container py-16 lg:py-20">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
          <div>
            <span className="text-xs font-semibold uppercase tracking-[0.18em] text-sage-600 dark:text-sage-400">
              Intangible Heritage
            </span>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
              {t.sections.traditions}
            </h2>
            <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
              {t.sections.traditionsSub}
            </p>
          </div>
          <Button asChild variant="outline" size="sm">
            <Link to="/stories">
              All Traditions <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {(allStoriesQuery.data?.data || []).slice(0, 6).map((story) => (
            <Link
              key={story.id}
              to={`/stories?highlight=${story.slug}`}
              className="group rounded-2xl border border-border/80 bg-card overflow-hidden shadow-editorial hover:shadow-editorial-lg transition-all flex flex-col"
            >
              <div className="aspect-[16/10] relative overflow-hidden bg-muted">
                <img
                  src={resolveMediaUrl(story.coverImageUrl)}
                  alt={story.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <Badge variant="gold" className="absolute top-3 left-3 bg-navy-950/80 text-gold-200 border-gold-400/40 backdrop-blur-sm">
                  {humanizeEnum(story.storyType)}
                </Badge>
              </div>
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">
                    {story.region}, {story.state}
                    {story.seasonOrMonth ? ` • ${story.seasonOrMonth}` : ''}
                  </p>
                  <h3 className="font-display text-lg font-semibold group-hover:text-gold-600 dark:group-hover:text-gold-400 transition-colors">
                    {story.title}
                  </h3>
                  <p className="text-sm text-muted-foreground mt-2 line-clamp-2">{story.summary}</p>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* INTERACTIVE MAP PREVIEW */}
      <section className="bg-navy-950 text-ivory-50 py-16 lg:py-20">
        <div className="container">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-400">
                Geospatial Archive
              </span>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold mt-1 text-ivory-50">
                {t.sections.mapPreview}
              </h2>
              <p className="text-sm text-navy-200 mt-2 max-w-2xl">
                {t.sections.mapPreviewSub}
              </p>
            </div>
            <Button asChild variant="gold">
              <Link to="/map">
                Open Full Atlas <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>

          <HeritageMapView items={mapQuery.data?.data || []} height="440px" />
        </div>
      </section>

      {/* RECENTLY ADDED & FEATURED STORIES */}
      <section className="container py-16 lg:py-20 space-y-16">
        <div>
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400">
                Latest Acquisitions
              </span>
              <h2 className="font-display text-3xl font-semibold mt-1">{t.sections.recent}</h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/discover?sort=recent">View Recent</Link>
            </Button>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {(recentQuery.data?.data || []).map((item) => (
              <HeritageCard key={item.id} item={item} />
            ))}
          </div>
        </div>

        {/* FEATURED HISTORICAL STORIES */}
        <div>
          <div className="flex items-end justify-between mb-8">
            <div>
              <span className="text-xs font-semibold uppercase tracking-[0.18em] text-terracotta-500">
                Narratives & Folios
              </span>
              <h2 className="font-display text-3xl font-semibold mt-1">{t.sections.stories}</h2>
            </div>
            <Button asChild variant="outline" size="sm">
              <Link to="/archive">Open Digital Archive</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {(storiesQuery.data?.data || []).map((story) => (
              <div
                key={story.id}
                className="rounded-2xl border border-border bg-card p-6 shadow-editorial flex flex-col justify-between"
              >
                <div>
                  <Badge variant="terracotta" className="mb-3">{humanizeEnum(story.storyType)}</Badge>
                  <h3 className="font-display text-xl font-semibold">{story.title}</h3>
                  <p className="text-sm text-muted-foreground mt-2.5 leading-relaxed line-clamp-3">
                    {story.culturalBackground}
                  </p>
                </div>
                <div className="pt-4 mt-5 border-t border-border/60 flex items-center justify-between text-xs">
                  <span className="text-muted-foreground">{story.state}</span>
                  <Link
                    to={`/stories?highlight=${story.slug}`}
                    className="font-semibold text-gold-600 dark:text-gold-400 hover:underline"
                  >
                    Read story →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* COMMUNITY CONTRIBUTION CTA */}
      <section className="container pb-16 lg:pb-20">
        <div className="rounded-3xl bg-gradient-to-br from-navy-900 to-navy-950 text-ivory-50 p-8 sm:p-12 lg:p-16 border border-gold-400/25 shadow-editorial-lg grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          <div className="lg:col-span-8 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-gold-300">
              <Users className="h-4 w-4" /> Community Stewardship
            </div>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-ivory-50">
              {t.sections.contributeTitle}
            </h2>
            <p className="text-navy-100 leading-relaxed max-w-2xl text-sm sm:text-base">
              {t.sections.contributeSub}
            </p>
            <div className="flex flex-wrap items-center gap-4 pt-2 text-xs text-navy-200">
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-4 w-4 text-sage-400" /> Reviewed by editors before publishing
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-4 w-4 text-gold-400" /> Attribution preserved for every contributor
              </span>
            </div>
          </div>
          <div className="lg:col-span-4 flex lg:justify-end">
            <Button asChild variant="gold" size="lg" className="rounded-xl px-7">
              <Link to="/contribute">
                {t.sections.contributeBtn} <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* NEWSLETTER */}
      <section className="border-t border-border bg-muted/40 py-14">
        <div className="container max-w-2xl text-center">
          <div className="h-11 w-11 rounded-xl bg-gold-500/15 text-gold-600 dark:text-gold-400 flex items-center justify-center mx-auto mb-4">
            <Mail className="h-5 w-5" />
          </div>
          <h2 className="font-display text-2xl sm:text-3xl font-semibold">
            {t.sections.newsletterTitle}
          </h2>
          <p className="text-sm text-muted-foreground mt-2">{t.sections.newsletterSub}</p>

          {subscribed ? (
            <div className="mt-6 inline-flex items-center gap-2 rounded-full bg-sage-500/15 text-sage-700 dark:text-sage-300 px-4 py-2 text-sm font-medium">
              <CheckCircle2 className="h-4 w-4" /> Thank you for subscribing to Dharohar Dispatch.
            </div>
          ) : (
            <form onSubmit={handleSubscribe} className="mt-6 flex flex-col sm:flex-row gap-2.5 max-w-md mx-auto">
              <input
                type="email"
                required
                value={newsletterEmail}
                onChange={(e) => setNewsletterEmail(e.target.value)}
                placeholder="you@example.com"
                className="flex-1 h-11 px-4 rounded-xl border border-input bg-card text-sm focus:outline-none focus:ring-2 focus:ring-ring"
              />
              <Button type="submit" disabled={subscribing} className="h-11 rounded-xl px-6">
                {subscribing ? 'Subscribing…' : t.sections.newsletterBtn}
              </Button>
            </form>
          )}
        </div>
      </section>
    </div>
  );
}

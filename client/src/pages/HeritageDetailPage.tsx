import React, { useState } from 'react';
import { Link, useParams, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  MapPin,
  Bookmark,
  Share2,
  Award,
  ArrowLeft,
  Clock,
  Sparkles,
  BookOpen,
  Landmark,
  Eye,
  Send,
  FileText,
  ExternalLink,
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useLanguage } from '@/context/LanguageContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, Skeleton, Textarea, SelectField, Label } from '@/components/ui/Primitives';
import { HeritageCard } from '@/components/heritage/HeritageCard';
import { HeritageMapView } from '@/components/map/HeritageMapView';
import { resolveMediaUrl, formatNumber, humanizeEnum, formatDate } from '@/utils/cn';
import type { HeritageItem } from '@/types';

export function HeritageDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { language, t } = useLanguage();
  const { toast } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [aiSummary, setAiSummary] = useState<{ summary: string; disclaimer: string } | null>(null);
  const [summarizing, setSummarizing] = useState(false);
  const [reviewType, setReviewType] = useState<'FEEDBACK' | 'CORRECTION' | 'ADDITIONAL_INFO'>('CORRECTION');
  const [comment, setComment] = useState('');

  const detailQuery = useQuery({
    queryKey: ['heritage-detail', slug, language],
    queryFn: () =>
      apiRequest<{ success: boolean; data: HeritageItem; related: HeritageItem[] }>(
        `/heritage/${slug}?lang=${language}`
      ),
    enabled: Boolean(slug),
  });

  const item = detailQuery.data?.data;
  const related = detailQuery.data?.related || [];

  const bookmarkMutation = useMutation({
    mutationFn: async () => {
      if (!item) return;
      if (item.isBookmarked) {
        return apiRequest(`/bookmarks/${item.id}`, { method: 'DELETE' });
      }
      return apiRequest('/bookmarks', {
        method: 'POST',
        body: JSON.stringify({ heritageItemId: item.id }),
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['heritage-detail', slug] });
      toast(
        item?.isBookmarked ? 'Removed from bookmarks' : 'Saved to bookmarks',
        item?.title,
        'success'
      );
    },
    onError: (err) => toast('Action failed', (err as Error).message, 'error'),
  });

  const reviewMutation = useMutation({
    mutationFn: () =>
      apiRequest(`/heritage/${item!.id}/reviews`, {
        method: 'POST',
        body: JSON.stringify({ reviewType, comment }),
      }),
    onSuccess: () => {
      setComment('');
      toast('Submission received', 'Editors will review your note or correction.', 'success');
    },
    onError: (err) => toast('Could not submit', (err as Error).message, 'error'),
  });

  const handleBookmark = () => {
    if (!user) {
      toast('Sign in required', 'Please sign in to save bookmarks.', 'info');
      navigate(`/login?redirect=/heritage/${slug}`);
      return;
    }
    bookmarkMutation.mutate();
  };

  const handleShare = async () => {
    const shareUrl = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title: item?.title, url: shareUrl });
        return;
      } catch {
        // fallback to clipboard
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      toast('Link copied', 'Share URL copied to clipboard.', 'success');
    } catch {
      toast('Share URL ready', shareUrl, 'info');
    }
  };

  const handleSummarize = async () => {
    if (!item || summarizing) return;
    setSummarizing(true);
    try {
      const res = await apiRequest<{ summary: string; disclaimer: string }>('/ai/summarize', {
        method: 'POST',
        body: JSON.stringify({
          title: item.title,
          language,
          text: `${item.detailedDescription}\n\n${item.historicalBackground}\n\n${item.culturalSignificance}`,
        }),
      });
      setAiSummary({ summary: res.summary, disclaimer: res.disclaimer });
    } catch (err) {
      toast('Summarization failed', (err as Error).message, 'error');
    } finally {
      setSummarizing(false);
    }
  };

  if (detailQuery.isLoading) {
    return (
      <div className="container py-10 space-y-6">
        <Skeleton className="h-[420px] w-full rounded-3xl" />
        <Skeleton className="h-12 w-1/2" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (!item) {
    return (
      <div className="container py-20 text-center">
        <h1 className="font-display text-3xl font-semibold">Heritage record not found</h1>
        <Button asChild className="mt-6">
          <Link to="/discover">Back to Discovery</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-16">
      {/* Hero Banner */}
      <section className="relative h-[380px] sm:h-[460px] bg-navy-950 overflow-hidden">
        <img
          src={resolveMediaUrl(item.coverImageUrl)}
          alt={item.title}
          className="w-full h-full object-cover opacity-80"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-navy-950 via-navy-950/45 to-navy-950/20" />
        <div className="container absolute inset-0 flex flex-col justify-between py-6 sm:py-10">
          <Link
            to="/discover"
            className="inline-flex items-center gap-1.5 w-fit px-3 py-1.5 rounded-full bg-navy-950/60 text-ivory-100 text-xs font-medium hover:bg-navy-900 backdrop-blur-sm"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Discovery
          </Link>

          <div className="max-w-4xl space-y-3">
            <div className="flex flex-wrap items-center gap-2">
              <Badge variant="gold" className="bg-gold-500 text-navy-950 border-transparent">
                {item.category?.name}
              </Badge>
              {item.unescoStatus && (
                <Badge variant="gold" className="bg-navy-950/80 text-gold-200 border-gold-400/50">
                  <Award className="h-3 w-3" /> {t.common.unesco}
                </Badge>
              )}
              {item.isDemoData && (
                <Badge variant="outline" className="border-ivory-200/40 text-ivory-200">
                  Demonstration Record
                </Badge>
              )}
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-semibold text-ivory-50 leading-tight">
              {item.title}
            </h1>
            {item.subtitle && <p className="text-ivory-200 text-base sm:text-lg">{item.subtitle}</p>}

            <div className="flex flex-wrap items-center gap-4 text-xs sm:text-sm text-ivory-200/90 pt-1">
              {item.location && (
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="h-4 w-4 text-gold-300" />
                  {item.location.city}, {item.location.state}, {item.location.country}
                </span>
              )}
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-gold-300" /> {item.historicalPeriod}
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Eye className="h-4 w-4 text-gold-300" /> {formatNumber(item.viewCount)} views
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="container mt-8 grid grid-cols-1 lg:grid-cols-12 gap-8">
        <div className="lg:col-span-8 space-y-8">
          {/* Action Strip */}
          <div className="flex flex-wrap items-center justify-between gap-3 pb-5 border-b border-border">
            <div className="flex flex-wrap gap-2">
              <Button
                variant={item.isBookmarked ? 'gold' : 'outline'}
                size="sm"
                onClick={handleBookmark}
                disabled={bookmarkMutation.isPending}
              >
                <Bookmark className="h-4 w-4" fill={item.isBookmarked ? 'currentColor' : 'none'} />
                {item.isBookmarked ? t.common.bookmarked : t.common.bookmark}
              </Button>
              <Button variant="outline" size="sm" onClick={handleShare}>
                <Share2 className="h-4 w-4" /> {t.common.share}
              </Button>
              <Button variant="secondary" size="sm" onClick={handleSummarize} disabled={summarizing}>
                <Sparkles className="h-4 w-4" />
                {summarizing ? 'Summarizing…' : t.ai.summarize}
              </Button>
            </div>
            {item.tags && item.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                {item.tags.map((tag) => (
                  <Link key={tag.id} to={`/search?tag=${tag.slug}`}>
                    <Badge variant="outline" className="hover:border-gold-400">
                      #{tag.name}
                    </Badge>
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* AI Summary Box */}
          {aiSummary && (
            <Card className="p-5 border-gold-400/50 bg-gold-50/60 dark:bg-gold-900/15 space-y-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-gold-700 dark:text-gold-300">
                <Sparkles className="h-3.5 w-3.5" /> Quick Summary
              </div>
              <p className="text-sm leading-relaxed">{aiSummary.summary}</p>
              <p className="text-[11px] text-muted-foreground italic">{aiSummary.disclaimer}</p>
            </Card>
          )}

          {/* Detailed Narrative Sections */}
          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold">Overview</h2>
            <p className="text-muted-foreground leading-relaxed text-[15px] whitespace-pre-line">
              {item.detailedDescription}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-gold-500" /> Historical Background
            </h2>
            <p className="text-muted-foreground leading-relaxed text-[15px] whitespace-pre-line">
              {item.historicalBackground}
            </p>
          </section>

          <section className="space-y-3">
            <h2 className="font-display text-2xl font-semibold">Cultural Significance</h2>
            <p className="text-muted-foreground leading-relaxed text-[15px] whitespace-pre-line">
              {item.culturalSignificance}
            </p>
          </section>

          {item.architecturalInfo && (
            <section className="space-y-3">
              <h2 className="font-display text-2xl font-semibold flex items-center gap-2">
                <Landmark className="h-5 w-5 text-terracotta-500" /> Architectural Notes
              </h2>
              <Card className="p-5 bg-muted/40">
                <p className="text-sm text-foreground/90 leading-relaxed whitespace-pre-line">
                  {item.architecturalInfo}
                </p>
              </Card>
            </section>
          )}

          {/* Historical Timeline */}
          {item.timelines && item.timelines.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Historical Timeline</h2>
              <div className="relative pl-6 border-l-2 border-gold-400/50 space-y-6">
                {item.timelines.map((ev) => (
                  <div key={ev.id} className="relative">
                    <span className="absolute -left-[31px] top-1.5 h-3.5 w-3.5 rounded-full bg-gold-500 border-2 border-background" />
                    <div className="flex flex-wrap items-center gap-2">
                      <Badge variant="gold">{ev.yearLabel}</Badge>
                      {ev.era && <span className="text-xs text-muted-foreground">{ev.era}</span>}
                    </div>
                    <h3 className="font-sans text-base font-semibold mt-1.5">{ev.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
                      {ev.description}
                    </p>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Linked Archive Resources */}
          {item.archiveResources && item.archiveResources.length > 0 && (
            <section className="space-y-4">
              <h2 className="font-display text-2xl font-semibold">Archived Documents & Media</h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {item.archiveResources.map((res) => (
                  <Link
                    key={res.id}
                    to={`/archive?resource=${res.slug}`}
                    className="group rounded-xl border border-border bg-card p-3.5 flex gap-3 hover:border-gold-400 transition-colors"
                  >
                    <img
                      src={resolveMediaUrl(res.thumbnailUrl || res.fileUrl)}
                      alt={res.title}
                      className="h-16 w-16 rounded-lg object-cover bg-muted shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <Badge variant="outline" className="text-[10px] mb-1">
                        {humanizeEnum(res.resourceType)}
                      </Badge>
                      <h4 className="text-sm font-medium line-clamp-1 group-hover:text-gold-600">
                        {res.title}
                      </h4>
                      <p className="text-xs text-muted-foreground truncate">
                        {res.historicalDate || res.license}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </section>
          )}

          {/* Correction / Feedback Form */}
          <Card className="p-6 space-y-4">
            <div>
              <h3 className="font-display text-xl font-semibold">Submit a Correction or Note</h3>
              <p className="text-xs text-muted-foreground mt-1">
                Help keep historical documentation accurate. All notes are reviewed by editors.
              </p>
            </div>
            {user ? (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  reviewMutation.mutate();
                }}
                className="space-y-3"
              >
                <div>
                  <Label>Submission Type</Label>
                  <SelectField
                    value={reviewType}
                    onChange={(e) => setReviewType(e.target.value as 'FEEDBACK' | 'CORRECTION' | 'ADDITIONAL_INFO')}
                    className="mt-1.5"
                  >
                    <option value="CORRECTION">Historical Correction</option>
                    <option value="ADDITIONAL_INFO">Additional Verified Information</option>
                    <option value="FEEDBACK">General Feedback</option>
                  </SelectField>
                </div>
                <div>
                  <Label>Details</Label>
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Share source citations, date corrections, or architectural notes…"
                    required
                    minLength={8}
                    className="mt-1.5"
                  />
                </div>
                <Button type="submit" disabled={reviewMutation.isPending}>
                  <Send className="h-3.5 w-3.5" />
                  {reviewMutation.isPending ? 'Submitting…' : 'Submit for Editorial Review'}
                </Button>
              </form>
            ) : (
              <Button asChild variant="outline" size="sm">
                <Link to={`/login?redirect=/heritage/${slug}`}>Sign in to submit feedback</Link>
              </Button>
            )}
          </Card>
        </div>

        {/* Sidebar */}
        <aside className="lg:col-span-4 space-y-6">
          {/* Quick Facts */}
          <Card className="p-5 space-y-3.5">
            <h3 className="font-display text-lg font-semibold border-b border-border pb-2.5">
              Quick Facts
            </h3>
            <dl className="space-y-2.5 text-sm">
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Category</dt>
                <dd className="font-medium text-right">{item.category?.name}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Type</dt>
                <dd className="font-medium">{humanizeEnum(item.heritageType)}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Period</dt>
                <dd className="font-medium text-right">{item.historicalPeriod}</dd>
              </div>
              {item.location && (
                <>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">City / District</dt>
                    <dd className="font-medium text-right">
                      {item.location.city}
                      {item.location.district ? `, ${item.location.district}` : ''}
                    </dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">State / Region</dt>
                    <dd className="font-medium text-right">{item.location.state}</dd>
                  </div>
                  <div className="flex justify-between gap-2">
                    <dt className="text-muted-foreground">Coordinates</dt>
                    <dd className="font-mono text-xs">
                      {item.location.latitude.toFixed(4)}, {item.location.longitude.toFixed(4)}
                    </dd>
                  </div>
                </>
              )}
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Contributor</dt>
                <dd className="font-medium text-right">{item.contributorName || 'Curatorial Team'}</dd>
              </div>
              <div className="flex justify-between gap-2">
                <dt className="text-muted-foreground">Cataloged</dt>
                <dd className="font-medium">{formatDate(item.createdAt)}</dd>
              </div>
            </dl>
          </Card>

          {/* Embedded Location Map */}
          {item.location && (
            <Card className="p-4 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">Location Map</h3>
                <Link
                  to="/map"
                  className="text-xs font-medium text-gold-600 dark:text-gold-400 inline-flex items-center gap-1 hover:underline"
                >
                  Full Atlas <ExternalLink className="h-3 w-3" />
                </Link>
              </div>
              <HeritageMapView
                items={[
                  {
                    id: item.id,
                    title: item.title,
                    slug: item.slug,
                    shortDescription: item.shortDescription,
                    coverImageUrl: item.coverImageUrl,
                    historicalPeriod: item.historicalPeriod,
                    unescoStatus: item.unescoStatus,
                    category: item.category,
                    location: item.location,
                  },
                ]}
                center={[item.location.latitude, item.location.longitude]}
                zoom={11}
                height="260px"
              />
            </Card>
          )}

          {/* Sources & References */}
          {item.referencesText && (
            <Card className="p-5 space-y-2.5">
              <h3 className="font-display text-lg font-semibold flex items-center gap-2">
                <FileText className="h-4 w-4 text-gold-500" /> References & Sources
              </h3>
              <p className="text-xs text-muted-foreground leading-relaxed whitespace-pre-line">
                {item.referencesText}
              </p>
            </Card>
          )}
        </aside>
      </div>

      {/* Related Heritage */}
      {related.length > 0 && (
        <section className="container mt-16 pt-12 border-t border-border">
          <h2 className="font-display text-2xl sm:text-3xl font-semibold mb-6">
            Related Heritage Sites
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {related.map((r) => (
              <HeritageCard key={r.id} item={r} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}

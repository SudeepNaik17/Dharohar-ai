import React, { useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Bookmark,
  FilePlus2,
  Clock,
  Bell,
  User,
  Trash2,
  CheckCheck,
  Shield,
  ArrowRight,
} from 'lucide-react';
import { apiRequest } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, Input, Textarea, Label, SelectField } from '@/components/ui/Primitives';
import { formatDate, resolveMediaUrl, humanizeEnum } from '@/utils/cn';
import type { Contribution, HeritageItem, NotificationItem } from '@/types';

const STATUS_BADGE: Record<string, 'gold' | 'sage' | 'terracotta' | 'destructive' | 'outline'> = {
  PENDING: 'gold',
  APPROVED: 'sage',
  CHANGES_REQUESTED: 'terracotta',
  REJECTED: 'destructive',
};

export function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();
  const [params, setParams] = useSearchParams();
  const activeTab = params.get('tab') || 'bookmarks';

  const [profileForm, setProfileForm] = useState({
    fullName: user?.profile?.fullName || '',
    displayName: user?.profile?.displayName || '',
    bio: user?.profile?.bio || '',
    location: user?.profile?.location || '',
    state: user?.profile?.state || '',
    expertise: user?.profile?.expertise || '',
    preferredLanguage: user?.profile?.preferredLanguage || 'en',
  });

  const bookmarksQuery = useQuery({
    queryKey: ['my-bookmarks'],
    queryFn: () =>
      apiRequest<{ data: Array<{ id: string; heritageItem: HeritageItem; createdAt: string }> }>(
        '/bookmarks'
      ),
  });

  const contribsQuery = useQuery({
    queryKey: ['my-contributions'],
    queryFn: () => apiRequest<{ data: Contribution[] }>('/contributions/my'),
  });

  const recentQuery = useQuery({
    queryKey: ['my-recent-views'],
    queryFn: () =>
      apiRequest<{ data: Array<{ viewedAt: string; item: HeritageItem }> }>('/user/recent-views'),
  });

  const notifQuery = useQuery({
    queryKey: ['my-notifications'],
    queryFn: () =>
      apiRequest<{ data: NotificationItem[]; unreadCount: number }>('/notifications'),
  });

  const removeBookmark = useMutation({
    mutationFn: (id: string) => apiRequest(`/bookmarks/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['my-bookmarks'] });
      toast('Bookmark removed', undefined, 'info');
    },
  });

  const markAllRead = useMutation({
    mutationFn: () => apiRequest('/notifications/read-all', { method: 'PATCH' }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['my-notifications'] }),
  });

  const updateProfile = useMutation({
    mutationFn: () =>
      apiRequest('/auth/profile', {
        method: 'PUT',
        body: JSON.stringify(profileForm),
      }),
    onSuccess: async () => {
      await refreshUser();
      toast('Profile saved', 'Your preferences have been updated.', 'success');
    },
    onError: (err) => toast('Save failed', (err as Error).message, 'error'),
  });

  const tabs = [
    { id: 'bookmarks', label: 'Bookmarks', icon: <Bookmark className="h-4 w-4" />, count: bookmarksQuery.data?.data.length },
    { id: 'contributions', label: 'Contributions', icon: <FilePlus2 className="h-4 w-4" />, count: contribsQuery.data?.data.length },
    { id: 'recent', label: 'Recently Viewed', icon: <Clock className="h-4 w-4" /> },
    { id: 'notifications', label: 'Notifications', icon: <Bell className="h-4 w-4" />, count: notifQuery.data?.unreadCount },
    { id: 'profile', label: 'Profile & Settings', icon: <User className="h-4 w-4" /> },
  ];

  return (
    <div className="container py-10 lg:py-12 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-border">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Badge variant="gold">{user?.role}</Badge>
            <span className="text-xs text-muted-foreground">{user?.email}</span>
          </div>
          <h1 className="font-display text-3xl font-semibold">
            Welcome, {user?.profile?.fullName || 'Explorer'}
          </h1>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button asChild variant="gold" size="sm">
            <Link to="/contribute">
              <FilePlus2 className="h-4 w-4" /> New Contribution
            </Link>
          </Button>
          {user?.role === 'ADMIN' && (
            <Button asChild variant="outline" size="sm">
              <Link to="/admin">
                <Shield className="h-4 w-4 text-gold-600" /> Admin Console
              </Link>
            </Button>
          )}
        </div>
      </div>

      {/* Quick KPI row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'Saved Bookmarks', value: bookmarksQuery.data?.data.length ?? 0 },
          { label: 'Total Contributions', value: contribsQuery.data?.data.length ?? 0 },
          { label: 'Unread Notifications', value: notifQuery.data?.unreadCount ?? 0 },
          { label: 'Recently Viewed', value: recentQuery.data?.data.length ?? 0 },
        ].map((kpi) => (
          <Card key={kpi.label} className="p-5">
            <p className="text-xs text-muted-foreground">{kpi.label}</p>
            <p className="font-display text-3xl font-semibold mt-1">{kpi.value}</p>
          </Card>
        ))}
      </div>

      {/* Tab Navigation */}
      <div className="flex flex-wrap gap-2 border-b border-border pb-3">
        {tabs.map((tab) => (
          <button
            key={tab.id}
            onClick={() => setParams({ tab: tab.id })}
            className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-lg text-sm font-medium transition-colors ${
              activeTab === tab.id
                ? 'bg-navy-900 dark:bg-gold-500 text-ivory-50 dark:text-navy-950'
                : 'text-muted-foreground hover:bg-muted'
            }`}
          >
            {tab.icon} {tab.label}
            {Boolean(tab.count && tab.count > 0) && (
              <span className="text-[10px] px-1.5 py-0.5 rounded-full bg-gold-500/20 text-current">
                {tab.count}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {activeTab === 'bookmarks' && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {(bookmarksQuery.data?.data || []).map((bm) => (
            <Card key={bm.id} className="overflow-hidden flex flex-col">
              <img
                src={resolveMediaUrl(bm.heritageItem.coverImageUrl)}
                alt={bm.heritageItem.title}
                className="h-44 w-full object-cover"
              />
              <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-semibold text-gold-600 dark:text-gold-400">
                    {bm.heritageItem.category?.name}
                  </span>
                  <h3 className="font-display text-lg font-semibold mt-0.5">
                    {bm.heritageItem.title}
                  </h3>
                  <p className="text-xs text-muted-foreground mt-1">
                    {bm.heritageItem.location?.city}, {bm.heritageItem.location?.state}
                  </p>
                </div>
                <div className="flex items-center justify-between pt-3 border-t border-border/50">
                  <Link
                    to={`/heritage/${bm.heritageItem.slug}`}
                    className="text-xs font-semibold text-gold-600 dark:text-gold-400 hover:underline inline-flex items-center gap-1"
                  >
                    Open <ArrowRight className="h-3 w-3" />
                  </Link>
                  <button
                    onClick={() => removeBookmark.mutate(bm.id)}
                    className="text-muted-foreground hover:text-destructive"
                    title="Remove bookmark"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </Card>
          ))}
          {(bookmarksQuery.data?.data || []).length === 0 && (
            <Card className="p-8 col-span-full text-center space-y-3">
              <p className="text-sm text-muted-foreground">You haven’t bookmarked any heritage sites yet.</p>
              <Button asChild variant="outline" size="sm">
                <Link to="/discover">Explore Heritage</Link>
              </Button>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'contributions' && (
        <div className="space-y-4">
          {(contribsQuery.data?.data || []).map((c) => (
            <Card key={c.id} className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant={STATUS_BADGE[c.status] || 'outline'}>
                    {humanizeEnum(c.status)}
                  </Badge>
                  <span className="text-xs text-muted-foreground">{formatDate(c.createdAt)}</span>
                </div>
                <h3 className="font-display text-xl font-semibold">{c.heritageName}</h3>
                <p className="text-xs text-muted-foreground">
                  {c.location}, {c.state} • {humanizeEnum(c.categorySlug)}
                </p>
                {c.reviewNotes && (
                  <p className="text-xs bg-muted/60 rounded-lg p-2.5 mt-2 text-foreground/90">
                    <strong>Editor Note:</strong> {c.reviewNotes}
                  </p>
                )}
              </div>
              {c.status === 'APPROVED' && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/discover">View Live</Link>
                </Button>
              )}
            </Card>
          ))}
          {(contribsQuery.data?.data || []).length === 0 && (
            <Card className="p-8 text-center space-y-3">
              <p className="text-sm text-muted-foreground">No contributions submitted yet.</p>
              <Button asChild variant="gold" size="sm">
                <Link to="/contribute">Submit Your First Record</Link>
              </Button>
            </Card>
          )}
        </div>
      )}

      {activeTab === 'recent' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {(recentQuery.data?.data || []).map((entry) => (
            <Link key={entry.item.id} to={`/heritage/${entry.item.slug}`}>
              <Card className="p-4 flex gap-3 hover:border-gold-400 transition-colors">
                <img
                  src={resolveMediaUrl(entry.item.coverImageUrl)}
                  alt={entry.item.title}
                  className="h-16 w-20 rounded-lg object-cover shrink-0"
                />
                <div className="min-w-0">
                  <h3 className="text-sm font-semibold truncate">{entry.item.title}</h3>
                  <p className="text-xs text-muted-foreground">{entry.item.location?.state}</p>
                  <p className="text-[11px] text-muted-foreground mt-1">
                    Viewed {formatDate(entry.viewedAt)}
                  </p>
                </div>
              </Card>
            </Link>
          ))}
        </div>
      )}

      {activeTab === 'notifications' && (
        <div className="space-y-3">
          <div className="flex justify-end">
            <Button variant="outline" size="sm" onClick={() => markAllRead.mutate()}>
              <CheckCheck className="h-4 w-4" /> Mark All Read
            </Button>
          </div>
          {(notifQuery.data?.data || []).map((n) => (
            <Card
              key={n.id}
              className={`p-4 flex items-start justify-between gap-4 ${
                !n.isRead ? 'border-gold-400/60 bg-gold-50/40 dark:bg-gold-900/10' : ''
              }`}
            >
              <div>
                <div className="flex items-center gap-2">
                  <h4 className="text-sm font-semibold">{n.title}</h4>
                  {!n.isRead && <Badge variant="gold">New</Badge>}
                </div>
                <p className="text-xs text-muted-foreground mt-1 leading-relaxed">{n.message}</p>
                <p className="text-[10px] text-muted-foreground mt-1.5">{formatDate(n.createdAt)}</p>
              </div>
              {n.linkUrl && (
                <Link to={n.linkUrl} className="text-xs font-medium text-gold-600 hover:underline shrink-0">
                  Open →
                </Link>
              )}
            </Card>
          ))}
        </div>
      )}

      {activeTab === 'profile' && (
        <Card className="p-6 max-w-2xl">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              updateProfile.mutate();
            }}
            className="space-y-4"
          >
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>Full Name</Label>
                <Input
                  value={profileForm.fullName}
                  onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>Display Name</Label>
                <Input
                  value={profileForm.displayName}
                  onChange={(e) => setProfileForm({ ...profileForm, displayName: e.target.value })}
                  className="mt-1.5"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label>City / Location</Label>
                <Input
                  value={profileForm.location}
                  onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                  className="mt-1.5"
                />
              </div>
              <div>
                <Label>State</Label>
                <Input
                  value={profileForm.state}
                  onChange={(e) => setProfileForm({ ...profileForm, state: e.target.value })}
                  className="mt-1.5"
                />
              </div>
            </div>
            <div>
              <Label>Preferred Language</Label>
              <SelectField
                value={profileForm.preferredLanguage}
                onChange={(e) =>
                  setProfileForm({ ...profileForm, preferredLanguage: e.target.value as 'en' | 'kn' | 'hi' })
                }
                className="mt-1.5"
              >
                <option value="en">English</option>
                <option value="kn">Kannada (ಕನ್ನಡ)</option>
                <option value="hi">Hindi (हिन्दी)</option>
              </SelectField>
            </div>
            <div>
              <Label>Bio / Cultural Interests</Label>
              <Textarea
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                className="mt-1.5"
              />
            </div>
            <Button type="submit" variant="gold" disabled={updateProfile.isPending}>
              {updateProfile.isPending ? 'Saving…' : 'Save Profile'}
            </Button>
          </form>
        </Card>
      )}
    </div>
  );
}

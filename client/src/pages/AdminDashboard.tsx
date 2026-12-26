import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  LayoutDashboard,
  Landmark,
  ScrollText,
  Inbox,
  Users,
  BarChart3,
  Settings,
  LogOut,
  Plus,
  Trash2,
  CheckCircle2,
  XCircle,
  AlertCircle,
  ArrowLeft,
  Eye,
  BookOpen,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import { apiRequest } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, Input, Textarea, SelectField, Label } from '@/components/ui/Primitives';
import { formatDate, formatNumber, humanizeEnum } from '@/utils/cn';
import type { ArchiveResource, Contribution, CulturalStory, HeritageItem, MetaResponse } from '@/types';

type Section = 'overview' | 'heritage' | 'archive' | 'contributions' | 'users' | 'content' | 'analytics' | 'settings';

const CHART_COLORS = ['#1F3657', '#B88224', '#50745D', '#B85633', '#355C8C', '#794D19', '#9C4327'];

export function AdminDashboard() {
  const { user, logout } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const qc = useQueryClient();

  const [section, setSection] = useState<Section>('overview');
  const [showAddHeritage, setShowAddHeritage] = useState(false);
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});

  const [newHeritage, setNewHeritage] = useState({
    title: '',
    shortDescription: '',
    detailedDescription: '',
    historicalBackground: '',
    culturalSignificance: '',
    historicalPeriod: '14th Century CE',
    heritageType: 'TANGIBLE',
    categoryId: '',
    coverImageUrl: '/images/temple-architecture.jpg',
    city: '',
    state: 'Karnataka',
    latitude: '15.335',
    longitude: '76.46',
    unescoStatus: false,
    isFeatured: false,
  });

  const metaQuery = useQuery({
    queryKey: ['heritage-meta'],
    queryFn: () => apiRequest<{ success: boolean } & MetaResponse>('/heritage/meta'),
  });

  const dashQuery = useQuery({
    queryKey: ['admin-dashboard'],
    queryFn: () =>
      apiRequest<{
        stats: Record<string, number>;
        mostViewed: Array<{ id: string; title: string; slug: string; viewCount: number; status: string }>;
        recentContributions: Contribution[];
      }>('/admin/dashboard'),
  });

  const heritageQuery = useQuery({
    queryKey: ['admin-heritage'],
    queryFn: () => apiRequest<{ data: HeritageItem[] }>('/heritage?includeAll=true&limit=50'),
    enabled: section === 'heritage' || section === 'overview',
  });

  const archiveQuery = useQuery({
    queryKey: ['admin-archive'],
    queryFn: () => apiRequest<{ data: ArchiveResource[] }>('/archive?includeAll=true&limit=50'),
    enabled: section === 'archive',
  });

  const contribsQuery = useQuery({
    queryKey: ['admin-contributions'],
    queryFn: () => apiRequest<{ data: Contribution[] }>('/admin/contributions'),
    enabled: section === 'contributions' || section === 'overview',
  });

  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: () =>
      apiRequest<{
        data: Array<{
          id: string;
          email: string;
          role: string;
          status: string;
          createdAt: string;
          profile: { fullName: string } | null;
          _count: { contributions: number; bookmarks: number };
        }>;
      }>('/admin/users'),
    enabled: section === 'users',
  });

  const storiesQuery = useQuery({
    queryKey: ['admin-stories'],
    queryFn: () => apiRequest<{ data: CulturalStory[] }>('/stories?includeAll=true&limit=50'),
    enabled: section === 'content',
  });

  const analyticsQuery = useQuery({
    queryKey: ['admin-analytics'],
    queryFn: () =>
      apiRequest<{
        popularCategories: Array<{ name: string; count: number; color: string }>;
        itemsByState: Array<{ state: string; count: number }>;
        contributionStats: Array<{ status: string; count: number }>;
        mostVisited: Array<{ title: string; viewCount: number }>;
        monthlyActivity: Array<{ label: string; users: number; views: number; contributions: number }>;
      }>('/admin/analytics'),
    enabled: section === 'analytics' || section === 'overview',
  });

  const settingsQuery = useQuery({
    queryKey: ['admin-settings'],
    queryFn: () =>
      apiRequest<{
        settings: Array<{ id: string; key: string; value: string; description: string | null }>;
        languages: Array<{ code: string; name: string; nativeName: string; isActive: boolean }>;
        system: {
          environment: string;
          dbProvider: string;
          storage: { activeProvider: string; supabaseConfigured: boolean; maxUploadSizeMb: number };
          ai: { activeMode: string; groqConfigured?: boolean; geminiConfigured?: boolean; model: string };
          googleOAuthConfigured: boolean;
          smtpConfigured: boolean;
        };
      }>('/admin/settings'),
    enabled: section === 'settings',
  });

  const createHeritage = useMutation({
    mutationFn: () =>
      apiRequest('/heritage', {
        method: 'POST',
        body: JSON.stringify({
          title: newHeritage.title,
          shortDescription: newHeritage.shortDescription,
          detailedDescription: newHeritage.detailedDescription,
          historicalBackground: newHeritage.historicalBackground,
          culturalSignificance: newHeritage.culturalSignificance,
          historicalPeriod: newHeritage.historicalPeriod,
          heritageType: newHeritage.heritageType,
          categoryId: newHeritage.categoryId || metaQuery.data?.categories[0]?.id,
          coverImageUrl: newHeritage.coverImageUrl,
          unescoStatus: newHeritage.unescoStatus,
          isFeatured: newHeritage.isFeatured,
          location: {
            city: newHeritage.city,
            state: newHeritage.state,
            country: 'India',
            latitude: Number(newHeritage.latitude),
            longitude: Number(newHeritage.longitude),
          },
        }),
      }),
    onSuccess: () => {
      setShowAddHeritage(false);
      qc.invalidateQueries({ queryKey: ['admin-heritage'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast('Heritage item published', undefined, 'success');
    },
    onError: (err) => toast('Create failed', (err as Error).message, 'error'),
  });

  const toggleHeritageStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/heritage/${id}`, {
        method: 'PUT',
        body: JSON.stringify({ status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-heritage'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast('Status updated', undefined, 'success');
    },
  });

  const deleteHeritage = useMutation({
    mutationFn: (id: string) => apiRequest(`/heritage/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-heritage'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      toast('Heritage item deleted', undefined, 'info');
    },
  });

  const reviewContribution = useMutation({
    mutationFn: ({ id, status }: { id: string; status: 'APPROVED' | 'REJECTED' | 'CHANGES_REQUESTED' }) =>
      apiRequest(`/admin/contributions/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ status, reviewNotes: reviewNotes[id] || '' }),
      }),
    onSuccess: (_, vars) => {
      qc.invalidateQueries({ queryKey: ['admin-contributions'] });
      qc.invalidateQueries({ queryKey: ['admin-dashboard'] });
      qc.invalidateQueries({ queryKey: ['admin-heritage'] });
      toast(
        `Contribution ${humanizeEnum(vars.status)}`,
        vars.status === 'APPROVED' ? 'Now published to the public catalog.' : 'Contributor notified.',
        'success'
      );
    },
    onError: (err) => toast('Review failed', (err as Error).message, 'error'),
  });

  const updateUser = useMutation({
    mutationFn: ({ id, role, status }: { id: string; role?: string; status?: string }) =>
      apiRequest(`/admin/users/${id}`, {
        method: 'PATCH',
        body: JSON.stringify({ role, status }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-users'] });
      toast('User updated', undefined, 'success');
    },
    onError: (err) => toast('Update failed', (err as Error).message, 'error'),
  });

  const deleteArchive = useMutation({
    mutationFn: (id: string) => apiRequest(`/archive/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-archive'] });
      toast('Archive resource deleted', undefined, 'info');
    },
  });

  const updateArchiveStatus = useMutation({
    mutationFn: ({ id, status }: { id: string; status: string }) =>
      apiRequest(`/archive/${id}/status`, { method: 'PATCH', body: JSON.stringify({ status }) }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-archive'] });
      toast('Archive status updated', undefined, 'success');
    },
  });

  const deleteStory = useMutation({
    mutationFn: (id: string) => apiRequest(`/stories/${id}`, { method: 'DELETE' }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['admin-stories'] });
      toast('Cultural story removed', undefined, 'info');
    },
  });

  const navItems: Array<{ id: Section; label: string; icon: React.ReactNode }> = [
    { id: 'overview', label: 'Overview', icon: <LayoutDashboard className="h-4 w-4" /> },
    { id: 'heritage', label: 'Heritage Records', icon: <Landmark className="h-4 w-4" /> },
    { id: 'contributions', label: 'Contributions Queue', icon: <Inbox className="h-4 w-4" /> },
    { id: 'archive', label: 'Archive Resources', icon: <ScrollText className="h-4 w-4" /> },
    { id: 'content', label: 'Stories & Festivals', icon: <BookOpen className="h-4 w-4" /> },
    { id: 'users', label: 'User Management', icon: <Users className="h-4 w-4" /> },
    { id: 'analytics', label: 'Analytics', icon: <BarChart3 className="h-4 w-4" /> },
    { id: 'settings', label: 'System Settings', icon: <Settings className="h-4 w-4" /> },
  ];

  const stats = dashQuery.data?.stats;

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-background">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 bg-navy-950 text-ivory-100 border-b lg:border-b-0 lg:border-r border-navy-800 flex flex-col">
        <div className="p-5 border-b border-navy-800 flex items-center justify-between">
          <div>
            <span className="font-display text-lg font-bold text-gold-400">Dharohar Admin</span>
            <p className="text-[11px] text-navy-300">{user?.profile?.fullName}</p>
          </div>
          <Link to="/" className="text-xs text-navy-200 hover:text-gold-300 inline-flex items-center gap-1">
            <ArrowLeft className="h-3.5 w-3.5" /> Site
          </Link>
        </div>

        <nav className="p-3 flex lg:flex-col gap-1 overflow-x-auto flex-1">
          {navItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setSection(item.id)}
              className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-xl text-sm font-medium whitespace-nowrap transition-colors ${
                section === item.id
                  ? 'bg-gold-500 text-navy-950 font-semibold'
                  : 'text-navy-200 hover:bg-navy-900 hover:text-ivory-50'
              }`}
            >
              {item.icon} {item.label}
              {item.id === 'contributions' && Boolean(stats?.pendingContributions) && (
                <span className="ml-auto text-[10px] px-1.5 py-0.5 rounded-full bg-terracotta-500 text-white">
                  {stats?.pendingContributions}
                </span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-3 border-t border-navy-800 hidden lg:block">
          <button
            onClick={async () => {
              await logout();
              navigate('/');
            }}
            className="w-full flex items-center gap-2 px-3.5 py-2 rounded-xl text-sm text-navy-300 hover:text-ivory-50 hover:bg-navy-900 transition-colors"
          >
            <LogOut className="h-4 w-4" /> Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-5 sm:p-8 lg:p-10 overflow-x-hidden space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold capitalize">
              {navItems.find((n) => n.id === section)?.label}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Live database administration panel — all metrics come from real API queries.
            </p>
          </div>
          {section === 'heritage' && (
            <Button variant="gold" onClick={() => setShowAddHeritage((v) => !v)}>
              <Plus className="h-4 w-4" /> Add Heritage Record
            </Button>
          )}
        </div>

        {/* OVERVIEW */}
        {section === 'overview' && (
          <div className="space-y-6">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: 'Total Heritage', value: stats?.totalHeritage ?? 0, sub: `${stats?.publishedHeritage ?? 0} published` },
                { label: 'Archive Resources', value: stats?.totalArchive ?? 0, sub: 'Digital collection' },
                { label: 'Registered Users', value: stats?.totalUsers ?? 0, sub: 'Community accounts' },
                { label: 'Pending Approvals', value: stats?.pendingContributions ?? 0, sub: `${stats?.totalContributions ?? 0} total submissions` },
              ].map((k) => (
                <Card key={k.label} className="p-5">
                  <p className="text-xs text-muted-foreground">{k.label}</p>
                  <p className="font-display text-3xl font-semibold mt-1">{formatNumber(k.value)}</p>
                  <p className="text-[11px] text-gold-600 dark:text-gold-400 mt-1">{k.sub}</p>
                </Card>
              ))}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="p-5">
                <h3 className="font-display text-lg font-semibold mb-4">Most Viewed Heritage Sites</h3>
                <div className="divide-y divide-border/60">
                  {(dashQuery.data?.mostViewed || []).map((item) => (
                    <div key={item.id} className="py-2.5 flex items-center justify-between gap-2 text-sm">
                      <Link to={`/heritage/${item.slug}`} className="font-medium hover:text-gold-600 truncate">
                        {item.title}
                      </Link>
                      <span className="inline-flex items-center gap-1 text-xs text-muted-foreground shrink-0">
                        <Eye className="h-3.5 w-3.5" /> {formatNumber(item.viewCount)}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>

              <Card className="p-5">
                <h3 className="font-display text-lg font-semibold mb-4">Monthly Platform Activity</h3>
                <div className="h-56">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={analyticsQuery.data?.monthlyActivity || []}>
                      <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                      <XAxis dataKey="label" tick={{ fontSize: 11 }} />
                      <YAxis tick={{ fontSize: 11 }} />
                      <Tooltip />
                      <Line type="monotone" dataKey="views" stroke="#B88224" strokeWidth={2.5} name="Page Views" />
                      <Line type="monotone" dataKey="contributions" stroke="#1F3657" strokeWidth={2} name="Submissions" />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </Card>
            </div>
          </div>
        )}

        {/* HERITAGE MANAGEMENT */}
        {section === 'heritage' && (
          <div className="space-y-6">
            {showAddHeritage && (
              <Card className="p-6">
                <h3 className="font-display text-xl font-semibold mb-4">Create Heritage Item</h3>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    createHeritage.mutate();
                  }}
                  className="grid grid-cols-1 md:grid-cols-2 gap-4"
                >
                  <div>
                    <Label>Title *</Label>
                    <Input required value={newHeritage.title} onChange={(e) => setNewHeritage({ ...newHeritage, title: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Category *</Label>
                    <SelectField
                      value={newHeritage.categoryId || metaQuery.data?.categories[0]?.id || ''}
                      onChange={(e) => setNewHeritage({ ...newHeritage, categoryId: e.target.value })}
                      className="mt-1"
                    >
                      {(metaQuery.data?.categories || []).map((c) => (
                        <option key={c.id} value={c.id}>{c.name}</option>
                      ))}
                    </SelectField>
                  </div>
                  <div>
                    <Label>City *</Label>
                    <Input required value={newHeritage.city} onChange={(e) => setNewHeritage({ ...newHeritage, city: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>State *</Label>
                    <Input required value={newHeritage.state} onChange={(e) => setNewHeritage({ ...newHeritage, state: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Latitude *</Label>
                    <Input required type="number" step="any" value={newHeritage.latitude} onChange={(e) => setNewHeritage({ ...newHeritage, latitude: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Longitude *</Label>
                    <Input required type="number" step="any" value={newHeritage.longitude} onChange={(e) => setNewHeritage({ ...newHeritage, longitude: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Historical Period *</Label>
                    <Input required value={newHeritage.historicalPeriod} onChange={(e) => setNewHeritage({ ...newHeritage, historicalPeriod: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Cover Image URL *</Label>
                    <Input required value={newHeritage.coverImageUrl} onChange={(e) => setNewHeritage({ ...newHeritage, coverImageUrl: e.target.value })} className="mt-1" />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Short Description *</Label>
                    <Textarea required minLength={15} value={newHeritage.shortDescription} onChange={(e) => setNewHeritage({ ...newHeritage, shortDescription: e.target.value })} className="mt-1 min-h-[70px]" />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Detailed Description *</Label>
                    <Textarea required minLength={30} value={newHeritage.detailedDescription} onChange={(e) => setNewHeritage({ ...newHeritage, detailedDescription: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Historical Background *</Label>
                    <Textarea required minLength={20} value={newHeritage.historicalBackground} onChange={(e) => setNewHeritage({ ...newHeritage, historicalBackground: e.target.value })} className="mt-1" />
                  </div>
                  <div>
                    <Label>Cultural Significance *</Label>
                    <Textarea required minLength={15} value={newHeritage.culturalSignificance} onChange={(e) => setNewHeritage({ ...newHeritage, culturalSignificance: e.target.value })} className="mt-1" />
                  </div>
                  <div className="md:col-span-2 flex items-center gap-6">
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={newHeritage.unescoStatus} onChange={(e) => setNewHeritage({ ...newHeritage, unescoStatus: e.target.checked })} />
                      UNESCO Site
                    </label>
                    <label className="inline-flex items-center gap-2 text-sm">
                      <input type="checkbox" checked={newHeritage.isFeatured} onChange={(e) => setNewHeritage({ ...newHeritage, isFeatured: e.target.checked })} />
                      Featured on Homepage
                    </label>
                  </div>
                  <div className="md:col-span-2 flex justify-end gap-2">
                    <Button type="button" variant="outline" onClick={() => setShowAddHeritage(false)}>Cancel</Button>
                    <Button type="submit" variant="gold" disabled={createHeritage.isPending}>
                      {createHeritage.isPending ? 'Publishing…' : 'Publish Heritage'}
                    </Button>
                  </div>
                </form>
              </Card>
            )}

            <Card className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                  <tr>
                    <th className="text-left p-4">Title</th>
                    <th className="text-left p-4">Category</th>
                    <th className="text-left p-4">State</th>
                    <th className="text-left p-4">Status</th>
                    <th className="text-right p-4">Views</th>
                    <th className="text-right p-4">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border/60">
                  {(heritageQuery.data?.data || []).map((item) => (
                    <tr key={item.id} className="hover:bg-muted/30">
                      <td className="p-4 font-medium">{item.title}</td>
                      <td className="p-4 text-xs text-muted-foreground">{item.category?.name}</td>
                      <td className="p-4 text-xs">{item.location?.state}</td>
                      <td className="p-4">
                        <Badge variant={item.status === 'PUBLISHED' ? 'sage' : 'outline'}>
                          {item.status}
                        </Badge>
                      </td>
                      <td className="p-4 text-right text-xs">{formatNumber(item.viewCount)}</td>
                      <td className="p-4 text-right space-x-1 whitespace-nowrap">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() =>
                            toggleHeritageStatus.mutate({
                              id: item.id,
                              status: item.status === 'PUBLISHED' ? 'DRAFT' : 'PUBLISHED',
                            })
                          }
                        >
                          {item.status === 'PUBLISHED' ? 'Unpublish' : 'Publish'}
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => deleteHeritage.mutate(item.id)}>
                          <Trash2 className="h-4 w-4 text-destructive" />
                        </Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </Card>
          </div>
        )}

        {/* CONTRIBUTION QUEUE */}
        {section === 'contributions' && (
          <div className="space-y-4">
            {(contribsQuery.data?.data || []).map((c) => (
              <Card key={c.id} className="p-5 space-y-3">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <Badge variant={c.status === 'APPROVED' ? 'sage' : c.status === 'PENDING' ? 'gold' : 'destructive'}>
                        {humanizeEnum(c.status)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        Submitted {formatDate(c.createdAt)} by {c.contributorName}
                      </span>
                    </div>
                    <h3 className="font-display text-xl font-semibold">{c.heritageName}</h3>
                    <p className="text-xs text-muted-foreground">
                      {c.location}, {c.state} • {humanizeEnum(c.categorySlug)} • {c.historicalPeriod || 'Period unspecified'}
                    </p>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">{c.description}</p>
                <div className="text-xs bg-muted/50 rounded-lg p-3 space-y-1">
                  <p><strong>Background:</strong> {c.historicalBackground}</p>
                  <p><strong>Significance:</strong> {c.culturalSignificance}</p>
                  {c.referencesText && <p><strong>References:</strong> {c.referencesText}</p>}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <Input
                    value={reviewNotes[c.id] ?? c.reviewNotes ?? ''}
                    onChange={(e) => setReviewNotes({ ...reviewNotes, [c.id]: e.target.value })}
                    placeholder="Optional editorial review note for contributor…"
                    className="flex-1"
                  />
                  <div className="flex flex-wrap gap-2">
                    <Button
                      variant="gold"
                      size="sm"
                      disabled={reviewContribution.isPending}
                      onClick={() => reviewContribution.mutate({ id: c.id, status: 'APPROVED' })}
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" /> Approve & Publish
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      disabled={reviewContribution.isPending}
                      onClick={() => reviewContribution.mutate({ id: c.id, status: 'CHANGES_REQUESTED' })}
                    >
                      <AlertCircle className="h-3.5 w-3.5" /> Request Edits
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      disabled={reviewContribution.isPending}
                      onClick={() => reviewContribution.mutate({ id: c.id, status: 'REJECTED' })}
                    >
                      <XCircle className="h-3.5 w-3.5" /> Reject
                    </Button>
                  </div>
                </div>
              </Card>
            ))}
          </div>
        )}

        {/* ARCHIVE MANAGEMENT */}
        {section === 'archive' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left p-4">Resource</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">Contributor</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {(archiveQuery.data?.data || []).map((a) => (
                  <tr key={a.id}>
                    <td className="p-4 font-medium">{a.title}</td>
                    <td className="p-4 text-xs">{humanizeEnum(a.resourceType)}</td>
                    <td className="p-4 text-xs text-muted-foreground">{a.contributorName}</td>
                    <td className="p-4"><Badge variant={a.status === 'PUBLISHED' ? 'sage' : 'gold'}>{a.status}</Badge></td>
                    <td className="p-4 text-right space-x-1 whitespace-nowrap">
                      {a.status !== 'PUBLISHED' && (
                        <Button size="sm" variant="outline" onClick={() => updateArchiveStatus.mutate({ id: a.id, status: 'PUBLISHED' })}>
                          Publish
                        </Button>
                      )}
                      <Button size="sm" variant="ghost" onClick={() => deleteArchive.mutate(a.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {/* CONTENT MANAGEMENT */}
        {section === 'content' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left p-4">Story / Festival</th>
                  <th className="text-left p-4">Type</th>
                  <th className="text-left p-4">State</th>
                  <th className="text-right p-4">Views</th>
                  <th className="text-right p-4">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {(storiesQuery.data?.data || []).map((s) => (
                  <tr key={s.id}>
                    <td className="p-4 font-medium">{s.title}</td>
                    <td className="p-4 text-xs">{humanizeEnum(s.storyType)}</td>
                    <td className="p-4 text-xs">{s.state}</td>
                    <td className="p-4 text-right text-xs">{formatNumber(s.viewCount)}</td>
                    <td className="p-4 text-right">
                      <Button size="sm" variant="ghost" onClick={() => deleteStory.mutate(s.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {/* USER MANAGEMENT */}
        {section === 'users' && (
          <Card className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs uppercase text-muted-foreground">
                <tr>
                  <th className="text-left p-4">User</th>
                  <th className="text-left p-4">Email</th>
                  <th className="text-left p-4">Role</th>
                  <th className="text-left p-4">Status</th>
                  <th className="text-right p-4">Activity</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border/60">
                {(usersQuery.data?.data || []).map((u) => (
                  <tr key={u.id}>
                    <td className="p-4 font-medium">{u.profile?.fullName || '—'}</td>
                    <td className="p-4 text-xs text-muted-foreground">{u.email}</td>
                    <td className="p-4">
                      <SelectField
                        value={u.role}
                        onChange={(e) => updateUser.mutate({ id: u.id, role: e.target.value })}
                        className="h-8 text-xs w-36"
                      >
                        <option value="USER">USER</option>
                        <option value="CONTRIBUTOR">CONTRIBUTOR</option>
                        <option value="ADMIN">ADMIN</option>
                      </SelectField>
                    </td>
                    <td className="p-4">
                      <Button
                        size="sm"
                        variant={u.status === 'ACTIVE' ? 'outline' : 'destructive'}
                        onClick={() =>
                          updateUser.mutate({
                            id: u.id,
                            status: u.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE',
                          })
                        }
                      >
                        {u.status}
                      </Button>
                    </td>
                    <td className="p-4 text-right text-xs text-muted-foreground">
                      {u._count.contributions} contrib • {u._count.bookmarks} saved
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </Card>
        )}

        {/* ANALYTICS */}
        {section === 'analytics' && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-5">
              <h3 className="font-display text-lg font-semibold mb-4">Records by Category</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsQuery.data?.popularCategories || []}>
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis dataKey="name" tick={{ fontSize: 10 }} interval={0} angle={-18} textAnchor="end" height={60} />
                    <YAxis tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="count" fill="#B88224" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5">
              <h3 className="font-display text-lg font-semibold mb-4">Heritage Distribution by State</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={analyticsQuery.data?.itemsByState || []}
                      dataKey="count"
                      nameKey="state"
                      outerRadius={95}
                      label
                    >
                      {(analyticsQuery.data?.itemsByState || []).map((_, idx) => (
                        <Cell key={idx} fill={CHART_COLORS[idx % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </Card>

            <Card className="p-5 lg:col-span-2">
              <h3 className="font-display text-lg font-semibold mb-4">Most Visited Heritage Pages</h3>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsQuery.data?.mostVisited || []} layout="vertical">
                    <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
                    <XAxis type="number" tick={{ fontSize: 11 }} />
                    <YAxis type="category" dataKey="title" width={190} tick={{ fontSize: 11 }} />
                    <Tooltip />
                    <Bar dataKey="viewCount" fill="#1F3657" radius={[0, 6, 6, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </Card>
          </div>
        )}

        {/* SYSTEM SETTINGS */}
        {section === 'settings' && settingsQuery.data && (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card className="p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold">Service Configuration Status</h3>
              <dl className="space-y-3 text-sm">
                <div className="flex justify-between items-center border-b border-border/50 pb-2">
                  <dt className="text-muted-foreground">Database Provider</dt>
                  <dd><Badge variant="navy">{settingsQuery.data.system.dbProvider.toUpperCase()}</Badge></dd>
                </div>
                <div className="flex justify-between items-center border-b border-border/50 pb-2">
                  <dt className="text-muted-foreground">Media Storage</dt>
                  <dd><Badge variant="sage">{settingsQuery.data.system.storage.activeProvider.toUpperCase()}</Badge></dd>
                </div>
                <div className="flex justify-between items-center border-b border-border/50 pb-2">
                  <dt className="text-muted-foreground">AI Heritage Guide</dt>
                  <dd>
                    <Badge variant={settingsQuery.data.system.ai.groqConfigured || settingsQuery.data.system.ai.geminiConfigured ? 'sage' : 'gold'}>
                      {settingsQuery.data.system.ai.activeMode}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between items-center border-b border-border/50 pb-2">
                  <dt className="text-muted-foreground">Google OAuth</dt>
                  <dd>
                    <Badge variant={settingsQuery.data.system.googleOAuthConfigured ? 'sage' : 'outline'}>
                      {settingsQuery.data.system.googleOAuthConfigured ? 'Configured' : 'Not Configured'}
                    </Badge>
                  </dd>
                </div>
                <div className="flex justify-between items-center">
                  <dt className="text-muted-foreground">SMTP Email</dt>
                  <dd>
                    <Badge variant={settingsQuery.data.system.smtpConfigured ? 'sage' : 'outline'}>
                      {settingsQuery.data.system.smtpConfigured ? 'Configured' : 'Dev Token Mode'}
                    </Badge>
                  </dd>
                </div>
              </dl>
            </Card>

            <Card className="p-6 space-y-4">
              <h3 className="font-display text-xl font-semibold">Active Languages</h3>
              <div className="space-y-2.5">
                {settingsQuery.data.languages.map((lang) => (
                  <div key={lang.code} className="flex items-center justify-between p-3 rounded-xl bg-muted/40 border border-border/60">
                    <div>
                      <p className="font-medium text-sm">{lang.name} — {lang.nativeName}</p>
                      <p className="text-xs text-muted-foreground">Locale code: {lang.code}</p>
                    </div>
                    <Badge variant={lang.isActive ? 'sage' : 'outline'}>
                      {lang.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </div>
                ))}
              </div>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import {
  Search,
  Download,
  Upload,
  X,
  FileText,
  Music,
  Video,
  Image as ImageIcon,
  ScrollText,
  Scale,
  Eye,
} from 'lucide-react';
import { apiRequest, uploadFile } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { Card, Input, Textarea, SelectField, Label, Skeleton } from '@/components/ui/Primitives';
import { Pagination, EmptyState } from '@/components/common/Feedback';
import { resolveMediaUrl, humanizeEnum, formatFileSize } from '@/utils/cn';
import type { ArchiveResource, PaginationMeta } from '@/types';

const RESOURCE_TYPES = [
  'PHOTOGRAPH',
  'DOCUMENT',
  'MANUSCRIPT',
  'AUDIO',
  'FOLK_SONG',
  'ORAL_HISTORY',
  'VIDEO',
  'ARTWORK',
  'MAP',
  'RESEARCH_PAPER',
];

function ResourceIcon({ type }: { type: string }) {
  if (type === 'AUDIO' || type === 'FOLK_SONG' || type === 'ORAL_HISTORY') return <Music className="h-4 w-4" />;
  if (type === 'VIDEO') return <Video className="h-4 w-4" />;
  if (type === 'MANUSCRIPT' || type === 'DOCUMENT' || type === 'RESEARCH_PAPER') return <ScrollText className="h-4 w-4" />;
  return <ImageIcon className="h-4 w-4" />;
}

export function ArchivePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const qc = useQueryClient();

  const [q, setQ] = useState('');
  const [type, setType] = useState('all');
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState<ArchiveResource | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);

  const [form, setForm] = useState({
    title: '',
    description: '',
    resourceType: 'PHOTOGRAPH',
    historicalDate: '',
    state: '',
    contributorName: user?.profile?.fullName || '',
    license: 'CC BY-NC-SA 4.0',
    tagsCsv: '',
    fileUrl: '',
    mimeType: '',
    fileSizeBytes: 0,
  });
  const [uploadingFile, setUploadingFile] = useState(false);

  const query = useQuery({
    queryKey: ['archive-list', q, type, page],
    queryFn: () => {
      const qs = new URLSearchParams({ page: String(page), limit: '9' });
      if (q.trim()) qs.set('q', q.trim());
      if (type !== 'all') qs.set('type', type);
      return apiRequest<{ success: boolean; data: ArchiveResource[]; pagination: PaginationMeta }>(
        `/archive?${qs.toString()}`
      );
    },
  });

  const createMutation = useMutation({
    mutationFn: () =>
      apiRequest('/archive', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          contributorName: form.contributorName || user?.profile?.fullName || 'Community Archivist',
          fileSizeBytes: form.fileSizeBytes || null,
        }),
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['archive-list'] });
      setUploadOpen(false);
      setForm({
        title: '',
        description: '',
        resourceType: 'PHOTOGRAPH',
        historicalDate: '',
        state: '',
        contributorName: user?.profile?.fullName || '',
        license: 'CC BY-NC-SA 4.0',
        tagsCsv: '',
        fileUrl: '',
        mimeType: '',
        fileSizeBytes: 0,
      });
      toast(
        user?.role === 'ADMIN' ? 'Resource published' : 'Submitted for review',
        'Archive record has been saved to the database.',
        'success'
      );
    },
    onError: (err) => toast('Submission failed', (err as Error).message, 'error'),
  });

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploadingFile(true);
    try {
      const res = await uploadFile(file, 'archive');
      setForm((prev) => ({
        ...prev,
        fileUrl: res.data.url,
        mimeType: res.data.mimeType,
        fileSizeBytes: res.data.sizeBytes,
      }));
      toast('File uploaded', `${file.name} (${res.data.provider})`, 'success');
    } catch (err) {
      toast('Upload error', (err as Error).message, 'error');
    } finally {
      setUploadingFile(false);
    }
  };

  const handleDownload = async (res: ArchiveResource) => {
    try {
      const data = await apiRequest<{ downloadUrl: string }>(`/archive/${res.id}/download`, {
        method: 'POST',
      });
      const link = document.createElement('a');
      link.href = resolveMediaUrl(data.downloadUrl);
      link.download = res.slug;
      link.target = '_blank';
      link.click();
      qc.invalidateQueries({ queryKey: ['archive-list'] });
    } catch (err) {
      toast('Download unavailable', (err as Error).message, 'error');
    }
  };

  return (
    <div className="container py-10 lg:py-14 space-y-8">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div className="max-w-2xl">
          <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400">
            Centralized Repository
          </span>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
            Digital Heritage Archive
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground mt-2 leading-relaxed">
            Browse historical photographs, palm-leaf manuscripts, cartographic plates, research papers, oral histories, and folk music recordings.
          </p>
        </div>

        {user ? (
          <Button variant="gold" onClick={() => setUploadOpen(true)}>
            <Upload className="h-4 w-4" /> Upload Resource
          </Button>
        ) : (
          <Button asChild variant="outline">
            <Link to="/login?redirect=/archive">Sign in to Upload</Link>
          </Button>
        )}
      </div>

      {/* Filters */}
      <div className="rounded-2xl border border-border bg-card p-4 shadow-editorial flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input
            value={q}
            onChange={(e) => {
              setQ(e.target.value);
              setPage(1);
            }}
            placeholder="Search archive titles, tags, dates, contributors…"
            className="pl-10"
          />
        </div>
        <SelectField
          value={type}
          onChange={(e) => {
            setType(e.target.value);
            setPage(1);
          }}
          className="sm:w-56"
        >
          <option value="all">All Resource Types</option>
          {RESOURCE_TYPES.map((rt) => (
            <option key={rt} value={rt}>
              {humanizeEnum(rt)}
            </option>
          ))}
        </SelectField>
      </div>

      {/* Grid */}
      {query.isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <Skeleton key={i} className="h-80 rounded-2xl" />
          ))}
        </div>
      ) : (query.data?.data || []).length === 0 ? (
        <EmptyState
          title="No archival materials found"
          description="Try broadening your keyword or selecting another resource type."
        />
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(query.data?.data || []).map((item) => (
              <Card
                key={item.id}
                className="overflow-hidden flex flex-col hover:shadow-editorial-lg hover:border-gold-400/50 transition-all"
              >
                <button
                  onClick={() => setSelected(item)}
                  className="relative aspect-[16/10] bg-muted overflow-hidden text-left group"
                >
                  <img
                    src={resolveMediaUrl(item.thumbnailUrl || item.fileUrl)}
                    alt={item.title}
                    loading="lazy"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = '/images/ancient-manuscript.jpg';
                    }}
                  />
                  <Badge
                    variant="gold"
                    className="absolute top-3 left-3 bg-navy-950/85 text-gold-200 border-gold-400/40"
                  >
                    <ResourceIcon type={item.resourceType} />
                    {humanizeEnum(item.resourceType)}
                  </Badge>
                </button>
                <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="text-[11px] text-muted-foreground flex items-center justify-between gap-2 mb-1">
                      <span>{item.historicalDate || 'Archival record'}</span>
                      <span>{item.state || item.country}</span>
                    </div>
                    <h3 className="font-display text-lg font-semibold leading-snug line-clamp-2">
                      {item.title}
                    </h3>
                    <p className="text-xs text-muted-foreground mt-2 line-clamp-2 leading-relaxed">
                      {item.description}
                    </p>
                  </div>
                  <div className="pt-3 border-t border-border/60 flex items-center justify-between gap-2 text-xs">
                    <span className="inline-flex items-center gap-1 text-muted-foreground truncate">
                      <Scale className="h-3 w-3 shrink-0" /> {item.license}
                    </span>
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Button variant="ghost" size="sm" onClick={() => setSelected(item)}>
                        <Eye className="h-3.5 w-3.5" /> Preview
                      </Button>
                      {item.downloadAllowed && (
                        <Button variant="outline" size="sm" onClick={() => handleDownload(item)}>
                          <Download className="h-3.5 w-3.5" />
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              </Card>
            ))}
          </div>
          <Pagination meta={query.data?.pagination} onPageChange={setPage} />
        </>
      )}

      {/* Preview Modal */}
      {selected && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setSelected(null)}
        >
          <div
            className="w-full max-w-3xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-editorial-lg"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Badge variant="gold">{humanizeEnum(selected.resourceType)}</Badge>
                {selected.isDemoData && <Badge variant="outline">Demo Preview</Badge>}
              </div>
              <button onClick={() => setSelected(null)} aria-label="Close preview">
                <X className="h-5 w-5 text-muted-foreground hover:text-foreground" />
              </button>
            </div>

            <div className="p-5 sm:p-6 space-y-5">
              <div className="rounded-xl overflow-hidden bg-navy-950 flex items-center justify-center max-h-[380px]">
                {selected.mimeType?.startsWith('video/') ? (
                  <video src={resolveMediaUrl(selected.fileUrl)} controls className="w-full max-h-[380px]" />
                ) : selected.mimeType?.startsWith('audio/') ? (
                  <div className="p-10 w-full text-center space-y-4">
                    <Music className="h-12 w-12 text-gold-400 mx-auto" />
                    <audio src={resolveMediaUrl(selected.fileUrl)} controls className="w-full" />
                  </div>
                ) : selected.mimeType === 'application/pdf' ? (
                  <iframe
                    src={resolveMediaUrl(selected.fileUrl)}
                    title={selected.title}
                    className="w-full h-[360px] bg-white"
                  />
                ) : (
                  <img
                    src={resolveMediaUrl(selected.fileUrl)}
                    alt={selected.title}
                    className="w-full max-h-[380px] object-contain"
                  />
                )}
              </div>

              <div>
                <h2 className="font-display text-2xl font-semibold">{selected.title}</h2>
                <p className="text-sm text-muted-foreground mt-2 leading-relaxed">
                  {selected.description}
                </p>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs bg-muted/50 rounded-xl p-4">
                <div>
                  <span className="text-muted-foreground block">Date</span>
                  <span className="font-medium">{selected.historicalDate || '—'}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">Contributor</span>
                  <span className="font-medium">{selected.contributorName}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">License</span>
                  <span className="font-medium">{selected.license}</span>
                </div>
                <div>
                  <span className="text-muted-foreground block">File Size</span>
                  <span className="font-medium">{formatFileSize(selected.fileSizeBytes)}</span>
                </div>
              </div>

              <div className="flex items-center justify-between pt-2">
                {selected.heritageItem ? (
                  <Link
                    to={`/heritage/${selected.heritageItem.slug}`}
                    className="text-sm font-medium text-gold-600 dark:text-gold-400 hover:underline inline-flex items-center gap-1"
                  >
                    <FileText className="h-4 w-4" /> Related: {selected.heritageItem.title}
                  </Link>
                ) : (
                  <span />
                )}
                {selected.downloadAllowed && (
                  <Button variant="gold" onClick={() => handleDownload(selected)}>
                    <Download className="h-4 w-4" /> Download Resource
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Upload Modal */}
      {uploadOpen && (
        <div
          className="fixed inset-0 z-50 bg-navy-950/75 backdrop-blur-sm flex items-center justify-center p-4"
          onClick={() => setUploadOpen(false)}
        >
          <form
            onSubmit={(e) => {
              e.preventDefault();
              createMutation.mutate();
            }}
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-xl max-h-[90vh] overflow-y-auto rounded-2xl border border-border bg-card shadow-editorial-lg p-6 space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-display text-2xl font-semibold">Upload Archival Resource</h2>
              <button type="button" onClick={() => setUploadOpen(false)}>
                <X className="h-5 w-5" />
              </button>
            </div>
            <div>
              <Label>Title *</Label>
              <Input
                required
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Resource Type *</Label>
                <SelectField
                  value={form.resourceType}
                  onChange={(e) => setForm({ ...form, resourceType: e.target.value })}
                  className="mt-1"
                >
                  {RESOURCE_TYPES.map((rt) => (
                    <option key={rt} value={rt}>
                      {humanizeEnum(rt)}
                    </option>
                  ))}
                </SelectField>
              </div>
              <div>
                <Label>State / Region</Label>
                <Input
                  value={form.state}
                  onChange={(e) => setForm({ ...form, state: e.target.value })}
                  placeholder="Karnataka"
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Description *</Label>
              <Textarea
                required
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                className="mt-1"
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <Label>Historical Date</Label>
                <Input
                  value={form.historicalDate}
                  onChange={(e) => setForm({ ...form, historicalDate: e.target.value })}
                  placeholder="c. 16th Century CE"
                  className="mt-1"
                />
              </div>
              <div>
                <Label>License</Label>
                <Input
                  value={form.license}
                  onChange={(e) => setForm({ ...form, license: e.target.value })}
                  className="mt-1"
                />
              </div>
            </div>
            <div>
              <Label>Upload Media File (Image, PDF, Audio, Video)</Label>
              <Input
                type="file"
                accept="image/*,application/pdf,audio/*,video/*"
                onChange={handleFileChange}
                className="mt-1"
              />
              {uploadingFile && <p className="text-xs text-muted-foreground mt-1">Uploading…</p>}
              {form.fileUrl && (
                <p className="text-xs text-sage-600 mt-1 break-all">Attached: {form.fileUrl}</p>
              )}
            </div>
            <div>
              <Label>Or External Media URL *</Label>
              <Input
                required
                value={form.fileUrl}
                onChange={(e) => setForm({ ...form, fileUrl: e.target.value })}
                placeholder="/uploads/... or https://..."
                className="mt-1"
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button type="button" variant="outline" onClick={() => setUploadOpen(false)}>
                Cancel
              </Button>
              <Button type="submit" variant="gold" disabled={createMutation.isPending || uploadingFile}>
                {createMutation.isPending ? 'Saving…' : 'Save Archive Resource'}
              </Button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}

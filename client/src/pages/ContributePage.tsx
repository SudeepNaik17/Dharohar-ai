import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Upload, ShieldCheck, CheckCircle2, Clock, ArrowRight } from 'lucide-react';
import { apiRequest, uploadFile } from '@/services/api';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { Button } from '@/components/ui/Button';
import { Card, Input, Textarea, SelectField, Label } from '@/components/ui/Primitives';
import type { MetaResponse } from '@/types';

export function ContributePage() {
  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const metaQuery = useQuery({
    queryKey: ['heritage-meta'],
    queryFn: () => apiRequest<{ success: boolean } & MetaResponse>('/heritage/meta'),
  });

  const [form, setForm] = useState({
    heritageName: '',
    categorySlug: 'historical-monuments',
    location: '',
    state: 'Karnataka',
    historicalPeriod: '',
    latitude: '',
    longitude: '',
    description: '',
    historicalBackground: '',
    culturalSignificance: '',
    referencesText: '',
    contributorName: user?.profile?.fullName || '',
    audioUrl: '',
    videoUrl: '',
  });
  const [mediaUrls, setMediaUrls] = useState<string[]>([]);
  const [uploading, setUploading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const submitMutation = useMutation({
    mutationFn: () =>
      apiRequest('/contributions', {
        method: 'POST',
        body: JSON.stringify({
          ...form,
          contributorName: form.contributorName || user?.profile?.fullName || 'Community Member',
          latitude: form.latitude ? Number(form.latitude) : null,
          longitude: form.longitude ? Number(form.longitude) : null,
          mediaUrls,
        }),
      }),
    onSuccess: () => {
      setSubmitted(true);
      toast(
        'Contribution submitted',
        'Your entry has been saved with Pending status for editorial review.',
        'success'
      );
    },
    onError: (err) => toast('Submission error', (err as Error).message, 'error'),
  });

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const res = await uploadFile(file, 'contributions');
      setMediaUrls((prev) => [...prev, res.data.url]);
      toast('Media uploaded', `${file.name} attached to submission.`, 'success');
    } catch (err) {
      toast('Upload failed', (err as Error).message, 'error');
    } finally {
      setUploading(false);
    }
  };

  if (!user) {
    return (
      <div className="container py-16 max-w-2xl text-center space-y-5">
        <div className="h-14 w-14 rounded-2xl bg-gold-500/15 text-gold-600 dark:text-gold-400 flex items-center justify-center mx-auto">
          <ShieldCheck className="h-7 w-7" />
        </div>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold">
          Share Your Cultural Heritage Knowledge
        </h1>
        <p className="text-muted-foreground leading-relaxed">
          To safeguard historical accuracy and attribute every contributor properly, please sign in or create a free account before submitting a heritage record. All entries undergo editorial review before publication.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button asChild variant="gold" size="lg">
            <Link to="/login?redirect=/contribute">Sign In to Contribute</Link>
          </Button>
          <Button asChild variant="outline" size="lg">
            <Link to="/register">Create Account</Link>
          </Button>
        </div>
      </div>
    );
  }

  if (submitted) {
    return (
      <div className="container py-16 max-w-xl text-center space-y-5">
        <div className="h-16 w-16 rounded-full bg-sage-500/15 text-sage-600 flex items-center justify-center mx-auto">
          <CheckCircle2 className="h-8 w-8" />
        </div>
        <h1 className="font-display text-3xl font-semibold">Submission Received</h1>
        <p className="text-muted-foreground text-sm leading-relaxed">
          Thank you for documenting cultural heritage! Your entry has been saved with{' '}
          <strong className="text-foreground">Pending</strong> status. Our curatorial team will review your references and notify you when approved.
        </p>
        <div className="flex justify-center gap-3 pt-2">
          <Button variant="gold" onClick={() => navigate('/dashboard?tab=contributions')}>
            Track Status <ArrowRight className="h-4 w-4" />
          </Button>
          <Button variant="outline" onClick={() => setSubmitted(false)}>
            Submit Another
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container py-10 lg:py-14 max-w-4xl space-y-8">
      <div>
        <span className="text-xs font-semibold uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400">
          Community Submission
        </span>
        <h1 className="font-display text-3xl sm:text-4xl font-semibold mt-1">
          Contribute Heritage Information
        </h1>
        <p className="text-sm text-muted-foreground mt-2 max-w-2xl">
          Document local monuments, temples, oral histories, folk arts, or manuscripts. Submissions enter the editorial review queue and become publicly visible only after approval.
        </p>
      </div>

      {/* Workflow banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
        {[
          { step: '1. Submit Record', desc: 'Share verified details & citations' },
          { step: '2. Pending Review', desc: 'Editors verify sources & accuracy' },
          { step: '3. Public Preservation', desc: 'Published with your attribution' },
        ].map((item) => (
          <div key={item.step} className="rounded-xl border border-border bg-card p-3.5 flex items-start gap-2.5">
            <Clock className="h-4 w-4 text-gold-500 shrink-0 mt-0.5" />
            <div>
              <p className="font-semibold text-foreground">{item.step}</p>
              <p className="text-muted-foreground mt-0.5">{item.desc}</p>
            </div>
          </div>
        ))}
      </div>

      <Card className="p-6 sm:p-8">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            submitMutation.mutate();
          }}
          className="space-y-5"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Heritage Name *</Label>
              <Input
                required
                minLength={3}
                value={form.heritageName}
                onChange={(e) => setForm({ ...form, heritageName: e.target.value })}
                placeholder="e.g., Chennakeshava Temple, Belur"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Category *</Label>
              <SelectField
                value={form.categorySlug}
                onChange={(e) => setForm({ ...form, categorySlug: e.target.value })}
                className="mt-1.5"
              >
                {(metaQuery.data?.categories || []).map((c) => (
                  <option key={c.id} value={c.slug}>
                    {c.name}
                  </option>
                ))}
              </SelectField>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>City / Town / Village *</Label>
              <Input
                required
                value={form.location}
                onChange={(e) => setForm({ ...form, location: e.target.value })}
                placeholder="Belur"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>State / Region *</Label>
              <Input
                required
                value={form.state}
                onChange={(e) => setForm({ ...form, state: e.target.value })}
                placeholder="Karnataka"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Historical Period</Label>
              <Input
                value={form.historicalPeriod}
                onChange={(e) => setForm({ ...form, historicalPeriod: e.target.value })}
                placeholder="12th Century CE"
                className="mt-1.5"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <Label>Contributor Name *</Label>
              <Input
                required
                value={form.contributorName}
                onChange={(e) => setForm({ ...form, contributorName: e.target.value })}
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Latitude (optional)</Label>
              <Input
                type="number"
                step="any"
                value={form.latitude}
                onChange={(e) => setForm({ ...form, latitude: e.target.value })}
                placeholder="13.1623"
                className="mt-1.5"
              />
            </div>
            <div>
              <Label>Longitude (optional)</Label>
              <Input
                type="number"
                step="any"
                value={form.longitude}
                onChange={(e) => setForm({ ...form, longitude: e.target.value })}
                placeholder="75.8648"
                className="mt-1.5"
              />
            </div>
          </div>

          <div>
            <Label>Overview Description *</Label>
            <Textarea
              required
              minLength={20}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              placeholder="Summarize what makes this heritage site, art form, or tradition notable…"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label>Historical Background *</Label>
            <Textarea
              required
              minLength={20}
              value={form.historicalBackground}
              onChange={(e) => setForm({ ...form, historicalBackground: e.target.value })}
              placeholder="Dynasties, dates, builders, or community lineage…"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label>Cultural Significance *</Label>
            <Textarea
              required
              minLength={15}
              value={form.culturalSignificance}
              onChange={(e) => setForm({ ...form, culturalSignificance: e.target.value })}
              placeholder="Why is this important to local communities and cultural heritage?"
              className="mt-1.5"
            />
          </div>

          <div>
            <Label>Historical References & Sources</Label>
            <Textarea
              value={form.referencesText}
              onChange={(e) => setForm({ ...form, referencesText: e.target.value })}
              placeholder="Books, ASI reports, oral interviews, archival links…"
              className="mt-1.5 min-h-[80px]"
            />
          </div>

          <div className="rounded-xl border border-dashed border-border p-4 bg-muted/30 space-y-2">
            <Label className="inline-flex items-center gap-1.5">
              <Upload className="h-4 w-4 text-gold-500" /> Upload Photographs or Documents
            </Label>
            <Input
              type="file"
              accept="image/*,application/pdf,audio/*,video/*"
              onChange={handleUpload}
            />
            {uploading && <p className="text-xs text-muted-foreground">Uploading file…</p>}
            {mediaUrls.length > 0 && (
              <div className="flex flex-wrap gap-2 pt-2">
                {mediaUrls.map((url, idx) => (
                  <span key={idx} className="text-xs px-2.5 py-1 rounded-full bg-sage-500/15 text-sage-700 dark:text-sage-300">
                    Attachment {idx + 1} ✓
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="flex justify-end pt-2">
            <Button type="submit" variant="gold" size="lg" disabled={submitMutation.isPending || uploading}>
              {submitMutation.isPending ? 'Submitting…' : 'Submit for Editorial Review'}
            </Button>
          </div>
        </form>
      </Card>
    </div>
  );
}

import React, { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { Landmark, Lock, Mail, User, KeyRound, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/context/ToastContext';
import { apiRequest } from '@/services/api';
import { Button } from '@/components/ui/Button';
import { Card, Input, Label } from '@/components/ui/Primitives';

export function LoginPage() {
  const { login } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const redirect = params.get('redirect') || '/dashboard';

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const user = await login(email, password);
      toast('Welcome back', `Signed in as ${user.profile?.fullName || user.email}`, 'success');
      if (user.role === 'ADMIN' && redirect === '/dashboard') {
        navigate('/admin');
      } else {
        navigate(redirect);
      }
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-muted/30">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-navy-900 dark:bg-gold-500 flex items-center justify-center mx-auto shadow-sm">
            <Landmark className="h-6 w-6 text-gold-400 dark:text-navy-950" />
          </div>
          <h1 className="font-display text-3xl font-semibold">Sign In to Dharohar</h1>
          <p className="text-sm text-muted-foreground">
            Access bookmarks, heritage contributions, and personal dashboard
          </p>
        </div>

        <Card className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs p-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Email Address</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between">
                <Label>Password</Label>
                <Link to="/forgot-password" className="text-xs text-gold-600 dark:text-gold-400 hover:underline">
                  Forgot password?
                </Link>
              </div>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" variant="gold" className="w-full h-11" disabled={loading}>
              {loading ? 'Signing in…' : 'Sign In'}
            </Button>
          </form>

          <div className="rounded-xl bg-muted/60 p-3.5 text-[11px] space-y-1.5 text-muted-foreground">
            <p className="font-semibold text-foreground">Demo Seed Accounts (Click to autofill):</p>
            <div className="flex flex-wrap gap-1.5">
              <button
                type="button"
                onClick={() => {
                  setEmail('admin@dharohar.org');
                  setPassword('Admin@1234');
                }}
                className="px-2 py-1 rounded-md border border-border bg-card hover:border-gold-400 text-foreground"
              >
                Admin
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('contributor@dharohar.org');
                  setPassword('Contrib@1234');
                }}
                className="px-2 py-1 rounded-md border border-border bg-card hover:border-gold-400 text-foreground"
              >
                Contributor
              </button>
              <button
                type="button"
                onClick={() => {
                  setEmail('user@dharohar.org');
                  setPassword('User@1234');
                }}
                className="px-2 py-1 rounded-md border border-border bg-card hover:border-gold-400 text-foreground"
              >
                Registered User
              </button>
            </div>
          </div>

          <p className="text-center text-xs text-muted-foreground">
            Don’t have an account?{' '}
            <Link to="/register" className="font-semibold text-gold-600 dark:text-gold-400 hover:underline">
              Create one
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

export function RegisterPage() {
  const { register } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [state, setState] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await register({ fullName, email, password, state: state || undefined });
      toast('Account created', 'Welcome to Dharohar Digital Heritage Portal.', 'success');
      navigate('/dashboard');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[82vh] flex items-center justify-center px-4 py-12 bg-muted/30">
      <div className="w-full max-w-md space-y-6">
        <div className="text-center space-y-2">
          <div className="h-12 w-12 rounded-2xl bg-navy-900 dark:bg-gold-500 flex items-center justify-center mx-auto">
            <Landmark className="h-6 w-6 text-gold-400 dark:text-navy-950" />
          </div>
          <h1 className="font-display text-3xl font-semibold">Join Dharohar</h1>
          <p className="text-sm text-muted-foreground">
            Preserve cultural knowledge, bookmark sites, and track submissions
          </p>
        </div>

        <Card className="p-6 sm:p-8 space-y-5">
          {error && (
            <div className="rounded-lg bg-destructive/10 border border-destructive/30 text-destructive text-xs p-3">
              {error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label>Full Name</Label>
              <div className="relative mt-1.5">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Your full name"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label>Email Address</Label>
              <div className="relative mt-1.5">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="pl-10"
                />
              </div>
            </div>

            <div>
              <Label>State / Region (optional)</Label>
              <Input
                value={state}
                onChange={(e) => setState(e.target.value)}
                placeholder="Karnataka"
                className="mt-1.5"
              />
            </div>

            <div>
              <Label>Password</Label>
              <div className="relative mt-1.5">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="password"
                  required
                  minLength={8}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Min 8 chars, include a letter & number"
                  className="pl-10"
                />
              </div>
            </div>

            <Button type="submit" variant="gold" className="w-full h-11" disabled={loading}>
              {loading ? 'Creating account…' : 'Create Account'}
            </Button>
          </form>

          <p className="text-center text-xs text-muted-foreground">
            Already registered?{' '}
            <Link to="/login" className="font-semibold text-gold-600 dark:text-gold-400 hover:underline">
              Sign in
            </Link>
          </p>
        </Card>
      </div>
    </div>
  );
}

export function ForgotPasswordPage() {
  const { toast } = useToast();
  const [email, setEmail] = useState('');
  const [token, setToken] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [stage, setStage] = useState<'request' | 'reset' | 'done'>('request');
  const [devToken, setDevToken] = useState('');

  const handleRequest = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await apiRequest<{ message: string; devResetToken?: string }>('/auth/forgot-password', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      if (res.devResetToken) {
        setDevToken(res.devResetToken);
        setToken(res.devResetToken);
      }
      setStage('reset');
      toast('Reset instructions prepared', res.message, 'success');
    } catch (err) {
      toast('Request failed', (err as Error).message, 'error');
    }
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await apiRequest('/auth/reset-password', {
        method: 'POST',
        body: JSON.stringify({ token, newPassword }),
      });
      setStage('done');
      toast('Password updated', 'You may now sign in with your new password.', 'success');
    } catch (err) {
      toast('Reset failed', (err as Error).message, 'error');
    }
  };

  return (
    <div className="min-h-[75vh] flex items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md p-6 sm:p-8 space-y-5">
        <div className="text-center">
          <div className="h-11 w-11 rounded-xl bg-gold-500/15 text-gold-600 flex items-center justify-center mx-auto mb-3">
            {stage === 'done' ? <CheckCircle2 className="h-6 w-6 text-sage-600" /> : <KeyRound className="h-5 w-5" />}
          </div>
          <h1 className="font-display text-2xl font-semibold">Reset Password</h1>
        </div>

        {stage === 'request' && (
          <form onSubmit={handleRequest} className="space-y-4">
            <div>
              <Label>Registered Email</Label>
              <Input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5"
              />
            </div>
            <Button type="submit" variant="gold" className="w-full">
              Send Reset Instructions
            </Button>
          </form>
        )}

        {stage === 'reset' && (
          <form onSubmit={handleReset} className="space-y-4">
            {devToken && (
              <div className="rounded-lg bg-gold-50 dark:bg-gold-900/20 border border-gold-300/40 p-3 text-xs">
                <strong>Dev Mode:</strong> SMTP is not configured, so your reset token is pre-filled below.
              </div>
            )}
            <div>
              <Label>Reset Token</Label>
              <Input required value={token} onChange={(e) => setToken(e.target.value)} className="mt-1.5" />
            </div>
            <div>
              <Label>New Password</Label>
              <Input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="mt-1.5"
              />
            </div>
            <Button type="submit" variant="gold" className="w-full">
              Set New Password
            </Button>
          </form>
        )}

        {stage === 'done' && (
          <div className="text-center space-y-4">
            <p className="text-sm text-muted-foreground">
              Your password has been securely updated.
            </p>
            <Button asChild variant="gold" className="w-full">
              <Link to="/login">Return to Sign In</Link>
            </Button>
          </div>
        )}
      </Card>
    </div>
  );
}

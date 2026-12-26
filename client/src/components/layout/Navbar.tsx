import React, { useState, useEffect } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  Landmark,
  Search,
  Sun,
  Moon,
  Globe,
  Menu,
  X,
  User,
  Shield,
  LogOut,
  Bell,
  ChevronDown,
} from 'lucide-react';
import { AnimatePresence, motion } from 'framer-motion';
import { Button } from '@/components/ui/Button';
import { useTheme } from '@/context/ThemeContext';
import { useLanguage } from '@/context/LanguageContext';
import { useAuth } from '@/context/AuthContext';
import { cn } from '@/utils/cn';
import type { LanguageCode } from '@/types';

const LANG_OPTIONS: Array<{ code: LanguageCode; label: string }> = [
  { code: 'en', label: 'EN' },
  { code: 'kn', label: 'ಕನ್ನಡ' },
  { code: 'hi', label: 'हिन्दी' },
];

export function Navbar() {
  const { theme, toggleTheme } = useTheme();
  const { language, setLanguage, t } = useLanguage();
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [langOpen, setLangOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const navLinks = [
    { to: '/', label: t.nav.home },
    { to: '/discover', label: t.nav.discover },
    { to: '/map', label: t.nav.map },
    { to: '/archive', label: t.nav.archive },
    { to: '/stories', label: t.nav.stories },
    { to: '/contribute', label: t.nav.contribute },
  ];

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;
    navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    setSearchOpen(false);
    setMobileOpen(false);
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 w-full transition-all duration-200 border-b',
        scrolled
          ? 'bg-background/95 backdrop-blur-md border-border shadow-sm'
          : 'bg-background/90 backdrop-blur-sm border-border/60'
      )}
    >
      <div className="container flex h-16 items-center justify-between gap-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 shrink-0 group">
          <div className="h-9 w-9 rounded-xl bg-navy-900 dark:bg-gold-500 flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform">
            <Landmark className="h-5 w-5 text-gold-400 dark:text-navy-950" />
          </div>
          <div className="leading-none">
            <span className="font-display text-lg font-bold tracking-tight text-foreground">
              {t.brand.name}
            </span>
            <span className="hidden sm:block text-[10px] uppercase tracking-[0.18em] text-gold-600 dark:text-gold-400 mt-0.5">
              Heritage Portal
            </span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
          {navLinks.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === '/'}
              className={({ isActive }) =>
                cn(
                  'px-3 py-1.5 rounded-lg text-sm font-medium transition-colors',
                  isActive
                    ? 'text-gold-700 dark:text-gold-300 bg-gold-500/12'
                    : 'text-muted-foreground hover:text-foreground hover:bg-muted/70'
                )
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        {/* Actions */}
        <div className="flex items-center gap-1.5 sm:gap-2">
          <button
            onClick={() => setSearchOpen((v) => !v)}
            className="h-9 w-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Open search"
          >
            <Search className="h-4 w-4" />
          </button>

          {/* Language Picker */}
          <div className="relative">
            <button
              onClick={() => setLangOpen((v) => !v)}
              className="h-9 px-2.5 rounded-lg flex items-center gap-1 text-xs font-medium text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
              aria-label="Select language"
            >
              <Globe className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {LANG_OPTIONS.find((l) => l.code === language)?.label}
              </span>
              <ChevronDown className="h-3 w-3" />
            </button>
            <AnimatePresence>
              {langOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: 4 }}
                  className="absolute right-0 mt-2 w-32 rounded-xl border bg-card shadow-editorial-lg p-1 z-50"
                >
                  {LANG_OPTIONS.map((opt) => (
                    <button
                      key={opt.code}
                      onClick={() => {
                        setLanguage(opt.code);
                        setLangOpen(false);
                      }}
                      className={cn(
                        'w-full text-left px-3 py-1.5 rounded-lg text-xs font-medium transition-colors',
                        language === opt.code
                          ? 'bg-gold-500/15 text-gold-700 dark:text-gold-300'
                          : 'hover:bg-muted text-foreground'
                      )}
                    >
                      {opt.label}
                    </button>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <button
            onClick={toggleTheme}
            className="h-9 w-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-foreground hover:bg-muted transition-colors"
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon className="h-4 w-4" /> : <Sun className="h-4 w-4" />}
          </button>

          {user ? (
            <div className="hidden md:flex items-center gap-1.5 pl-1">
              {user.role === 'ADMIN' && (
                <Button asChild variant="outline" size="sm">
                  <Link to="/admin">
                    <Shield className="h-3.5 w-3.5 text-gold-600" /> {t.nav.admin}
                  </Link>
                </Button>
              )}
              <Button asChild variant="ghost" size="sm">
                <Link to="/dashboard">
                  <User className="h-3.5 w-3.5" />
                  <span className="max-w-[110px] truncate">
                    {user.profile?.displayName || user.profile?.fullName || 'Account'}
                  </span>
                </Link>
              </Button>
              <button
                onClick={async () => {
                  await logout();
                  navigate('/');
                }}
                className="h-9 w-9 rounded-lg flex items-center justify-center text-muted-foreground hover:text-destructive hover:bg-destructive/10 transition-colors"
                title={t.nav.signOut}
                aria-label={t.nav.signOut}
              >
                <LogOut className="h-4 w-4" />
              </button>
            </div>
          ) : (
            <div className="hidden md:flex items-center gap-2 pl-1">
              <Button asChild variant="ghost" size="sm">
                <Link to="/login">{t.nav.signIn}</Link>
              </Button>
              <Button asChild variant="gold" size="sm">
                <Link to="/register">{t.nav.register}</Link>
              </Button>
            </div>
          )}

          {/* Mobile Menu Toggle */}
          <button
            onClick={() => setMobileOpen((v) => !v)}
            className="lg:hidden h-9 w-9 rounded-lg flex items-center justify-center hover:bg-muted"
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Expandable Search Bar */}
      <AnimatePresence>
        {searchOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden border-t border-border/60 bg-card/95"
          >
            <form onSubmit={handleSearchSubmit} className="container py-3 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.nav.searchPlaceholder}
                  className="w-full h-10 pl-10 pr-4 rounded-xl border border-input bg-background text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                />
              </div>
              <Button type="submit" variant="gold">
                {t.hero.searchBtn}
              </Button>
            </form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="lg:hidden overflow-hidden border-t border-border bg-background"
          >
            <nav className="container py-4 flex flex-col gap-1">
              {navLinks.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  end={link.to === '/'}
                  onClick={() => setMobileOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      'px-3.5 py-2.5 rounded-lg text-sm font-medium',
                      isActive ? 'bg-gold-500/15 text-gold-700 dark:text-gold-300' : 'hover:bg-muted'
                    )
                  }
                >
                  {link.label}
                </NavLink>
              ))}
              <div className="pt-3 mt-2 border-t border-border flex flex-col gap-2">
                {user ? (
                  <>
                    <Button asChild variant="outline" className="justify-start">
                      <Link to="/dashboard" onClick={() => setMobileOpen(false)}>
                        <User className="h-4 w-4" /> {t.nav.dashboard}
                      </Link>
                    </Button>
                    {user.role === 'ADMIN' && (
                      <Button asChild variant="secondary" className="justify-start">
                        <Link to="/admin" onClick={() => setMobileOpen(false)}>
                          <Shield className="h-4 w-4" /> {t.nav.admin}
                        </Link>
                      </Button>
                    )}
                    <Button
                      variant="ghost"
                      className="justify-start text-destructive"
                      onClick={async () => {
                        await logout();
                        setMobileOpen(false);
                        navigate('/');
                      }}
                    >
                      <LogOut className="h-4 w-4" /> {t.nav.signOut}
                    </Button>
                  </>
                ) : (
                  <div className="grid grid-cols-2 gap-2">
                    <Button asChild variant="outline">
                      <Link to="/login" onClick={() => setMobileOpen(false)}>
                        {t.nav.signIn}
                      </Link>
                    </Button>
                    <Button asChild variant="gold">
                      <Link to="/register" onClick={() => setMobileOpen(false)}>
                        {t.nav.register}
                      </Link>
                    </Button>
                  </div>
                )}
              </div>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}

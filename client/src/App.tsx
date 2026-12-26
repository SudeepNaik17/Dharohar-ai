import { Link } from 'react-router-dom';
import { Routes, Route } from 'react-router-dom';
import { PublicLayout, ProtectedRoute } from '@/components/layout/PublicLayout';
import { ErrorBoundary } from '@/components/common/Feedback';
import { Button } from '@/components/ui/Button';

import { HomePage } from '@/pages/HomePage';
import { DiscoveryPage } from '@/pages/DiscoveryPage';
import { HeritageDetailPage } from '@/pages/HeritageDetailPage';
import { MapPage } from '@/pages/MapPage';
import { ArchivePage } from '@/pages/ArchivePage';
import { StoriesPage } from '@/pages/StoriesPage';
import { SearchPage } from '@/pages/SearchPage';
import { ContributePage } from '@/pages/ContributePage';
import { LoginPage, RegisterPage, ForgotPasswordPage } from '@/pages/AuthPages';
import { DashboardPage } from '@/pages/DashboardPage';
import { AdminDashboard } from '@/pages/AdminDashboard';

function NotFoundPage() {
  return (
    <div className="container py-24 text-center space-y-4">
      <p className="text-xs uppercase tracking-[0.2em] text-gold-600 font-semibold">404</p>
      <h1 className="font-display text-4xl font-semibold">Page not found</h1>
      <p className="text-sm text-muted-foreground max-w-md mx-auto">
        The heritage record or route you requested does not exist or may have been moved.
      </p>
      <Button asChild variant="gold" className="mt-4">
        <Link to="/">Return Home</Link>
      </Button>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <Routes>
        {/* Admin Panel (dedicated sidebar layout, protected ADMIN only) */}
        <Route
          path="/admin/*"
          element={
            <ProtectedRoute roles={['ADMIN']}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* Public & Authenticated User Layout */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<HomePage />} />
          <Route path="/discover" element={<DiscoveryPage />} />
          <Route path="/heritage/:slug" element={<HeritageDetailPage />} />
          <Route path="/map" element={<MapPage />} />
          <Route path="/archive" element={<ArchivePage />} />
          <Route path="/stories" element={<StoriesPage />} />
          <Route path="/search" element={<SearchPage />} />
          <Route path="/contribute" element={<ContributePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/forgot-password" element={<ForgotPasswordPage />} />
          <Route
            path="/dashboard"
            element={
              <ProtectedRoute>
                <DashboardPage />
              </ProtectedRoute>
            }
          />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </ErrorBoundary>
  );
}

export default App;

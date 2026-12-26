# Architecture Overview — Dharohar Heritage Portal

## System Architecture
- **Frontend (`/client`)**: Single-page React 18 + TypeScript application built with Vite, styled using Tailwind CSS with an editorial palette (Deep Navy `#0F1C2E`, Warm Ivory `#F9F6EE`, Heritage Gold `#B88224`, Terracotta `#B85633`, Muted Sage `#50745D`). Supports light and dark themes and `en` / `kn` / `hi` locales.
- **State & Data**: TanStack Query manages server caching, mutations, and invalidation. Context providers handle Auth, Theme, Language, and Toast notifications.
- **Backend (`/server`)**: Express.js REST API with strict TypeScript, Zod request validation, Helmet headers, CORS allowlisting, rate limiting, JWT + HTTP-only cookie authentication, Multer upload validation, and centralized error handling.
- **Database (`/prisma`)**: 20+ normalized Prisma models (`User`, `UserProfile`, `HeritageItem`, `HeritageCategory`, `HeritageImage`, `HeritageLocation`, `HeritageTimeline`, `ArchiveResource`, `CulturalStory`, `Contribution`, `Bookmark`, `SearchHistory`, `Notification`, `Review`, `Tag`, `HeritageTag`, `Language`, `Translation`, `AIConversation`, `AIMessage`, plus `PasswordResetToken`, `HeritageViewLog`, `NewsletterSubscriber`, `PlatformSetting`).
  - `prisma/schema.prisma`: Production **PostgreSQL** schema.
  - `prisma/schema.dev.prisma`: Mirror **SQLite** schema for immediate local dev/testing without installing PostgreSQL.
- **External Integrations with Safe Fallbacks**:
  - **Groq AI (`server/src/services/aiService.ts`)**: Primary LLM provider using `GROQ_API_KEY` and `llama-3.3-70b-versatile` (backend-only), with optional Gemini fallback. Prioritizes verified records from the database before calling the API. When no key is set, falls back cleanly to a grounded archive-search response and explicitly labels unverified claims.
  - **Supabase Storage (`server/src/services/storageService.ts`)**: Uploads to Supabase Storage bucket when `STORAGE_PROVIDER=supabase` and credentials exist; otherwise stores files safely under `server/uploads/` served at `/uploads/`.
  - **OpenStreetMap + Leaflet**: Interactive map rendered directly from stored `HeritageLocation` latitude/longitude coordinates.

## Security Model
- Public registration always assigns `role: 'USER'` — privilege escalation is impossible via `/api/auth/register` or `/api/auth/profile`.
- Passwords hashed with bcryptjs (12 rounds).
- Every `/api/admin/*` route enforces `authenticate` + `authorize('ADMIN')`.
- Community contributions are always saved with `status: 'PENDING'` and only become publicly visible after an administrator approves them via `PATCH /api/admin/contributions/:id`.
- Upload middleware validates both MIME type and file extension and enforces `MAX_UPLOAD_SIZE_MB`.
- Secrets are never exposed in client code or `VITE_*` variables.

# Dharohar — Digital Heritage Preservation and Cultural Information Portal

A full-stack cultural heritage preservation platform built with **React, TypeScript, Vite, Tailwind CSS, Express.js, Prisma, and PostgreSQL** (with a zero-setup SQLite dev mode).

## Key Features
- **Public Heritage Portal**: Editorial homepage, searchable/filterable heritage catalog (grid/list views, pagination), rich detail pages with timelines, galleries, sources, bookmarks, and feedback/correction submissions.
- **Interactive Heritage Map**: Leaflet + OpenStreetMap displaying real database coordinates with category-colored pins, search, filters, and quick-view popups.
- **Digital Heritage Archive**: Centralized repository for photographs, manuscripts, documents, audio, folk songs, oral histories, videos, artwork, maps, and research papers with licensing metadata, previews, and real file uploads.
- **Cultural Stories & Traditions**: Intangible heritage reader for festivals, classical dances, folk music, crafts, recipes, and oral traditions.
- **Global Search Engine**: Cross-entity search across heritage records, stories, festivals, and archive resources with term highlighting, recent searches, and PostgreSQL full-text search support.
- **AI-Powered Heritage Assistant**: Backend-proxied **Groq API** (`llama-3.3-70b-versatile`) integration with optional Gemini fallback, strictly grounded in verified portal records with automatic local archive fallback when no API key is configured.
- **Multilingual Architecture**: English (`en`), Kannada (`kn`), and Hindi (`hi`) UI localization plus database-backed reviewed `Translation` records.
- **Authentication & RBAC**: JWT + HTTP-only cookie auth, bcrypt password hashing, forgot/reset password flow, and Visitor / User / Contributor / Admin roles.
- **User Dashboard**: Saved bookmarks, contribution tracking, recently viewed items, notifications, and profile settings.
- **Admin Console**: Real DB statistics, heritage CRUD, contribution approval queue (auto-publishes approved items and notifies contributors), archive moderation, story management, user role/status control, Recharts analytics, and system config status.

## Project Structure
```
/client        React + TypeScript + Vite + Tailwind frontend
/server        Express + TypeScript + Prisma REST API
/prisma        schema.prisma (PostgreSQL), schema.dev.prisma (SQLite), seed.ts
/docs          Architecture, API documentation, and setup/deployment guides
```

## Quick Start (Zero-Setup Local Development)
```bash
# 1. Install dependencies
npm run install:all

# 2. Generate dev Prisma client, push schema, and seed sample Indian heritage records
npm run db:setup:dev

# 3. Start backend (http://localhost:5000) and frontend (http://localhost:5173)
npm run dev
```

## Demo Seed Accounts
| Role | Email | Password |
| :--- | :--- | :--- |
| Admin | `admin@dharohar.org` | `Admin@1234` |
| Contributor | `contributor@dharohar.org` | `Contrib@1234` |
| Registered User | `user@dharohar.org` | `User@1234` |

*(All demonstration seed records are explicitly marked with `isDemoData: true`.)*

## Production PostgreSQL Setup
1. Copy `.env.example` to `.env` and set strong `JWT_SECRET` and PostgreSQL `DATABASE_URL`.
2. Switch `DB_PROVIDER=postgresql`.
3. Run:
   ```bash
   docker compose up -d postgres
   npm run db:generate:pg
   npm run db:migrate:pg
   npm run db:seed
   npm run build
   npm run start
   ```

## Documentation
- [Architecture Guide](docs/architecture.md)
- [API Documentation](docs/api-documentation.md)
- [Setup & Deployment Guide](docs/setup-guide.md)

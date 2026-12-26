# Setup & Production Deployment Guide

## 1. Local Development (SQLite Zero-Setup)
1. Install Node.js 20+ LTS.
2. Run `npm run install:all`.
3. Copy `.env.example` to `server/.env` (pre-configured for SQLite dev mode).
4. Run `npm run db:setup:dev` to generate Prisma client, create tables, and seed demo records.
5. Run `npm run dev` (API on `:5000`, Web on `:5173`).

## 2. Enabling Optional External Services
- **Groq AI (Primary Chatbot)**: Set `GROQ_API_KEY` (and optional `GROQ_MODEL=llama-3.3-70b-versatile`) in `server/.env`. Get a free key from `https://console.groq.com/keys`. Do NOT put this key in `client/.env`.
- **Gemini AI (Optional Fallback)**: Set `GEMINI_API_KEY` in `server/.env` if desired.
- **Supabase Storage**: Set `STORAGE_PROVIDER=supabase`, `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, and `SUPABASE_STORAGE_BUCKET` in `server/.env`. Create the bucket as Public (or configure signed URLs).
- **Google OAuth**: Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in `server/.env`.
- **SMTP Email**: Set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`, and `EMAIL_FROM`.

## 3. Production Deployment (PostgreSQL + Docker Compose)
1. Create `.env` from `.env.example` with strong `JWT_SECRET` (32+ random characters) and `POSTGRES_PASSWORD`.
2. Set `DB_PROVIDER=postgresql`, `NODE_ENV=production`, and update `CORS_ORIGINS` to your production domain.
3. Run:
   ```bash
   docker compose up -d --build
   ```
4. Apply Prisma migrations & optional seed inside the API container:
   ```bash
   docker compose exec server sh -c "cd /app/server && npx prisma migrate deploy --schema=../prisma/schema.prisma"
   ```

## 4. Security Checklist Before Launch
- Replace all default dev secrets (`JWT_SECRET`, database passwords).
- Disable or remove demo seed accounts after creating your production admin user.
- Enforce HTTPS via a reverse proxy (Nginx / Cloudflare / Caddy).
- Configure regular PostgreSQL backups and object-storage versioning.
- Confirm `GEMINI_API_KEY` and `SUPABASE_SERVICE_ROLE_KEY` never appear in `client/dist`.

# REST API Documentation — Dharohar

Base URL: `/api`

## Health & Metadata
- `GET /api/health` — Database & API health status
- `GET /api/languages` — Active UI/content languages
- `POST /api/newsletter` — Subscribe email to Heritage Dispatch

## Authentication
- `POST /api/auth/register` — Create new account (`USER` role enforced)
- `POST /api/auth/login` — Authenticate and receive JWT + HTTP-only cookie
- `POST /api/auth/logout` — Clear session cookie
- `GET /api/auth/me` — Fetch current authenticated user (Auth)
- `PUT /api/auth/profile` — Update profile fields (Auth)
- `POST /api/auth/forgot-password` — Generate password reset token
- `POST /api/auth/reset-password` — Consume reset token and update password
- `GET /api/auth/oauth-status` — Check whether Google/Supabase OAuth is configured

## Heritage
- `GET /api/heritage/meta` — Categories, states, historical periods, live DB statistics
- `GET /api/heritage/map` — All published sites with coordinates for Leaflet
- `GET /api/heritage` — Paginated, filterable list (`q`, `category`, `state`, `period`, `heritageType`, `sort`, `lang`, `page`, `limit`)
- `GET /api/heritage/:idOrSlug` — Full detail with gallery, timeline, linked archive, reviews, related items
- `POST /api/heritage` — Create heritage record (Admin)
- `PUT /api/heritage/:id` — Update/publish/unpublish heritage record (Admin)
- `DELETE /api/heritage/:id` — Delete heritage record (Admin)
- `POST /api/heritage/:id/reviews` — Submit correction or feedback (Auth)

## Digital Archive
- `GET /api/archive` — Filterable archival resources (`q`, `type`, `state`, `page`, `limit`)
- `GET /api/archive/:idOrSlug` — Archive item details
- `POST /api/archive` — Upload/submit archival record (Auth; `ADMIN` publishes immediately, others `PENDING`)
- `POST /api/archive/:id/download` — Increment download counter & return URL
- `PATCH /api/archive/:id/status` — Approve/reject resource (Admin)
- `DELETE /api/archive/:id` — Delete resource (Admin)

## Cultural Stories & Traditions
- `GET /api/stories` — Filter by `type` (`FESTIVAL`, `FOLK_DANCE`, `MUSIC`, etc.), `state`, `q`, `featured`
- `GET /api/stories/:idOrSlug` — Full story reader with related stories
- `POST /api/stories` — Create story (Admin)
- `DELETE /api/stories/:id` — Delete story (Admin)

## Contributions & Bookmarks
- `POST /api/contributions` — Submit new heritage record (`PENDING` enforced) (Auth)
- `GET /api/contributions/my` — User’s own contribution history (Auth)
- `GET /api/bookmarks` — User’s saved heritage items (Auth)
- `POST /api/bookmarks` — Save bookmark (Auth)
- `DELETE /api/bookmarks/:id` — Remove bookmark by bookmark ID or heritage ID (Auth)

## Search, Uploads, Notifications & AI
- `GET /api/search` — Global cross-entity search (`q`, `category`, `state`, `type`, `tag`)
- `GET /api/search/suggestions` — Autocomplete suggestions
- `GET /api/search/recent` — User’s recent searches (Auth)
- `POST /api/uploads` — Multipart file upload (`file`, `folder`) (Auth)
- `GET /api/notifications` — List notifications & unread count (Auth)
- `PATCH /api/notifications/:id/read` — Mark single read (Auth)
- `PATCH /api/notifications/read-all` — Mark all read (Auth)
- `GET /api/user/recent-views` — Recently viewed heritage items (Auth)
- `GET /api/ai/status` — AI provider mode (`groq`, `gemini`, or `archive-fallback`)
- `POST /api/ai/chat` — Grounded heritage assistant chat (persisted in `AIConversation` / `AIMessage`)
- `POST /api/ai/summarize` — Concise summary of heritage text

## Admin (`ADMIN` role required)
- `GET /api/admin/dashboard` — Live DB KPIs, most viewed items, recent contributions
- `GET /api/admin/contributions` — Full contribution moderation queue
- `PATCH /api/admin/contributions/:id` — Approve (auto-publishes + notifies), reject, or request edits
- `GET /api/admin/users` — List accounts & counts
- `PATCH /api/admin/users/:id` — Change user role or suspend/activate account
- `GET /api/admin/analytics` — Real DB aggregates for Recharts visualizations
- `GET /api/admin/settings` — Platform settings & integration status (never returns raw secret keys)
- `PATCH /api/admin/settings/:key` — Update setting
- `GET /api/admin/reviews` — List user corrections/feedback
- `PATCH /api/admin/reviews/:id` — Update review status

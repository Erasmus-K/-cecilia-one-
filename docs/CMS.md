# WNSC Admin CMS

Secure content management for **News** and **Resources**, integrated with the existing Vite + React public site and deployed on Vercel with **Supabase (PostgreSQL)**.

## Admin URL

- Local: `http://localhost:3000/admin`
- Production: `https://<your-domain>/admin`

## First-time setup

### 1. Supabase project

1. Create a project at [supabase.com](https://supabase.com).
2. Run SQL from `supabase/migrations/001_cms_schema.sql` in the SQL Editor.
3. Run `supabase/migrations/002_storage_bucket.sql` for the **wnsc-media** upload bucket.
4. Optionally run `supabase/seed_cms_content.sql` to import current static news/resources.

### 2. Environment variables

**Vercel (Production + Preview)** — server only (never prefix with `VITE_`):

| Variable | Description |
|----------|-------------|
| `SUPABASE_URL` | Supabase project URL |
| `SUPABASE_SERVICE_ROLE_KEY` | Service role key (server only) |
| `SESSION_SECRET` | Long random string (32+ chars) for admin session cookies |

**Local `.env`** (same keys):

```env
SUPABASE_URL=https://xxxx.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SESSION_SECRET=generate-a-long-random-secret
CMS_API_PORT=8787
```

### 3. Create the first administrator

```bash
CMS_ADMIN_EMAIL=owner@wnscss.org CMS_ADMIN_PASSWORD='your-secure-password' npm run cms:create-admin
```

Use at least 12 characters for the password.

### 4. Local development

Runs Vite (port 3000) and the CMS API (port 8787):

```bash
npm install
npm run dev
```

Sign in at `/admin/login`.

## Publishing workflow

### News

1. Admin → **News** → **Create news**
2. Fill title, excerpt, body (HTML), category, featured image URL, optional PDF URL
3. Set status **Draft** to save without publishing, or **Published**
4. Public site: `/news` lists published items; `/news/<slug>` shows the article

### Resources

1. Admin → **Resources** → **Create resource**
2. Add description, category, year, document URL (PDF in `/public` or Supabase Storage)
3. Publish → appears on `/resources` and `/resources/<slug>`

## API overview

Public (no auth):

- `GET /api/news`
- `GET /api/news/:slug`
- `GET /api/resources`
- `GET /api/resources/:slug`

Admin (session cookie required):

- `POST /api/auth/login` · `POST /api/auth/logout` · `GET /api/auth/me`
- `GET /api/admin/stats`
- `GET|POST /api/admin/news` · `GET|PUT|DELETE /api/admin/news/:id`
- `POST /api/admin/news/:id/publish` · `POST .../unpublish`
- Same pattern for `/api/admin/resources`
- `GET /api/admin/media`

## Fallback behaviour

If the API or database is unavailable, the public **News** and **Resources** pages fall back to the built-in static lists in `App.tsx` so the site still works.

## Security notes

- Passwords stored as bcrypt hashes in `admin_users`
- Admin session in HttpOnly cookie (JWT signed with `SESSION_SECRET`)
- All admin mutations checked on the server
- Do not commit `.env` or expose `SUPABASE_SERVICE_ROLE_KEY` to the browser

## Deployment checklist

1. Apply Supabase migrations
2. Set Vercel env vars (`SUPABASE_*`, `SESSION_SECRET`)
3. Deploy; confirm `/api/auth/me` returns 401 when logged out
4. Run `cms:create-admin` against production Supabase (locally with prod env)
5. Log in at `/admin` and publish a test draft

## Media uploads

1. Admin → **Media Library** → choose file (JPEG, PNG, WebP, GIF, PDF; max 4 MB)
2. Click **Copy URL** and paste into News (featured image / PDF) or Resources (cover / document)

## Preview

On the news edit screen, use **Preview** (saved drafts only) before publishing.

## Limitations / next steps

- Gallery remains static in `public/gallery`
- Login rate limiting recommended for production
- Very large PDFs: host in `public/` or split files (4 MB upload cap on serverless)

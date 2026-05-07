# MARTE — Vercel + Supabase Deploy Guide

## 1. Supabase Setup

1. [supabase.com](https://supabase.com) → New Project
2. **Settings → Database → Connection string** → "Transaction" pooler (port **6543**) → `DATABASE_URL`
3. **Settings → Database → Connection string** → Direct (port **5432**) → `DATABASE_URL_DIRECT`
4. **Settings → API** → Project URL + anon key + service_role key

## 2. DB Migration (Supabase-ზე)

```bash
# .env.local-ში DATABASE_URL_DIRECT შეავსე
bun run db:push:pg
```

ან Supabase Dashboard → SQL Editor-ში `src/api/migrations/*.sql` გაუშვი.

## 3. Vercel Deploy

### Option A — Vercel CLI
```bash
npm i -g vercel
vercel login
vercel --prod
```

### Option B — GitHub
1. Repo-ს push გააკეთე
2. [vercel.com](https://vercel.com) → New Project → Import repo
3. **Framework:** Other
4. **Build Command:** `bun run build:vercel`
5. **Output Directory:** `dist/client`
6. **Install Command:** `bun install`

## 4. Environment Variables (Vercel Dashboard)

```
BETTER_AUTH_SECRET        = <32+ char random string>
SUPABASE_URL              = https://xxxx.supabase.co
SUPABASE_ANON_KEY         = eyJ...
SUPABASE_SERVICE_ROLE_KEY = eyJ...
DATABASE_URL              = postgresql://...@pooler:6543/postgres
DATABASE_URL_DIRECT       = postgresql://...@direct:5432/postgres
NEXT_PUBLIC_APP_URL       = https://your-app.vercel.app
```

`BETTER_AUTH_SECRET` გენერაცია:
```bash
openssl rand -base64 32
```

## 5. Admin User შექმნა (პირველი deploy-ის შემდეგ)

```bash
curl -X POST https://your-app.vercel.app/api/auth/sign-up/email \
  -H "Content-Type: application/json" \
  -H "Origin: https://your-app.vercel.app" \
  -d '{"email":"admin@marte.ge","password":"YOUR_STRONG_PASSWORD","name":"Admin"}'
```

## File Structure

```
marte/
├── api/                    ← Vercel Serverless Functions
│   ├── _db.ts              ← Drizzle + Supabase/Neon connection
│   ├── _auth.ts            ← Better Auth (Postgres adapter)
│   ├── auth/[...all].ts    ← Auth routes
│   ├── products.ts         ← Products CRUD
│   ├── orders.ts           ← Orders
│   └── ping.ts             ← Health check
├── src/api/                ← Cloudflare Workers (Runable platform)
├── vite.vercel.config.ts   ← Vite config without CF plugin
├── drizzle.vercel.config.ts← Drizzle config for Postgres
├── vercel.json             ← Routing + headers
└── .env.example            ← Variables template
```

## Local Dev with Vercel

```bash
# Install Vercel CLI
npm i -g vercel

# Link project
vercel link

# Run locally (pulls env from Vercel)
vercel dev
```

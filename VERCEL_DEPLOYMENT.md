# Deploy foodex to Vercel

The build no longer fails when `DATABASE_URL` is missing: Next.js can collect route configuration, and the storefront can show its starter catalog in read-only mode. **Customer accounts, orders, catering, and admin data still require PostgreSQL at runtime.**

## Production setup

1. Create a hosted PostgreSQL database reachable from Vercel. The sandbox URL `postgresql://postgres:postgres@127.0.0.1:5432/app_db` is local-only and **cannot** work on Vercel. Use the hosted database's connection string, including SSL options if the provider requires them.
2. In Vercel → your project → **Settings → Environment Variables**, add these server-only variables for **Production** (and Preview if you use preview deployments):
   - `DATABASE_URL` — the hosted PostgreSQL connection string.
   - `ADMIN_PASSWORD` — your admin password. Do not prefix this with `NEXT_PUBLIC_`.
   - `CUSTOMER_SESSION_SECRET` — a long random signing secret (generate with `openssl rand -hex 32`).
3. Apply the database tables from your own machine or CI using the hosted URL: `DATABASE_URL="your-hosted-postgres-url" npx drizzle-kit push`.
4. Redeploy the Vercel project after adding the variables. Environment changes do not update existing deployments.

The admin portal is `/admin`. If `DATABASE_URL` is absent, product browsing remains available, but database-backed features cannot accept orders. Check `/api/health` after configuring the database; it should return `{ "ok": true }`.

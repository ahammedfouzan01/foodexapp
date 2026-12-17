# Deploy foodex to Cloudflare Workers

The project is configured for the official OpenNext Cloudflare adapter (`open-next.config.ts` and `wrangler.jsonc`). A Cloudflare account, authenticated Wrangler session, and **publicly reachable PostgreSQL database** are required. The sandbox's local PostgreSQL address (`127.0.0.1`) is not reachable from Cloudflare.

1. Provision hosted PostgreSQL (for example, Neon or a PostgreSQL server reachable through Cloudflare Hyperdrive). From your own terminal, set `DATABASE_URL` to that hosted connection string and run `npx drizzle-kit push` to create the product, customer and order tables.
2. Authenticate: `npx wrangler login` (or set `CLOUDFLARE_API_TOKEN` and `CLOUDFLARE_ACCOUNT_ID` in your deployment environment).
3. Add Worker secrets interactively, **not in `wrangler.jsonc`**:
   - `npx wrangler secret put DATABASE_URL` — hosted database URL, not the local sandbox URL.
   - `npx wrangler secret put ADMIN_PASSWORD` — the desired admin password.
   - `npx wrangler secret put CUSTOMER_SESSION_SECRET` — a long, random signing secret (for example, generate with `openssl rand -hex 32`).
4. Build the Worker: `npx opennextjs-cloudflare build`.
5. Deploy: `npx opennextjs-cloudflare deploy`.

The admin portal is at `/admin` and is password protected. Customer signup and sign-in use the PostgreSQL database. For production database connection pooling from Workers, Cloudflare Hyperdrive is recommended; see https://developers.cloudflare.com/hyperdrive/examples/connect-to-postgres/ .

For local development, secrets can be stored in `.env.local` (never publish this file). Deployment requires account credentials and an external database, so this repository alone cannot publish a live Cloudflare URL.

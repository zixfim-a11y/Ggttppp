# HourDrop

## Deploy on Render

Use the `render.yaml` Blueprint from this repository to create a new service and PostgreSQL database on Render's free plans.

Before the first deployment:

1. The Blueprint creates a free PostgreSQL database and wires its connection string into `DATABASE_URL`. Render free databases expire after 30 days, so export your data before then.
2. The Blueprint generates a stable `SESSION_SECRET` automatically. If you create a Render web service without using the Blueprint, the app derives a stable secret from `DATABASE_URL` and Render's service ID, so no manual session secret is required. Keep the database URL unchanged to keep sessions valid.
3. Set `KYC_DOCUMENT_SECRET` to a stable random string of at least 32 characters if KYC document uploads will be used.
4. Set `APP_URL` to the final public Render URL after the service is created.

Production startup requires PostgreSQL and refuses to run with an ephemeral local database. The free web service can spin down after inactivity, causing cold starts. The database resource in `render.yaml` is intended for new deployments; for an existing service with data, keep its current database and `DATABASE_URL` rather than switching it to a new empty database.

The build command installs dependencies, builds the Vite frontend, and syncs the Drizzle schema (the free Render tier does not support a separate pre-deploy command). The start command runs the Express server with WebSocket support.

The app listens on Render's assigned `PORT`. Keep the existing `SESSION_SECRET` value (at least 16 characters) or keep the `DATABASE_URL` unchanged so active sessions remain valid across redeploys. Rotating the database password or recreating the Render service changes the derived secret and invalidates existing sessions. Keep the web service at one instance because the app's live state and schedulers are process-local. If applying this file through a Blueprint to an existing service, preserve its current `SESSION_SECRET`; the generated value is intended for a new service.

For a dashboard-managed Render service, use `npm ci --include=dev --legacy-peer-deps && npm run build` as the build command, `npm run db:push` as the pre-deploy command, and `npm start` as the start command. Set `NODE_ENV=production` and keep the existing `DATABASE_URL` and `SESSION_SECRET` environment variables.

For encrypted manual KYC document review, set a stable `KYC_DOCUMENT_SECRET` of at least 32 characters in the service environment. Back it up securely and keep the same value across deploys; changing or losing it makes previously submitted documents unreadable. If omitted, KYC encryption uses the resolved session secret, so a change to the derived session secret also makes previously submitted documents unreadable.

Set `APP_URL` to the public Render URL in the service's environment settings. Add `GEMINI_API_KEY` if Gemini-powered features are needed. For automated email, configure either `RESEND_API_KEY` or the `SMTP_*` settings (including `EMAIL_FROM`). Optional `ETHERSCAN_API_KEY` and `BSCSCAN_API_KEY` improve on-chain verification. Review schema changes carefully before deploying to a database with existing data.

For local PostgreSQL, set `DATABASE_URL` before running `npm run db:push`, then use `npm run dev`.

## Security notes

- `SESSION_SECRET` (>= 16 chars) is **required** in production; the server refuses to start without it.
- Set `ADMIN_EMAIL` to the admin's Google account (defaults to the original address).
- Firestore rules grant admin via a custom claim: run `node scripts/set-admin-claim.mjs <email>` once (needs service-account credentials), then deploy `firestore.rules`. Clients can no longer write player, transaction or bet documents; the server owns all balances.

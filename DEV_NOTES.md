Developer notes: removing demo-mode, enabling Clerk, and Postgres setup

1) Start Postgres via Docker Compose

- File: `docker-compose.yml` is at the repo root. It starts Postgres 15 on port 5432.
- To start:

```bash
# From repo root
docker compose up -d
```

- To stop:

```bash
docker compose down
```

2) Connect the app to Postgres (production/dev)

- Update `.env.local` with a Postgres `DATABASE_URL`, for example:

```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/personalized_learning_coach
```

- Then run Prisma migrations and seed:

```bash
npx prisma migrate dev --name init
npx prisma generate
npm run db:seed
```

3) Removing demo-mode checks (safe steps)

The project currently falls back to a local demo user when Clerk is not configured. To remove the demo-mode fallback and require real authentication, do the following:

- File: `lib/db.ts`
  - Replace the `isClerkConfigured()` early-return that returns a demo user with an explicit error or `null`.
  - Ensure `getCurrentUser()` returns `null` when no authenticated user is present.

- File: `components/providers/clerk-provider-wrapper.tsx`
  - Keep it, but you can throw or render a clear message if the publishable key is missing.

- File: `middleware.ts`
  - Remove the `if (!isClerkConfigured())` bypass and let Clerk middleware enforce auth.

- File: `app/(auth)` sign-in pages
  - Remove the informational text about auth being unavailable.

After making these code changes, restart the dev server and verify that unauthenticated requests redirect to Clerk's sign-in.

4) Adding Clerk keys and verifying sign-in live

- Create a Clerk project at https://clerk.com and get:
  - `NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY` (pk_...)
  - `CLERK_SECRET_KEY` (sk_...)
  - `CLERK_WEBHOOK_SECRET` (whsec_...)

- Add them to `.env.local` (do NOT commit secrets):

```
NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY=pk_live_...
CLERK_SECRET_KEY=sk_live_...
CLERK_WEBHOOK_SECRET=whsec_...
NEXT_PUBLIC_APP_URL=http://localhost:3000
```

- Restart the dev server:

```bash
npm run dev
```

- Visit `http://localhost:3000/sign-in` or click "Sign in" in the app. The Clerk SignIn widget should show. Complete sign-in (e.g., via email link or OAuth). After signing in, the app will associate the Clerk `userId` with a `User` record in the DB; if missing, create one or run the seed script.

5) Troubleshooting

- If Prisma client generation fails on OneDrive due to EPERM, move the repo to a non-synced local folder or temporarily pause OneDrive sync.
- If Docker isn't installed or can't run, install Docker Desktop for Windows and enable WSL2 backend.

If you'd like, I can now try to start the Docker Compose Postgres instance for you and then run Prisma migrate/seed against it.
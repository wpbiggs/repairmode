# RepairMode

RepairMode is a guided conflict-repair MVP for couples built with Next.js App Router, TypeScript, Tailwind CSS, a lightweight shadcn/ui-style component set, Supabase, and an optional OpenAI-backed coaching route.

## What is included

- Landing page for `RepairMode.ai`
- Supabase auth page with sign up and log in actions
- Couple profile and partner invite UI
- Dashboard
- Setup status page
- Guided Repair Mode flow with one prompt per screen
- Daily Check-In page
- Saved Agreements page
- Pattern Insights page
- Server-side AI coaching route at `POST /api/coach`
- Supabase schema and seed SQL
- Basic tests for repair flow logic

## Tech stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- Supabase
- OpenAI API
- Vercel-ready deployment target

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Copy the environment template and fill in your values:

```bash
cp .env.example .env.local
```

3. Start the dev server:

```bash
npm run dev
```

4. Open `http://localhost:3000`.

## Environment variables

Required for Supabase auth:

- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_ANON_KEY`

Required for AI coaching:

- `OPENAI_API_KEY`

Optional:

- `OPENAI_MODEL` defaults to `gpt-4.1-mini`
- `SUPABASE_SERVICE_ROLE_KEY` for future server-side admin work
- `DEMO_USER_EMAIL` and `DEMO_USER_PASSWORD` enable one-click demo sign-in on the auth page

## Supabase setup

1. Create a Supabase project.
2. Run `supabase/schema.sql` in the SQL editor.
3. Run `supabase/seed.sql` for demo data.
4. Enable email/password auth in Supabase Auth.
5. Create a real auth user for your demo login if you want the one-click demo path.

## Fast testing flow

1. Open `/setup` and confirm the readiness checks.
2. Open `/auth` and either sign up normally or use the demo login button.
3. Create a couple profile.
4. Save a daily check-in at `/check-in`.
5. Complete a repair session at `/repair`.
6. Confirm the saved results on `/dashboard`, `/agreements`, and `/insights`.

## Test and verify

```bash
npm run lint
npm run test
npm run build
```

## Notes

- The MVP is intentionally centered on the Repair Mode flow first.
- If Supabase or OpenAI environment variables are missing, the app still runs with graceful fallback behavior.
- The AI route is designed to avoid judging either partner and to recommend pausing when escalation signals appear.

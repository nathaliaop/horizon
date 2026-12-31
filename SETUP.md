# horizon — Cloud & Auth Setup Guide

`horizon` works out of the box in **Local Mode** (browser storage on each device, with manual Export in Settings) when cloud credentials are not configured. Follow the steps below to run it online with owner-only cloud sync, AI nutrition parsing, and weekly backups.

## 1. Environment Variables (Vercel)

Add the variables listed in [`.env.example`](./.env.example) under **Vercel → Project Settings → Environment Variables**, then redeploy:

- `SUPABASE_URL`
- `SUPABASE_PUBLISHABLE_KEY`
- `SUPABASE_SECRET_KEY`
- `ADMIN_EMAIL` (the only email address allowed to sign in to cloud sync and receive weekly backups)
- `OPENROUTER_API_KEY` (optional `OPENROUTER_MODEL`)
- `RESEND_API_KEY` (optional `BACKUP_FROM_EMAIL`)
- `CRON_SECRET`
- `ADMIN_JSON` (optional owner-only data; see [`src/domain/mine.ts`](./src/domain/mine.ts))

> **Note:** The login UI is only bundled when `SUPABASE_URL` and `SUPABASE_PUBLISHABLE_KEY` are present at build time, so trigger a redeploy after changing them.

## 2. Supabase (Database + Auth)

- **Migrations:** Connect this repository in **Supabase → Project Settings → Integrations → GitHub** (working directory `.`, production branch `main`, automatic branching off) so `supabase/migrations/` runs automatically on push — or run the files in `supabase/migrations/` manually in the SQL Editor.
- **Google OAuth:** In Google Cloud (**Google Auth Platform → Clients**), create a **Web application** client using the callback URL shown in **Supabase → Authentication → Sign In / Providers → Google**, then paste the Client ID and Client Secret into Supabase.
- **URL Configuration:** In **Supabase → Authentication → URL Configuration**, add your Vercel production URL as both **Site URL** and **Redirect URL**.

## Owner-Only Cloud Access (Public Site + Private Database)

`horizon` stays publicly browsable without an account (visitor data stays local in their browser), while restricting authentication and database access to the owner:

- **Supabase Auth (Dashboard):**
  - Under **Authentication → Sign In / Providers**, keep **Allow new users to sign up** turned **OFF** (`disable_signup: true`) so visitors cannot self-register accounts in `auth.users`.
  - Keep **Confirm email** turned **ON**.
- **App / APIs (`ADMIN_EMAIL`):** Only the email configured in `ADMIN_EMAIL` on Vercel is allowed to sign in, access cloud endpoints, and receive weekly backup emails.

If you ever need to change the owner email or add an account later:

1. Update `ADMIN_EMAIL` in **Vercel → Project Settings → Environment Variables** and redeploy.
2. Invite the new email from **Supabase → Authentication → Users → Invite user** (this works even while **Allow new users to sign up** is turned OFF).

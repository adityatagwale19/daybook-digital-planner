# Turning on accounts and cloud sync

Daycraft works fully offline without an account. Accounts add an **end-to-end encrypted** cloud copy so you can move between devices. The server only stores encrypted text; the sync passphrase never leaves the device.

## 1. Create the project

1. Create a project at [supabase.com](https://supabase.com) (the free plan is enough).
2. Open **SQL Editor**, paste [`supabase/schema.sql`](../supabase/schema.sql) and run it. This creates the `vaults` table with row level security, so each person can only reach their own row.

## 2. Sign-in settings

In **Authentication → URL Configuration**:

- **Site URL:** where the app is hosted, for example `https://adityatagwale19.github.io/daybook-digital-planner/`
- **Redirect URLs:** add the same address, plus `http://localhost:5173/` for development.

Email and password sign-in is on by default. For **Google**, turn it on under **Authentication → Providers → Google** and follow Supabase's steps to create a Google OAuth client.

## 3. Add the keys to the app

From **Project Settings → API**, copy only:

- the **Project URL**
- the **anon / publishable** key

> Never use the `service_role` key in the app. It skips every security rule.

**Locally:** copy `.env.example` to `.env.local` and fill in both values.

**GitHub Pages:** in the repo go to **Settings → Secrets and variables → Actions → Variables** and add `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`. The deploy workflow passes them to the build. (The anon key is public by design; row level security is what protects the data.)

## How sync works

1. You sign in and choose a sync passphrase (not your login password).
2. **Save to cloud** builds the same file as _Download backup_, encrypts it on the device (PBKDF2-SHA256, 600,000 rounds → AES-256-GCM) and uploads it.
3. **Restore from cloud** downloads it, decrypts it with your passphrase and replaces what's on the device.

Photos and voice notes stay on the device and are not synced. If you forget the passphrase the cloud copy can't be recovered, but the data on your devices is not affected.

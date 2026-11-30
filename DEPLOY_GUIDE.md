# DCTS HLS Dashboard — Deployment Guide
**For Tahira Gill, Section Head, DAIS / DCTS / SIUT Karachi**
Estimated time: 45–60 minutes (all steps free)

---

## What You're Building
A private web app at a URL like `https://dcts-hls.vercel.app` where your team can:
- View all 149 safety events on a live dashboard
- Filter by level, month, patient, status
- Add and edit events (editor/admin roles)
- Track improvement actions
- Manage users

---

## Step 1 — Create Your Supabase Project (database + auth)

1. Go to **https://supabase.com** → click **Start your project** → sign up free
2. Click **New Project** → choose your organization (or create one)
3. Fill in:
   - **Name**: `dcts-hls`
   - **Database Password**: choose a strong password (save it somewhere safe)
   - **Region**: Singapore (closest to Karachi)
4. Click **Create new project** → wait ~2 minutes for it to provision

### 1a — Run the database schema
5. In your Supabase project → left sidebar → **SQL Editor**
6. Click **New query**
7. Open the file `supabase/migrations/001_initial_schema.sql` from this project
8. Paste the entire contents into the SQL Editor
9. Click **Run** (green button)
10. You should see: `Success. No rows returned`

### 1b — Seed the 149 events
11. Click **New query** again
12. Open `supabase/migrations/002_seed_data.sql`
13. Paste the entire contents → click **Run**
14. You should see: `total_events: 149`

### 1c — Create your admin user
15. Left sidebar → **Authentication** → **Users** → **Add user** → **Create new user**
16. Enter your email and a password → click **Create user**
17. Left sidebar → **SQL Editor** → **New query** → paste:
```sql
UPDATE public.profiles
SET role = 'admin', full_name = 'Tahira Gill'
WHERE email = 'your-email@siut.org.pk';  -- ← put your actual email
```
18. Click **Run**

### 1d — Copy your Supabase keys
19. Left sidebar → **Settings** (gear icon) → **API**
20. Copy and save:
    - **Project URL** (looks like `https://xxxxxxxxxxxx.supabase.co`)
    - **anon / public** key (long string starting with `eyJ`)
    - **service_role** key (another long string — keep this secret!)

---

## Step 2 — Push Code to GitHub

1. Go to **https://github.com** → sign in → click **+** → **New repository**
2. Name it `dcts-hls-dashboard` → keep it **Private** → click **Create repository**
3. On your computer, open **Terminal** (or Command Prompt on Windows):

```bash
# Navigate to the project folder (wherever you saved/unzipped it)
cd path/to/hls-app

# Initialize git and push
git init
git add .
git commit -m "Initial commit: DCTS HLS Dashboard"
git branch -M main
git remote add origin https://github.com/YOUR_GITHUB_USERNAME/dcts-hls-dashboard.git
git push -u origin main
```

> **Windows shortcut**: Right-click inside the `hls-app` folder → "Open in Terminal" (or Git Bash)

---

## Step 3 — Deploy on Vercel

1. Go to **https://vercel.com** → sign in with GitHub
2. Click **New Project**
3. Find `dcts-hls-dashboard` in the list → click **Import**
4. Under **Environment Variables**, click **Add** and enter each one:

| Name | Value |
|------|-------|
| `NEXT_PUBLIC_SUPABASE_URL` | Your Supabase Project URL |
| `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Your anon/public key |
| `SUPABASE_SERVICE_ROLE_KEY` | Your service_role key |

5. Click **Deploy** → wait ~3 minutes
6. Vercel gives you a URL like `https://dcts-hls-dashboard.vercel.app` — **that's your live app!**

---

## Step 4 — Set Supabase Auth Redirect URL

Supabase needs to know your app's URL for login to work:

1. Supabase dashboard → **Authentication** → **URL Configuration**
2. Under **Site URL**: paste your Vercel URL (e.g. `https://dcts-hls-dashboard.vercel.app`)
3. Under **Redirect URLs**: add `https://dcts-hls-dashboard.vercel.app/auth/callback`
4. Click **Save**

---

## Step 5 — Test Your App

1. Open your Vercel URL in a browser
2. You'll be redirected to the login page
3. Enter the email and password you created in Step 1c
4. You should see the full dashboard with all 149 events ✅

---

## Adding Team Members

For each colleague who needs access:
1. Supabase → **Authentication** → **Users** → **Add user** → enter their email + password
2. Run this SQL to set their role:
```sql
-- For a viewer (can only see data):
UPDATE public.profiles SET role = 'viewer' WHERE email = 'colleague@siut.org.pk';

-- For an editor (can add/edit events and actions):
UPDATE public.profiles SET role = 'editor' WHERE email = 'colleague@siut.org.pk';

-- For another admin:
UPDATE public.profiles SET role = 'admin' WHERE email = 'colleague@siut.org.pk';
```

---

## Updating Your App After Changes

Whenever you make code changes, just push to GitHub — Vercel redeploys automatically:
```bash
git add .
git commit -m "Describe what you changed"
git push
```

---

## Project Structure (for developers)

```
hls-app/
├── src/
│   ├── app/                    # Next.js App Router pages
│   │   ├── page.tsx            # Overview (home)
│   │   ├── analysis/           # Charts & analysis
│   │   ├── all-events/         # Filterable events table
│   │   ├── clusters/           # Safety clusters
│   │   ├── actions/            # Improvement actions
│   │   ├── admin/              # Admin panel + add/edit forms
│   │   └── login/              # Login page
│   ├── components/
│   │   ├── charts/             # Recharts components
│   │   ├── layout/             # AppShell (header + nav)
│   │   └── ui/                 # Reusable UI components
│   ├── lib/
│   │   ├── supabase/           # Supabase client (browser/server)
│   │   └── data.ts             # Data fetching functions
│   └── types/index.ts          # TypeScript types + HLS level metadata
├── supabase/
│   └── migrations/
│       ├── 001_initial_schema.sql   # Tables, RLS, views
│       └── 002_seed_data.sql        # All 149 events
├── .github/workflows/ci.yml    # GitHub Actions CI
└── vercel.json                 # Vercel config
```

---

## Troubleshooting

| Problem | Fix |
|---------|-----|
| Login fails | Check Supabase Site URL and Redirect URL in Auth settings |
| "No rows returned" on events | Re-run 002_seed_data.sql |
| Build error on Vercel | Check all 3 environment variables are set exactly right |
| 403 Access Denied | Make sure your profile row has role = 'admin' or 'editor' |
| Changes not showing | Hard refresh (Ctrl+Shift+R) or wait 60s for ISR cache |

---

*DCTS HLS Dashboard · SIUT Karachi · Built Nov 2026*

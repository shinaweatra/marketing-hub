# Worldwide Loan & Marketing Hub

Customer marketing portal with **Supabase Authentication**, deployed on **Netlify**. Plain HTML/JS — no build step. Uses your existing HTML design.

## Files
- `index.html` — your design (login + dashboard + admin panel + modals)
- `style.css` — your design styles, extracted
- `app.js` — Supabase client, auth, language translations, dashboard logic
- `config.js.example` — copy to `config.js` and add your keys (gitignored)
- `netlify.toml` — Netlify config
- `.gitignore`

## 1. Supabase setup

1. Create a project at [supabase.com](https://supabase.com).
2. **Project Settings → API**: copy Project URL and `anon public` key.
3. **Authentication → Settings**: enable Email authenticator. (Optional: enable Google/GitHub social providers.)
4. **Authentication → URL Configuration**: add your Netlify URL to Redirect URLs and Site URL, e.g.:
   - `https://your-site.netlify.app`
   - `https://your-site.netlify.app/index.html`
5. **SQL Editor** — run this to create tables:

```sql
create table if not exists profiles (
  id uuid references auth.users not null primary key,
  full_name text,
  role text default 'visitor',
  email text,
  created_at timestamptz default now()
);

create table if not exists settings (
  id uuid primary key default gen_random_uuid(),
  tagline text,
  ann_title text,
  ann_desc text,
  disclaimer text,
  telegram text,
  whatsapp text,
  share_link text
);

create table if not exists products (id uuid primary key default gen_random_uuid());
create table if not exists campaigns (id uuid primary key default gen_random_uuid());
create table if not exists leads (id uuid primary key default gen_random_uuid());

alter table profiles enable row level security;
alter table settings enable row level security;
alter table products enable row level security;
alter table campaigns enable row level security;
alter table leads enable row level security;

-- allow public read (adjust RLS as needed)
create policy "public read profiles" on profiles for select using (true);
create policy "public read settings" on settings for select using (true);
create policy "public read products" on products for select using (true);
create policy "public read campaigns" on campaigns for select using (true);
create policy "public read leads" on leads for select using (true);

-- allow authenticated upsert on settings
create policy "auth upsert settings" on settings for all to authenticated using (true) with check (true);
```

## 2. Add credentials

```bash
cp config.js.example config.js
```

Paste your Supabase URL and anon key into `config.js`.

## 3. Deploy to Netlify

1. Push this folder to GitHub.
2. Netlify → **Add new site → Import from GitHub**.
3. Build command: *(empty)*, Publish directory: `.` (from `netlify.toml`).
4. Deploy.

## 4. Admin panel

The app checks the `profiles.role` column:
- `marketer` / `admin` → Marketing Tools visible
- `admin` → Admin Settings panel
- `visitor` → tools hidden

Set a user's role in the `profiles` table after they sign up.

## Notes
- `config.js` is gitignored — never commit real keys.
- The anon key is public by design; protect data with Row Level Security (RLS).
- All UI text supports EN / TH / VI / MS / ID via `langData` in `app.js`.

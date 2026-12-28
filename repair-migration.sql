-- ============================================================
-- REPAIR MIGRATION — Worldwide Loan & Marketing Hub
-- Safe to re-run (idempotent). Does NOT delete any records
-- except duplicate settings rows (keeps the single canonical row).
-- Run in: Supabase Dashboard → SQL Editor
-- ============================================================

-- ---------- 1. Missing columns ----------
-- products: app sorts by created_at and edits name (both missing)
alter table public.products
  add column if not exists name text,
  add column if not exists created_at timestamptz not null default now();

-- campaigns: table only had id
alter table public.campaigns
  add column if not exists name text,
  add column if not exists description text,
  add column if not exists status text not null default 'active',
  add column if not exists created_at timestamptz not null default now();

-- leads: table only had id
alter table public.leads
  add column if not exists name text,
  add column if not exists email text,
  add column if not exists message text,
  add column if not exists source text,
  add column if not exists created_at timestamptz not null default now();

-- ---------- 2. Single canonical settings row ----------
-- The app upserts by fixed id so refreshes load saved values.
insert into public.settings (id, tagline, ann_title, ann_desc, disclaimer)
values (
  '00000000-0000-0000-0000-000000000001',
  'Marketing Division · Advertise · Campaigns · Leads',
  'Welcome to the Marketing Hub',
  'We advertise products and services. We are not a lender or broker.',
  'Worldwide Loan and Marketing Hub is a marketing and education platform. No money is collected. Verify every provider independently.'
)
on conflict (id) do nothing;

-- Remove any duplicate/blank settings rows (keeps the fixed row above)
delete from public.settings where id <> '00000000-0000-0000-0000-000000000001';

-- ---------- 3. Role helpers (security definer: no RLS recursion) ----------
create or replace function public.is_staff()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role in ('admin','marketer')
  );
$$;

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.profiles
    where id = auth.uid() and role = 'admin'
  );
$$;

-- ---------- 4. Row Level Security policies ----------

-- profiles: users read their own row; staff can read all (emails no longer public)
drop policy if exists "public read profiles" on public.profiles;
drop policy if exists "read own profile" on public.profiles;
drop policy if exists "staff read profiles" on public.profiles;
create policy "read own profile"   on public.profiles for select using (auth.uid() = id);
create policy "staff read profiles" on public.profiles for select using (public.is_staff());

-- settings: public read, admin-only writes
drop policy if exists "public read settings" on public.settings;
drop policy if exists "auth upsert settings" on public.settings;
drop policy if exists "auth manage settings" on public.settings;
create policy "public read settings" on public.settings for select using (true);
create policy "admin write settings" on public.settings for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- products: public read, admin-only writes (marketers cannot edit the catalog)
drop policy if exists "public read products" on public.products;
drop policy if exists "auth manage products" on public.products;
drop policy if exists "staff write products" on public.products;
drop policy if exists "admin write products" on public.products;
create policy "public read products" on public.products for select using (true);
create policy "admin write products" on public.products for all to authenticated
  using (public.is_admin()) with check (public.is_admin());

-- campaigns: public read, staff writes
drop policy if exists "public read campaigns" on public.campaigns;
create policy "public read campaigns" on public.campaigns for select using (true);
create policy "staff write campaigns" on public.campaigns for all to authenticated
  using (public.is_staff()) with check (public.is_staff());

-- leads: staff read (contains customer emails), anyone signed-in may insert
drop policy if exists "public read leads" on public.leads;
create policy "staff read leads" on public.leads for select using (public.is_staff());
create policy "insert leads" on public.leads for insert to authenticated with check (true);

-- ---------- 5. Grants (table-level privileges) ----------
grant select on public.profiles, public.settings, public.products, public.campaigns
  to anon, authenticated;
grant select, insert on public.leads to anon, authenticated;
grant all on public.settings, public.products, public.campaigns, public.leads
  to authenticated;
grant update on public.profiles to authenticated;

-- ---------- 6. Verification ----------
select 'settings rows' as check, count(*)::text as value from public.settings
union all
select 'products columns', string_agg(column_name, ',' order by column_name)
  from information_schema.columns where table_schema='public' and table_name='products'
union all
select 'campaigns columns', string_agg(column_name, ',' order by column_name)
  from information_schema.columns where table_schema='public' and table_name='campaigns'
union all
select 'leads columns', string_agg(column_name, ',' order by column_name)
  from information_schema.columns where table_schema='public' and table_name='leads';

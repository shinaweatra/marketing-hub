-- Promo banner + product fields for Worldwide Loan & Marketing Hub
-- Run in Supabase Dashboard → SQL Editor

alter table public.settings
  add column if not exists promo_banner_text text,
  add column if not exists promo_banner_url text;

alter table public.products
  add column if not exists name text,
  add column if not exists promo_url text,
  add column if not exists created_at timestamptz not null default now();

-- Let signed-in users save settings/products from the admin panel.
-- Note: this allows any signed-in user to write; tighten later if needed.
drop policy if exists "auth manage settings" on public.settings;
create policy "auth manage settings" on public.settings
  for all to authenticated
  using (true)
  with check (true);

drop policy if exists "auth manage products" on public.products;
create policy "auth manage products" on public.products
  for all to authenticated
  using (true)
  with check (true);

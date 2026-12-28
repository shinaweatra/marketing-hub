-- WORLDWIDE LOAN & MARKETING HUB
-- Tighten catalog permissions: customers and marketers may read products,
-- but only admins may create, update, or delete them.
-- Safe to re-run. This does not modify or delete product records.
begin;

drop policy if exists "auth manage products" on public.products;
drop policy if exists "staff write products" on public.products;
drop policy if exists "staff manage products" on public.products;
drop policy if exists "admin write products" on public.products;

create policy "admin write products"
on public.products
for all
to authenticated
using (public.is_admin())
with check (public.is_admin());

commit;

-- Expected result:
-- anon/customer: SELECT allowed; INSERT/UPDATE/DELETE denied by RLS.
-- marketer: SELECT allowed; INSERT/UPDATE/DELETE denied by RLS.
-- admin: SELECT/INSERT/UPDATE/DELETE allowed.

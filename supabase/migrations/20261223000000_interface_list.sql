-- The free INTERFACE interest list. Joining it orders nothing.
-- Anyone can add themselves. Only Curators can read, change or delete entries.
create table public.interface_list (
  id uuid primary key default gen_random_uuid(),
  email text not null unique check (
    email = lower(btrim(email))
    and length(email) <= 254
    and email ~ '^[^@[:space:]]+@[^@[:space:]]+[.][^@[:space:]]+$'
  ),
  plays text not null check (plays in ('studio', 'parties', 'bar', 'road', 'field', 'other')),
  plays_on text not null default '' check (length(plays_on) <= 200),
  consented_at timestamptz not null default now(),
  unsubscribed_at timestamptz,
  created_at timestamptz not null default now()
);

alter table public.interface_list enable row level security;

create policy "Anyone can join the INTERFACE list"
on public.interface_list for insert
to anon, authenticated
with check (true);

create policy "Admins can read the INTERFACE list"
on public.interface_list for select
to authenticated
using ((select private.is_roles_admin()));

create policy "Admins can update the INTERFACE list"
on public.interface_list for update
to authenticated
using ((select private.is_roles_admin()))
with check ((select private.is_roles_admin()));

create policy "Admins can delete from the INTERFACE list"
on public.interface_list for delete
to authenticated
using ((select private.is_roles_admin()));

revoke all on public.interface_list from public, anon, authenticated;
grant insert (email, plays, plays_on) on public.interface_list to anon, authenticated;
grant select, update, delete on public.interface_list to authenticated;

-- Booking requests captured from the public website (pandit / online puja / temple seva).
-- Run this in Supabase Dashboard -> SQL Editor once on an existing live project.
-- Safe to re-run.

create table if not exists public.booking_requests (
  id uuid primary key default gen_random_uuid(),
  reference text not null default '',
  source text not null default 'pandit' check (source in ('pandit', 'online_puja', 'temple_seva')),
  item_slug text not null default '',
  item_name text not null default '',
  seva text not null default '',
  name text not null default '',
  phone text not null default '',
  email text not null default '',
  preferred_date date,
  nakshatra text not null default '',
  rashi text not null default '',
  gotra text not null default '',
  pada text not null default '',
  purpose text not null default '',
  family_details text not null default '',
  details jsonb not null default '{}'::jsonb,
  amount numeric(10,2) not null default 0 check (amount >= 0),
  status text not null default 'pending' check (status in ('pending', 'confirmed', 'completed', 'cancelled')),
  admin_notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists booking_requests_created_at_idx on public.booking_requests (created_at desc);
create index if not exists booking_requests_status_idx on public.booking_requests (status, created_at desc);
create index if not exists booking_requests_source_idx on public.booking_requests (source, created_at desc);

drop trigger if exists trg_booking_requests_updated_at on public.booking_requests;
create trigger trg_booking_requests_updated_at before update on public.booking_requests
for each row execute function public.set_updated_at();

alter table public.booking_requests enable row level security;

drop policy if exists "booking_requests_public_insert" on public.booking_requests;
create policy "booking_requests_public_insert" on public.booking_requests for insert to anon, authenticated
  with check (status = 'pending');
drop policy if exists "booking_requests_admin_select" on public.booking_requests;
create policy "booking_requests_admin_select" on public.booking_requests for select to authenticated
  using (public.is_admin());
drop policy if exists "booking_requests_admin_update" on public.booking_requests;
create policy "booking_requests_admin_update" on public.booking_requests for update to authenticated
  using (public.is_admin()) with check (public.is_admin());
drop policy if exists "booking_requests_admin_delete" on public.booking_requests;
create policy "booking_requests_admin_delete" on public.booking_requests for delete to authenticated
  using (public.is_admin());

grant insert on public.booking_requests to anon, authenticated;
grant select, update, delete on public.booking_requests to authenticated;
grant all on public.booking_requests to service_role;

-- Add to realtime publication (safe to ignore "already member" errors in older setups).
do $$
begin
  begin
    alter publication supabase_realtime add table public.booking_requests;
  exception when duplicate_object then null;
  end;
end $$;

-- SankalpSeva admin CMS schema (Supabase / PostgreSQL)
-- Run this entire file in Supabase Dashboard -> SQL Editor -> New query.
-- Safe to re-run: tables, indexes, policies, triggers and the storage bucket are idempotent.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------------------
-- Shared helpers
-- ---------------------------------------------------------------------------
create table if not exists public.admin_users (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users (id) on delete cascade,
  email text not null,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users a where a.user_id = auth.uid()
  );
$$;

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- ---------------------------------------------------------------------------
-- Temples, Poojas and their many-to-many link
-- ---------------------------------------------------------------------------
create table if not exists public.temples (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_en text not null,
  name_kn text not null default '',
  description_en text not null default '',
  description_kn text not null default '',
  location_en text not null default '',
  location_kn text not null default '',
  category_en text not null default '',
  category_kn text not null default '',
  availability_en text not null default '',
  availability_kn text not null default '',
  featured_puja_en text not null default '',
  featured_puja_kn text not null default '',
  image_url text not null default '/images/temples/temple-1.webp',
  gallery text[] not null default '{}',
  rating numeric(2, 1) not null default 4.8 check (rating >= 0 and rating <= 5),
  distance_km numeric(7, 1) not null default 0 check (distance_km >= 0),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.poojas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  name_en text not null,
  name_kn text not null default '',
  description_en text not null default '',
  description_kn text not null default '',
  price numeric(10, 2) not null default 10 check (price >= 0),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.temple_poojas (
  temple_id uuid not null references public.temples (id) on delete cascade,
  pooja_id uuid not null references public.poojas (id) on delete cascade,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  primary key (temple_id, pooja_id)
);

-- ---------------------------------------------------------------------------
-- Online Pujas / Other Services
-- ---------------------------------------------------------------------------
create table if not exists public.online_pujas (
  id uuid primary key default gen_random_uuid(),
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  category text not null default 'online_puja' check (category in ('online_puja', 'other_service')),
  name_en text not null,
  name_kn text not null default '',
  price numeric(10, 2) not null default 0 check (price >= 0),
  description_en text not null default '',
  description_kn text not null default '',
  benefits_en text not null default '',
  benefits_kn text not null default '',
  process_en text[] not null default '{}',
  process_kn text[] not null default '{}',
  duration_en text not null default '',
  duration_kn text not null default '',
  digital_en text not null default '',
  digital_kn text not null default '',
  schedule_weekday smallint not null default 0 check (schedule_weekday between 0 and 6),
  schedule_hour smallint not null default 9 check (schedule_hour between 0 and 23),
  schedule_minute smallint not null default 0 check (schedule_minute between 0 and 59),
  is_featured boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Banners, Navigation, Sections and Site Settings
-- ---------------------------------------------------------------------------
create table if not exists public.banners (
  id uuid primary key default gen_random_uuid(),
  title_en text not null,
  title_kn text not null default '',
  subtitle_en text not null default '',
  subtitle_kn text not null default '',
  image_url text not null default '',
  link_url text not null default '',
  cta_label_en text not null default '',
  cta_label_kn text not null default '',
  placement text not null default 'general' check (placement in ('home_hero', 'temple_sevas', 'online_pujas', 'general')),
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.nav_buttons (
  id uuid primary key default gen_random_uuid(),
  label_en text not null,
  label_kn text not null default '',
  href text not null,
  location text not null default 'header' check (location in ('home_header', 'home_mobile_menu', 'header', 'footer', 'home_hero')),
  style text not null default 'ghost' check (style in ('primary', 'secondary', 'ghost')),
  icon text not null default '',
  is_external boolean not null default false,
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.site_sections (
  id uuid primary key default gen_random_uuid(),
  page text not null default 'home',
  section_key text not null,
  heading_en text not null default '',
  heading_kn text not null default '',
  subheading_en text not null default '',
  subheading_kn text not null default '',
  is_visible boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (page, section_key)
);

create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Media Library metadata (files live in Storage bucket: site-assets)
-- ---------------------------------------------------------------------------
create table if not exists public.media (
  id uuid primary key default gen_random_uuid(),
  file_name text not null,
  url text not null,
  storage_path text,
  mime_type text not null default 'image/webp',
  size_bytes bigint not null default 0 check (size_bytes >= 0),
  alt_en text not null default '',
  alt_kn text not null default '',
  folder text not null default 'library',
  uploaded_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- ---------------------------------------------------------------------------
-- Indexes
-- ---------------------------------------------------------------------------
create index if not exists temples_active_sort_idx on public.temples (is_active, sort_order);
create index if not exists temples_featured_idx on public.temples (is_featured) where is_active;
create index if not exists poojas_active_sort_idx on public.poojas (is_active, sort_order);
create index if not exists temple_poojas_pooja_idx on public.temple_poojas (pooja_id);
create index if not exists temple_poojas_temple_sort_idx on public.temple_poojas (temple_id, sort_order);
create index if not exists online_pujas_active_sort_idx on public.online_pujas (is_active, sort_order);
create index if not exists online_pujas_category_idx on public.online_pujas (category);
create index if not exists banners_active_placement_idx on public.banners (is_active, placement, sort_order);
create index if not exists nav_buttons_active_location_idx on public.nav_buttons (is_active, location, sort_order);
create index if not exists site_sections_page_sort_idx on public.site_sections (page, sort_order);
create index if not exists media_created_idx on public.media (created_at desc);
create index if not exists media_folder_idx on public.media (folder);

-- ---------------------------------------------------------------------------
-- updated_at triggers
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['temples', 'poojas', 'online_pujas', 'banners', 'nav_buttons', 'site_sections', 'site_settings', 'media'] loop
    execute format('drop trigger if exists set_%1$s_updated_at on public.%1$I', t);
    execute format('create trigger set_%1$s_updated_at before update on public.%1$I for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- Row Level Security
-- Public visitors can only read active content. Admins (rows in
-- admin_users) can read everything and perform all writes.
-- ---------------------------------------------------------------------------
alter table public.admin_users enable row level security;
alter table public.temples enable row level security;
alter table public.poojas enable row level security;
alter table public.temple_poojas enable row level security;
alter table public.online_pujas enable row level security;
alter table public.banners enable row level security;
alter table public.nav_buttons enable row level security;
alter table public.site_sections enable row level security;
alter table public.site_settings enable row level security;
alter table public.media enable row level security;
alter table public.booking_requests enable row level security;

-- admin_users: an admin can read the admin list; a signed-in user can check their own membership.
drop policy if exists "admin_users_select" on public.admin_users;
create policy "admin_users_select" on public.admin_users for select to authenticated
  using (public.is_admin() or user_id = auth.uid());

-- temples / poojas / online_pujas / banners / nav_buttons: active rows are public, admins see all.
do $$
declare t text;
begin
  foreach t in array array['temples', 'poojas', 'online_pujas', 'banners', 'nav_buttons'] loop
    execute format('drop policy if exists "%1$s_public_read" on public.%1$I', t);
    execute format('create policy "%1$s_public_read" on public.%1$I for select to anon, authenticated using (is_active or public.is_admin())', t);
    execute format('drop policy if exists "%1$s_admin_insert" on public.%1$I', t);
    execute format('create policy "%1$s_admin_insert" on public.%1$I for insert to authenticated with check (public.is_admin())', t);
    execute format('drop policy if exists "%1$s_admin_update" on public.%1$I', t);
    execute format('create policy "%1$s_admin_update" on public.%1$I for update to authenticated using (public.is_admin()) with check (public.is_admin())', t);
    execute format('drop policy if exists "%1$s_admin_delete" on public.%1$I', t);
    execute format('create policy "%1$s_admin_delete" on public.%1$I for delete to authenticated using (public.is_admin())', t);
  end loop;
end $$;

-- temple_poojas: readable when the linked temple is active (or for admins); writable by admins.
drop policy if exists "temple_poojas_public_read" on public.temple_poojas;
create policy "temple_poojas_public_read" on public.temple_poojas for select to anon, authenticated
  using (exists (select 1 from public.temples t where t.id = temple_id and (t.is_active or public.is_admin())));
drop policy if exists "temple_poojas_admin_insert" on public.temple_poojas;
create policy "temple_poojas_admin_insert" on public.temple_poojas for insert to authenticated with check (public.is_admin());
drop policy if exists "temple_poojas_admin_update" on public.temple_poojas;
create policy "temple_poojas_admin_update" on public.temple_poojas for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "temple_poojas_admin_delete" on public.temple_poojas;
create policy "temple_poojas_admin_delete" on public.temple_poojas for delete to authenticated using (public.is_admin());

-- site_sections: visible sections for the public, all rows for admins.
drop policy if exists "site_sections_public_read" on public.site_sections;
create policy "site_sections_public_read" on public.site_sections for select to anon, authenticated using (is_visible or public.is_admin());
drop policy if exists "site_sections_admin_insert" on public.site_sections;
create policy "site_sections_admin_insert" on public.site_sections for insert to authenticated with check (public.is_admin());
drop policy if exists "site_sections_admin_update" on public.site_sections;
create policy "site_sections_admin_update" on public.site_sections for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "site_sections_admin_delete" on public.site_sections;
create policy "site_sections_admin_delete" on public.site_sections for delete to authenticated using (public.is_admin());

-- site_settings: public read, admin write.
drop policy if exists "site_settings_public_read" on public.site_settings;
create policy "site_settings_public_read" on public.site_settings for select to anon, authenticated using (true);
drop policy if exists "site_settings_admin_insert" on public.site_settings;
create policy "site_settings_admin_insert" on public.site_settings for insert to authenticated with check (public.is_admin());
drop policy if exists "site_settings_admin_update" on public.site_settings;
create policy "site_settings_admin_update" on public.site_settings for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "site_settings_admin_delete" on public.site_settings;
create policy "site_settings_admin_delete" on public.site_settings for delete to authenticated using (public.is_admin());


-- booking_requests: public can submit a pending request (status must be 'pending'); admins manage all rows.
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
-- media: public read, admin write.
drop policy if exists "media_public_read" on public.media;
create policy "media_public_read" on public.media for select to anon, authenticated using (true);
drop policy if exists "media_admin_insert" on public.media;
create policy "media_admin_insert" on public.media for insert to authenticated with check (public.is_admin());
drop policy if exists "media_admin_update" on public.media;
create policy "media_admin_update" on public.media for update to authenticated using (public.is_admin()) with check (public.is_admin());
drop policy if exists "media_admin_delete" on public.media;
create policy "media_admin_delete" on public.media for delete to authenticated using (public.is_admin());

-- Table privileges (RLS still applies).
grant usage on schema public to anon, authenticated;
grant select on public.temples, public.poojas, public.temple_poojas, public.online_pujas, public.banners,
  public.nav_buttons, public.site_sections, public.site_settings, public.media to anon, authenticated;
grant select on public.admin_users to authenticated;
grant insert on public.booking_requests to anon, authenticated;
grant select, update, delete on public.booking_requests to authenticated;
grant insert, update, delete on public.temples, public.poojas, public.temple_poojas, public.online_pujas, public.banners,
  public.nav_buttons, public.site_sections, public.site_settings, public.media to authenticated;
grant execute on function public.is_admin() to anon, authenticated;
grant all on all tables in schema public to service_role;

-- ---------------------------------------------------------------------------
-- Storage bucket + policies for public site assets
-- ---------------------------------------------------------------------------
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('site-assets', 'site-assets', true, 10485760,
  array['image/png', 'image/jpeg', 'image/webp', 'image/gif', 'image/svg+xml', 'image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "site_assets_public_read" on storage.objects;
create policy "site_assets_public_read" on storage.objects for select to anon, authenticated
  using (bucket_id = 'site-assets');
drop policy if exists "site_assets_admin_insert" on storage.objects;
create policy "site_assets_admin_insert" on storage.objects for insert to authenticated
  with check (bucket_id = 'site-assets' and public.is_admin());
drop policy if exists "site_assets_admin_update" on storage.objects;
create policy "site_assets_admin_update" on storage.objects for update to authenticated
  using (bucket_id = 'site-assets' and public.is_admin()) with check (bucket_id = 'site-assets' and public.is_admin());
drop policy if exists "site_assets_admin_delete" on storage.objects;
create policy "site_assets_admin_delete" on storage.objects for delete to authenticated
  using (bucket_id = 'site-assets' and public.is_admin());

-- ---------------------------------------------------------------------------
-- Realtime: add CMS tables to the supabase_realtime publication so both the
-- public site and admin panel receive live changes.
-- ---------------------------------------------------------------------------
do $$
declare t text;
begin
  foreach t in array array['temples', 'poojas', 'temple_poojas', 'online_pujas', 'banners', 'nav_buttons', 'site_sections', 'site_settings', 'media', 'booking_requests'] loop
    begin
      execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null;
    end;
  end loop;
end $$;

-- ---------------------------------------------------------------------------
-- ADMIN BOOTSTRAP (run once after creating your admin user in Authentication):
--   insert into public.admin_users (user_id, email)
--   select id, email from auth.users where email = 'you@example.com'
--   on conflict (user_id) do nothing;
-- ---------------------------------------------------------------------------

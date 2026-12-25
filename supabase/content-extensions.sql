-- Run after schema.sql on an existing project. Existing content is retained.
alter table public.temples add column if not exists content_details jsonb not null default '{}'::jsonb;
alter table public.poojas add column if not exists content_details jsonb not null default '{}'::jsonb;
alter table public.online_pujas add column if not exists content_details jsonb not null default '{}'::jsonb;
alter table public.banners add column if not exists content_details jsonb not null default '{}'::jsonb;

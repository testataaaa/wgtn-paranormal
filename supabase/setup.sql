-- Wellington Paranormal Sightings: database setup.
-- Paste all of this into the Supabase SQL Editor and click Run. It is safe to run more than once.
-- All names start with "paranormal_", so this can run in the same Supabase project as the whale site.

create extension if not exists pgcrypto;

create table if not exists public.paranormal_sightings (
  id            uuid primary key default gen_random_uuid(),
  created_at    timestamptz not null default now(),
  sighted_at    timestamptz not null,
  kind          text not null,
  category      text not null,
  count_est     int,
  witnesses     text,
  happenings    text[] not null default '{}',
  direction     text,
  lat           double precision not null,
  lng           double precision not null,
  place         text,
  notes         text,
  reporter      text,
  photo_path    text,
  in_danger     boolean not null default false,
  hidden        boolean not null default false,
  confirmations int not null default 0,
  ip_hash       text
);

create index if not exists paranormal_sightings_sighted_at_idx on public.paranormal_sightings (sighted_at desc);
create index if not exists paranormal_sightings_ip_idx on public.paranormal_sightings (ip_hash, created_at);

create table if not exists public.paranormal_confirmations (
  sighting_id uuid not null references public.paranormal_sightings(id) on delete cascade,
  ip_hash     text not null,
  created_at  timestamptz not null default now(),
  primary key (sighting_id, ip_hash)
);

-- Lock both tables. Only the website's server functions (using the secret key) can read or write.
alter table public.paranormal_sightings enable row level security;
alter table public.paranormal_confirmations enable row level security;
revoke all on public.paranormal_sightings, public.paranormal_confirmations from anon, authenticated;
grant select, insert, update, delete on public.paranormal_sightings, public.paranormal_confirmations to service_role;

create or replace function public.confirm_paranormal_sighting(sid uuid, iph text)
returns int
language plpgsql
security definer
set search_path = public
as $$
declare n int;
begin
  insert into paranormal_confirmations (sighting_id, ip_hash) values (sid, iph) on conflict do nothing;
  if found then
    update paranormal_sightings set confirmations = confirmations + 1 where id = sid returning confirmations into n;
  else
    select confirmations into n from paranormal_sightings where id = sid;
  end if;
  return coalesce(n, 0);
end $$;

revoke execute on function public.confirm_paranormal_sighting(uuid, text) from public, anon, authenticated;
grant execute on function public.confirm_paranormal_sighting(uuid, text) to service_role;

-- Public photo bucket: JPEG only, 2 MB max per file.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('paranormal-photos', 'paranormal-photos', true, 2097152, array['image/jpeg'])
on conflict (id) do update set public = true, file_size_limit = 2097152, allowed_mime_types = array['image/jpeg'];

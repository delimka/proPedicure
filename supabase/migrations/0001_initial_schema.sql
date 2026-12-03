-- run in the supabase sql editor or with `supabase db push`

-- helpers

-- admin = app_metadata.role 'super-admin' (users can't edit app_metadata)
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce((auth.jwt() -> 'app_metadata' ->> 'role') = 'super-admin', false);
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at := now();
  return new;
end;
$$;

-- profiles

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  phone text not null default '',
  email text not null default '',
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

drop policy if exists "profiles: read own or admin" on public.profiles;
create policy "profiles: read own or admin" on public.profiles
  for select to authenticated
  using (id = auth.uid() or public.is_admin());

drop policy if exists "profiles: update own" on public.profiles;
create policy "profiles: update own" on public.profiles
  for update to authenticated
  using (id = auth.uid())
  with check (id = auth.uid());

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, full_name, phone, email)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', ''),
    coalesce(new.raw_user_meta_data ->> 'phone', ''),
    coalesce(new.email, '')
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- services

do $$ begin
  create type public.service_category as enum ('medical', 'aesthetic', 'therapy');
exception when duplicate_object then null;
end $$;

create table if not exists public.services (
  id bigint generated always as identity primary key,
  category public.service_category not null default 'medical',
  name_et text not null check (char_length(name_et) between 1 and 120),
  name_en text not null check (char_length(name_en) between 1 and 120),
  name_ru text not null check (char_length(name_ru) between 1 and 120),
  duration_minutes integer not null check (duration_minutes between 5 and 480),
  price numeric(8, 2) not null check (price >= 0),
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists services_category_sort_idx on public.services (category, sort_order);

drop trigger if exists services_touch_updated_at on public.services;
create trigger services_touch_updated_at
  before update on public.services
  for each row execute function public.touch_updated_at();

alter table public.services enable row level security;

drop policy if exists "services: public read active" on public.services;
create policy "services: public read active" on public.services
  for select to anon, authenticated
  using (is_active or public.is_admin());

drop policy if exists "services: admin write" on public.services;
create policy "services: admin write" on public.services
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- bookings

create table if not exists public.bookings (
  id bigint generated always as identity primary key,
  -- null for guests
  user_id uuid default auth.uid() references auth.users (id) on delete cascade,
  guest_token uuid unique,
  date date not null,
  time time not null,
  name text not null check (char_length(name) between 1 and 120),
  email text not null default '' check (char_length(email) <= 254),
  phone text not null default '' check (char_length(phone) <= 40),
  comment text not null default '' check (char_length(comment) <= 1000),
  service_ids bigint[] not null check (cardinality(service_ids) between 1 and 10),
  created_at timestamptz not null default now(),
  -- same hours as SLOT_TIMES in schedule.ts
  constraint bookings_time_in_opening_hours
    check (extract(minute from time) = 0 and extract(second from time) = 0
           and time between '08:00' and '16:00'),
  constraint bookings_slot_unique unique (date, time),
  constraint bookings_guest_has_phone
    check (user_id is not null or char_length(regexp_replace(phone, '\D', '', 'g')) >= 6)
);

create index if not exists bookings_phone_digits_idx
  on public.bookings ((regexp_replace(phone, '\D', '', 'g')), date);

create index if not exists bookings_user_date_idx on public.bookings (user_id, date);
create index if not exists bookings_created_at_idx on public.bookings (created_at desc);

-- error codes are mapped in booking-errors.ts
create or replace function public.validate_booking()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  local_now timestamp := now() at time zone 'Europe/Tallinn';
  upcoming integer;
begin
  if (new.date + new.time) <= local_now then
    raise exception 'booking_in_past' using errcode = 'P0001';
  end if;

  if new.date > (local_now::date + 90) then
    raise exception 'booking_too_far' using errcode = 'P0001';
  end if;

  if exists (
    select 1 from unnest(new.service_ids) as s(id)
    where not exists (select 1 from services where services.id = s.id and services.is_active)
  ) then
    raise exception 'invalid_services' using errcode = 'P0001';
  end if;

  if new.phone = '' and new.user_id is not null then
    select coalesce(p.phone, '') into new.phone from profiles p where p.id = new.user_id;
    new.phone := coalesce(new.phone, '');
  end if;

  if not public.is_admin() then
    -- max 2 upcoming per account (guests: per phone)
    if new.user_id is not null then
      perform pg_advisory_xact_lock(hashtext(new.user_id::text));
      select count(*) into upcoming from bookings
      where user_id = new.user_id and (date + time) > local_now;
    else
      perform pg_advisory_xact_lock(hashtext(regexp_replace(new.phone, '\D', '', 'g')));
      select count(*) into upcoming from bookings
      where regexp_replace(phone, '\D', '', 'g') = regexp_replace(new.phone, '\D', '', 'g')
        and (date + time) > local_now;
    end if;
    if upcoming >= 2 then
      raise exception 'booking_limit_reached' using errcode = 'P0001';
    end if;
  end if;

  return new;
end;
$$;

drop trigger if exists bookings_validate on public.bookings;
create trigger bookings_validate
  before insert on public.bookings
  for each row execute function public.validate_booking();

alter table public.bookings enable row level security;

drop policy if exists "bookings: read own or admin" on public.bookings;
create policy "bookings: read own or admin" on public.bookings
  for select to authenticated
  using (user_id = auth.uid() or public.is_admin());

drop policy if exists "bookings: insert own" on public.bookings;
create policy "bookings: insert own" on public.bookings
  for insert to authenticated
  with check (user_id = auth.uid() and guest_token is null);

-- guest bookings: anon only gets these functions, no table access
create or replace function public.create_guest_booking(
  p_date date,
  p_time time,
  p_name text,
  p_phone text,
  p_email text,
  p_comment text,
  p_service_ids bigint[]
)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  token uuid := gen_random_uuid();
begin
  insert into bookings (user_id, guest_token, date, time, name, phone, email, comment, service_ids)
  values (null, token, p_date, p_time, trim(p_name), trim(p_phone), coalesce(trim(p_email), ''),
          coalesce(trim(p_comment), ''), p_service_ids);
  return token;
end;
$$;

create or replace function public.guest_bookings(p_tokens uuid[])
returns table (id bigint, date date, "time" time, service_ids bigint[], guest_token uuid)
language sql
stable
security definer
set search_path = public
as $$
  select b.id, b.date, b.time, b.service_ids, b.guest_token
  from bookings b
  where b.guest_token = any (p_tokens[1:20])
  order by b.date, b.time;
$$;

create or replace function public.cancel_guest_booking(p_token uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
begin
  delete from bookings where guest_token = p_token;
  return found;
end;
$$;

revoke all on function public.create_guest_booking(date, time, text, text, text, text, bigint[]) from public;
revoke all on function public.guest_bookings(uuid[]) from public;
revoke all on function public.cancel_guest_booking(uuid) from public;
grant execute on function public.create_guest_booking(date, time, text, text, text, text, bigint[]) to anon, authenticated;
grant execute on function public.guest_bookings(uuid[]) to anon, authenticated;
grant execute on function public.cancel_guest_booking(uuid) to anon, authenticated;

drop policy if exists "bookings: delete own or admin" on public.bookings;
create policy "bookings: delete own or admin" on public.bookings
  for delete to authenticated
  using (user_id = auth.uid() or public.is_admin());

-- taken slots only, no personal data
create or replace function public.booked_slots(p_from date, p_to date)
returns table (date date, "time" time)
language sql
stable
security definer
set search_path = public
as $$
  select b.date, b.time
  from bookings b
  where b.date between p_from and least(p_to, p_from + 62)
  order by b.date, b.time;
$$;

revoke all on function public.booked_slots(date, date) from public;
grant execute on function public.booked_slots(date, date) to anon, authenticated;

-- gallery

create table if not exists public.gallery (
  id bigint generated always as identity primary key,
  image_url text not null,
  storage_path text not null default '',
  uploaded_by uuid default auth.uid() references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index if not exists gallery_created_at_idx on public.gallery (created_at desc, id desc);

alter table public.gallery enable row level security;

drop policy if exists "gallery: public read" on public.gallery;
create policy "gallery: public read" on public.gallery
  for select to anon, authenticated
  using (true);

drop policy if exists "gallery: admin write" on public.gallery;
create policy "gallery: admin write" on public.gallery
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('gallery', 'gallery', true, 10485760, array['image/jpeg', 'image/png', 'image/webp'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "gallery bucket: public read" on storage.objects;
create policy "gallery bucket: public read" on storage.objects
  for select to anon, authenticated
  using (bucket_id = 'gallery');

drop policy if exists "gallery bucket: admin insert" on storage.objects;
create policy "gallery bucket: admin insert" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'gallery' and public.is_admin());

drop policy if exists "gallery bucket: admin delete" on storage.objects;
create policy "gallery bucket: admin delete" on storage.objects
  for delete to authenticated
  using (bucket_id = 'gallery' and public.is_admin());

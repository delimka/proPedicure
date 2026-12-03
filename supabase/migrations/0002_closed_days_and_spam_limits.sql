-- days the studio closes by hand, and limits against booking spam

create table if not exists public.closed_days (
  date date primary key,
  created_at timestamptz not null default now()
);

alter table public.closed_days enable row level security;

drop policy if exists "closed days: public read" on public.closed_days;
create policy "closed days: public read" on public.closed_days
  for select to anon, authenticated
  using (true);

drop policy if exists "closed days: admin write" on public.closed_days;
create policy "closed days: admin write" on public.closed_days
  for all to authenticated
  using (public.is_admin())
  with check (public.is_admin());

-- hashed client ip, only used to count recent guest bookings
alter table public.bookings add column if not exists client_hash text;
create index if not exists bookings_client_hash_idx on public.bookings (client_hash, created_at);

create or replace function public.request_client_hash()
returns text
language plpgsql
stable
as $$
declare
  headers json := nullif(current_setting('request.headers', true), '')::json;
  ip text;
begin
  if headers is null then
    return null;
  end if;
  ip := coalesce(
    nullif(headers ->> 'cf-connecting-ip', ''),
    nullif(trim(split_part(headers ->> 'x-forwarded-for', ',', 1)), ''),
    nullif(headers ->> 'x-real-ip', '')
  );
  return case when ip is null then null else md5('keila-terved-jalad:' || ip) end;
end;
$$;

-- +372 and 7-8 digits: mobile 5x / 81 / 82, landline 3, 4, 6, 7
create or replace function public.normalize_estonian_phone(p_phone text)
returns text
language plpgsql
immutable
as $$
declare
  d text := regexp_replace(coalesce(p_phone, ''), '[\s()-]', '', 'g');
begin
  if d !~ '^\+?\d+$' then
    return null;
  end if;
  d := ltrim(d, '+');
  if d like '00372%' then
    d := substr(d, 6);
  elsif d like '372%' and char_length(d) >= 10 then
    d := substr(d, 4);
  end if;
  if d ~ '^(5\d{6,7}|8[12]\d{6}|[3467]\d{6})$' then
    return '+372' || d;
  end if;
  return null;
end;
$$;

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

  if not public.is_admin() and exists (select 1 from closed_days where date = new.date) then
    raise exception 'day_closed' using errcode = 'P0001';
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
    -- an e-mail and an Estonian phone number are required
    new.phone := public.normalize_estonian_phone(new.phone);
    if new.phone is null then
      raise exception 'invalid_phone' using errcode = 'P0001';
    end if;
    new.email := lower(trim(coalesce(new.email, '')));
    if new.email !~ '^[^\s@]+@[^\s@]+\.[^\s@]{2,}$' then
      raise exception 'invalid_email' using errcode = 'P0001';
    end if;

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
  client text := public.request_client_hash();
  link text := '(https?://|www\.)';
  recent integer;
begin
  if coalesce(p_name, '') !~ '[^[:digit:][:punct:][:space:]]'
     or coalesce(p_name, '') ~* link
     or coalesce(p_comment, '') ~* link then
    raise exception 'spam_detected' using errcode = 'P0001';
  end if;

  -- 3 guest bookings a day per device/network
  if client is not null then
    perform pg_advisory_xact_lock(hashtext(client));
    select count(*) into recent from bookings
    where client_hash = client and user_id is null and created_at > now() - interval '24 hours';
    if recent >= 3 then
      raise exception 'too_many_bookings' using errcode = 'P0001';
    end if;
  end if;

  -- brake for a flood from many addresses at once
  select count(*) into recent from bookings
  where user_id is null and created_at > now() - interval '1 hour';
  if recent >= 20 then
    raise exception 'too_many_bookings' using errcode = 'P0001';
  end if;

  insert into bookings (user_id, guest_token, date, time, name, phone, email, comment, service_ids, client_hash)
  values (null, token, p_date, p_time, trim(p_name), trim(p_phone), coalesce(trim(p_email), ''),
          coalesce(trim(p_comment), ''), p_service_ids, client);
  return token;
end;
$$;

revoke all on function public.create_guest_booking(date, time, text, text, text, text, bigint[]) from public;
grant execute on function public.create_guest_booking(date, time, text, text, text, text, bigint[]) to anon, authenticated;
revoke all on function public.request_client_hash() from public, anon, authenticated;

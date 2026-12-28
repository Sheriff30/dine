-- Dine, a restaurant, in its own schema: the Supabase project is shared by the portfolio's apps.
create schema if not exists dine;
grant usage on schema dine to anon, authenticated, service_role;

create table dine.staff (
  user_id uuid primary key references auth.users (id) on delete cascade
);

create table dine.reservations (
  id uuid primary key,
  number bigint generated always as identity (start with 201) unique,
  -- Null for a guest who booked without an account.
  user_id uuid references auth.users (id) on delete set null,
  starts_at timestamptz not null,
  people smallint not null check (people between 1 and 12),
  name text not null check (char_length(name) between 1 and 100),
  email text not null check (char_length(email) <= 254 and email like '%_@_%._%'),
  status text not null default 'booked' check (status in ('booked', 'seated', 'missed', 'cancelled')),
  created_at timestamptz not null default now()
);
create index reservations_starts_at_idx on dine.reservations (starts_at);
create index reservations_user_id_idx on dine.reservations (user_id, starts_at desc);
create index reservations_email_idx on dine.reservations (email, starts_at);
create index reservations_created_at_idx on dine.reservations (created_at);

alter table dine.staff enable row level security;
alter table dine.reservations enable row level security;

create function dine.is_staff() returns boolean
language sql stable security definer set search_path = '' as $$
  select exists (select 1 from dine.staff s where s.user_id = (select auth.uid()));
$$;

grant select on dine.staff, dine.reservations to authenticated;
create policy "Staff see that they are staff" on dine.staff for select to authenticated using (user_id = (select auth.uid()));
create policy "Guests see their own, staff see all" on dine.reservations for select to authenticated
  using (user_id = (select auth.uid()) or (select dine.is_staff()));

-- Most guests in the room at once while a party that sits down at `at` is there. A table is kept for two hours.
create function dine.busiest(at timestamptz) returns integer
language sql stable security definer set search_path = '' as $$
  select coalesce(max(seated.guests), 0)::integer
  from generate_series(at, at + interval '105 minutes', interval '15 minutes') as t (moment)
  cross join lateral (
    select sum(r.people) as guests from dine.reservations r
    where r.status in ('booked', 'seated') and r.starts_at > t.moment - interval '2 hours' and r.starts_at <= t.moment
  ) seated;
$$;

-- Tables are given every quarter of an hour from 9, until an hour and a half before closing, London time.
-- The room seats sixty. Tells nobody who the others are.
create function dine.free_times(day date, people integer) returns table (starts_at timestamptz)
language sql stable security definer set search_path = '' as $$
  select slot.starts_at
  from generate_series(
    day + time '09:00',
    day + case when extract(isodow from day) >= 6 then time '22:00' else time '20:30' end,
    interval '15 minutes'
  ) as l (local)
  cross join lateral (select l.local at time zone 'Europe/London' as starts_at) slot
  where free_times.people between 1 and 12
    and slot.starts_at > now() + interval '30 minutes'
    and day <= (now() at time zone 'Europe/London')::date + 60
    and dine.busiest(slot.starts_at) + free_times.people <= 60
  order by 1;
$$;

-- The only way to book. Whether there is room is decided here, never in the browser.
create function dine.book_table(reservation_id uuid, at timestamptz, people integer, name text, email text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare
  guest uuid := auth.uid();
  address text := lower(trim(book_table.email));
  made dine.reservations;
begin
  -- One booking at a time, so two can't take the last seats.
  perform pg_advisory_xact_lock(hashtextextended('dine.reservations', 0));

  -- Sending the same request twice answers with the reservation already made.
  select * into made from dine.reservations r where r.id = reservation_id;
  if made.id is not null then
    if made.user_id is distinct from guest then raise exception 'unknown' using errcode = '42501'; end if;
    return jsonb_build_object('id', made.id, 'number', made.number);
  end if;

  if (select count(*) from dine.reservations r where r.email = address and r.status = 'booked' and r.starts_at > now()) >= 4 then
    raise exception 'too_many' using errcode = 'P0001';
  end if;
  if (select count(*) from dine.reservations r where r.created_at > now() - interval '1 hour') >= 60 then
    raise exception 'busy' using errcode = 'P0001';
  end if;
  if not exists (
    select 1 from dine.free_times((at at time zone 'Europe/London')::date, book_table.people) f where f.starts_at = at
  ) then
    raise exception 'full' using errcode = 'P0001';
  end if;

  insert into dine.reservations (id, user_id, starts_at, people, name, email)
  values (reservation_id, guest, at, book_table.people, trim(book_table.name), address)
  returning * into made;
  return jsonb_build_object('id', made.id, 'number', made.number);
end;
$$;

-- What a guest booked before signing in becomes theirs. Knowing the random id is the proof.
create function dine.claim(ids uuid[]) returns integer
language plpgsql security definer set search_path = '' as $$
declare
  claimed integer;
begin
  if auth.uid() is null or cardinality(ids) > 20 then raise exception 'unknown' using errcode = '42501'; end if;
  update dine.reservations r set user_id = auth.uid() where r.id = any (ids) and r.user_id is null;
  get diagnostics claimed = row_count;
  return claimed;
end;
$$;

create function dine.cancel_reservation(reservation_id uuid) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if auth.uid() is null then raise exception 'unknown' using errcode = '42501'; end if;
  update dine.reservations r set status = 'cancelled'
  where r.id = reservation_id and r.user_id = auth.uid() and r.status = 'booked' and r.starts_at > now();
  if not found then raise exception 'too_late' using errcode = 'P0001'; end if;
end;
$$;

create function dine.set_status(reservation_id uuid, next_status text) returns void
language plpgsql security definer set search_path = '' as $$
begin
  if not dine.is_staff() then raise exception 'unknown' using errcode = '42501'; end if;
  update dine.reservations r set status = next_status where r.id = reservation_id;
end;
$$;

revoke execute on all functions in schema dine from public;
grant execute on function dine.free_times, dine.book_table to anon, authenticated;
grant execute on function dine.is_staff, dine.claim, dine.cancel_reservation, dine.set_status to authenticated;

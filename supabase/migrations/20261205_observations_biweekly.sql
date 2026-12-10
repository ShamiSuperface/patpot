-- Biweekly observation by the daycare manager (Shiri's answers, 5.12.2026).
-- Additive only: no column is dropped. inits/chains/newwords stay in the table with default 0 and are no longer filled.
-- NOT APPLIED. Requires Shami's explicit approval before running on the database.

alter table public.observations
  add column if not exists kind text check (kind in ('base', 'follow')),
  add column if not exists observer text check (observer in ('manager', 'instructor')),
  add column if not exists usage text check (usage in ('much', 'little', 'none')),
  add column if not exists sub boolean not null default false;

create or replace function public.log_observation(o jsonb)
 returns bigint
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare nid bigint;
  c int; k text;
begin
  if not exists (select 1 from admins where user_id = auth.uid()) then
    raise exception 'not allowed' using errcode = '42501';
  end if;
  if coalesce(o->>'org','') !~ '^[0-9A-Za-z_-]{1,20}$' then raise exception 'bad org'; end if;
  foreach k in array array['mins','waits','narr','expand','choice','testq','direct'] loop
    c := coalesce((o->>k)::int, 0);
    if c < 0 or c > 300 then raise exception 'bad value %', k; end if;
  end loop;
  if coalesce(o->>'kind','base') not in ('base','follow') then raise exception 'bad kind'; end if;
  if coalesce(o->>'observer','manager') not in ('manager','instructor') then raise exception 'bad observer'; end if;
  if coalesce(o->>'usage','much') not in ('much','little','none') then raise exception 'bad usage'; end if;
  insert into observations(org, grp, routine, mins, waits, narr, expand, choice, testq, direct, kind, observer, usage, sub)
  values (o->>'org', left(o->>'grp', 30), left(o->>'routine', 20), coalesce((o->>'mins')::int, 5),
    coalesce((o->>'waits')::int,0), coalesce((o->>'narr')::int,0), coalesce((o->>'expand')::int,0), coalesce((o->>'choice')::int,0),
    coalesce((o->>'testq')::int,0), coalesce((o->>'direct')::int,0),
    coalesce(o->>'kind','base'), coalesce(o->>'observer','manager'), o->>'usage', coalesce((o->>'sub')::boolean, false))
  returning id into nid;
  return nid;
end $function$;

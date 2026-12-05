-- events.src: מעבר מ-md5 בלי מלח ל-HMAC עם מפתח סודי, שמירה ל-24 שעות בלבד
-- ממתין לאישור מפורש של שמי לפני הרצה. לא להריץ בלי אישור.

-- 1. מפתח סודי ב-Vault. הערך נוצר בתוך המסד ולא נשמר בריפו.
select vault.create_secret(encode(extensions.gen_random_bytes(32), 'hex'), 'events_src_key',
  'HMAC key for events.src (guest rate limit)');

-- 2. log_events: HMAC במקום md5, src רק לאורחים, וניקוי src ישן מ-24 שעות
create or replace function public.log_events(evts jsonb)
 returns integer
 language plpgsql
 security definer
 set search_path to 'public'
as $function$
declare
  who text; e jsonb; n int := 0;
  hdr json; ip text; v_src text; room int; k text;
begin
  if auth.uid() is null then who := 'guest';
  else
    if exists (select 1 from admins where user_id = auth.uid()) then return 0; end if;
    select code into who from daycares where user_id = auth.uid();
    if who is null then return 0; end if;
  end if;
  if jsonb_typeof(evts) <> 'array' then return 0; end if;

  if who = 'guest' then
    begin
      hdr := nullif(current_setting('request.headers', true), '')::json;
    exception when others then hdr := null;
    end;
    ip := coalesce(nullif(trim(split_part(coalesce(hdr->>'x-forwarded-for', hdr->>'x-real-ip', ''), ',', 1)), ''), 'unknown');
    select decrypted_secret into k from vault.decrypted_secrets where name = 'events_src_key';
    if k is null then return 0; end if;
    v_src := encode(extensions.hmac(ip, k, 'sha256'), 'hex');
    room := least(
      300 - (select count(*) from events where src = v_src and t > now() - interval '10 minutes'),
      3000 - (select count(*) from events where u = 'guest' and t > now() - interval '1 hour'));
  else
    v_src := null;  -- מעון מזוהה ממילא, אין צורך בכתובת
    room := 600 - (select count(*) from events where u = who and t > now() - interval '10 minutes');
  end if;
  if room <= 0 then return 0; end if;

  -- src נדרש רק להגבלת קצב של 10 דקות. מוחקים אותו אחרי 24 שעות.
  update events set src = null where src is not null and t < now() - interval '24 hours';

  for e in select * from jsonb_array_elements(evts) limit least(50, room) loop
    if (e->>'type') in ('login','gen','more','fb','fav','share','word','view','did') then
      insert into events(u, type, data, src) values (who, e->>'type', (e - 'type' - 'u' - 't'), v_src);
      n := n + 1;
    end if;
  end loop;
  return n;
end
$function$;

-- 3. הנתונים הקיימים: כל ה-src הישנים הם md5 הפיך, מוחקים אותם
update public.events set src = null where src is not null;

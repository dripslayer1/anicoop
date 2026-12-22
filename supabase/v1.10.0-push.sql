-- =====================================================================
-- v1.10.0 phone notifications (also when anicoop is closed)
-- Run once: Supabase → SQL Editor → paste everything → Run. Running it again is safe.
-- Then deploy the "push" Edge Function (supabase/functions/push/index.ts) with "Verify JWT" turned OFF.
-- No secrets to add: the function makes its own keys the first time and keeps them in push_state (nobody can read that
-- table through the site).
-- =====================================================================
create extension if not exists pg_net;    -- lets the database call the push function
create extension if not exists pg_cron;   -- every 15 minutes: new episodes

-- one row per phone / browser that turned notifications on
create table if not exists public.push_subs (
  endpoint   text primary key,
  user_id    uuid not null references public.profiles(id) on delete cascade,
  p256dh     text not null,
  auth       text not null,
  created_at timestamptz not null default now(),
  seen_at    timestamptz not null default now()
);
create index if not exists push_subs_user_idx on public.push_subs (user_id);
alter table public.push_subs enable row level security;
revoke all on public.push_subs from anon, authenticated;   -- only through push_subscribe / push_unsubscribe
grant all on public.push_subs to service_role;

-- the function's own keys + when it last looked for new episodes
create table if not exists public.push_state (
  id         integer primary key default 1 check (id = 1),
  public_key text,
  private_jwk jsonb,
  last_tick  timestamptz not null default 'epoch'
);
insert into public.push_state (id) values (1) on conflict do nothing;
alter table public.push_state enable row level security;
revoke all on public.push_state from anon, authenticated;
grant all on public.push_state to service_role;

-- what was already sent (so nothing is ever sent twice)
create table if not exists public.push_log (
  notification_id bigint primary key references public.notifications(id) on delete cascade,
  stamp           timestamptz not null
);
alter table public.push_log enable row level security;
revoke all on public.push_log from anon, authenticated;
grant all on public.push_log to service_role;

-- which switch in Settings → Notifications → "On this device" a notification belongs to (null = never sent to phones)
create or replace function public.push_kind(kind text)
returns text language sql immutable set search_path = public as $$
  select case
    when kind in ('message', 'message_request', 'group_message') then 'push_messages'
    when kind in ('follow', 'buddy_request', 'party_invite') then 'push_invites'
    when kind = 'media_episode' then 'push_episodes'
    when kind in ('comment_reply', 'comment_mention', 'activity_reply', 'activity_mention', 'best_answer', 'feedback_comment') then 'push_replies'
    when kind in ('friend_accept', 'buddy_accept', 'party_joined', 'party_dropped', 'playlist_added', 'squad_added', 'squad_entry') then 'push_friends'
    when kind in ('friend_post', 'friend_poll', 'friend_question', 'friend_tierlist', 'friend_debate', 'comment', 'poll_ended', 'feedback_new') then 'push_posts'
    when kind in ('activity_like', 'reply_like', 'comment_like') then 'push_likes'
    when kind in ('media_related', 'media_changed', 'media_removed') then 'push_titles'
  end;
$$;
-- only messages and invites are on until you choose otherwise (keep the same as PUSH_KINDS in app.js)
create or replace function public.push_wanted(uid uuid, pref text)
returns boolean language sql stable security definer set search_path = public as $$
  select pref is not null and coalesce((select (s.notif_prefs ->> pref)::boolean from user_settings s where s.user_id = uid), pref in ('push_messages', 'push_invites'));
$$;

create or replace function public.push_subscribe(ep text, key text, secret text)
returns void language plpgsql security definer set search_path = public as $$
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  -- only the browsers' own push services (the function posts to this address)
  if length(ep) > 1000 or ep !~ '^https://(fcm\.googleapis\.com|([a-z0-9-]+\.)+push\.services\.mozilla\.com|([a-z0-9-]+\.)+notify\.windows\.com|([a-z0-9-]+\.)*push\.apple\.com)/' then
    raise exception 'This browser''s notification service is not supported';
  end if;
  if key !~ '^[A-Za-z0-9_-]{80,100}$' or secret !~ '^[A-Za-z0-9_-]{16,40}$' then raise exception 'Bad keys'; end if;
  -- (the same browser used by someone else before: it's yours now)
  insert into push_subs (endpoint, user_id, p256dh, auth) values (ep, auth.uid(), key, secret)
  on conflict (endpoint) do update set user_id = excluded.user_id, p256dh = excluded.p256dh, auth = excluded.auth, seen_at = now();
  delete from push_subs where user_id = auth.uid() and endpoint not in
    (select endpoint from push_subs where user_id = auth.uid() order by seen_at desc, created_at desc limit 10);
end;
$$;
create or replace function public.push_unsubscribe(ep text)
returns void language sql security definer set search_path = public as $$
  delete from push_subs where endpoint = ep and user_id = auth.uid();
$$;

-- a new notification (or a new message in a chat you haven't opened yet) → tell the push function which one.
-- Whatever goes wrong here never stops the message itself.
create or replace function public.push_call(body jsonb)
returns void language plpgsql security definer set search_path = public as $$
begin
  perform net.http_post(url := 'https://trbwiqkgrifeigntvhmh.supabase.co/functions/v1/push', body := body, headers := '{"Content-Type": "application/json"}'::jsonb);
exception when others then raise warning 'push: %', sqlerrm;
end;
$$;
create or replace function public.push_notification()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  if new.read or (tg_op = 'UPDATE' and new.created_at is not distinct from old.created_at) then return null; end if;
  if exists (select 1 from push_subs where user_id = new.user_id) and push_wanted(new.user_id, push_kind(new.kind)) then
    perform push_call(jsonb_build_object('id', new.id));
  end if;
  return null;
exception when others then raise warning 'push: %', sqlerrm; return null;
end;
$$;
drop trigger if exists on_notification_push on public.notifications;
create trigger on_notification_push after insert or update on public.notifications
  for each row execute function public.push_notification();

-- ---- only for the push function (service role) ----
-- take one notification to send: once, only while it's new and unread. 18+ titles are marked: their name isn't sent.
create or replace function public.push_claim(nid bigint)
returns jsonb language plpgsql security definer set search_path = public as $$
declare n notifications%rowtype; got bigint;
begin
  select * into n from notifications where id = nid and not read and created_at > now() - interval '15 minutes';
  if n.id is null or not push_wanted(n.user_id, push_kind(n.kind)) then return null; end if;
  insert into push_log (notification_id, stamp) values (n.id, n.created_at)
  on conflict (notification_id) do update set stamp = excluded.stamp where push_log.stamp < excluded.stamp
  returning notification_id into got;
  if got is null then return null; end if;
  return to_jsonb(n) || jsonb_build_object(
    'who', (select username from profiles where id = n.actor_id),
    'group_name', (select name from chat_groups where id = n.group_id),
    'adult', coalesce(n.media_type in ('ADULT', 'ADULT_ANIME'), false)
      or exists (select 1 from list_entries e where e.media_id = n.media_id and e.media_type in ('ADULT', 'ADULT_ANIME')),
    'subs', (select coalesce(jsonb_agg(jsonb_build_object('endpoint', endpoint, 'p256dh', p256dh, 'auth', auth)), '[]'::jsonb) from push_subs where user_id = n.user_id));
end;
$$;

-- shows with "Get alerts" on whose next episode is due, for people who want episode alerts on their phone
create or replace function public.push_episodes_due()
returns table (user_id uuid, media_id integer, data jsonb, lang text) language plpgsql security definer set search_path = public as $$
begin
  update push_state set last_tick = now() where id = 1 and last_tick < now() - interval '5 minutes';
  if not found then return; end if;
  return query
    select f.user_id, f.media_id, f.data, (select s.settings ->> 'titleLang' from user_settings s where s.user_id = f.user_id)
    from media_follows f
    where f.media_type = 'ANIME' and (f.data ->> 'n') ~ '^\d+$'
      and coalesce(f.data #>> '{media,nextAiringEpisode,airingAt}', '') ~ '^\d{1,11}$'
      and (f.data #>> '{media,nextAiringEpisode,airingAt}')::bigint <= extract(epoch from now())
      and coalesce(f.data #>> '{media,isAdult}', 'false') <> 'true'
      and exists (select 1 from push_subs p where p.user_id = f.user_id) and push_wanted(f.user_id, 'push_episodes')
    limit 2000;
end;
$$;
-- save where the show is now, and put "Episode 5 is out" in the bell (which sends it). The app looks at the same saved
-- spot, so it won't say it a second time.
create or replace function public.push_episode_out(who uuid, mid integer, old_n integer, now_data jsonb, txt text, title text, cover text)
returns boolean language plpgsql security definer set search_path = public as $$
begin
  update media_follows f set data = now_data where f.user_id = who and f.media_id = mid and (f.data ->> 'n') = old_n::text;
  if not found or txt is null then return false; end if;
  insert into notifications (user_id, kind, media_id, media_type, media_title, media_cover, text) values (who, 'media_episode', mid, 'ANIME', title, cover, txt);
  return true;
end;
$$;
create or replace function public.push_tick()
returns void language plpgsql security definer set search_path = public as $$
begin
  if exists (select 1 from push_subs p where push_wanted(p.user_id, 'push_episodes')) then perform push_call('{"tick": true}'::jsonb); end if;
end;
$$;

revoke execute on function public.push_kind(text), public.push_wanted(uuid, text), public.push_subscribe(text, text, text), public.push_unsubscribe(text),
  public.push_call(jsonb), public.push_notification(), public.push_claim(bigint), public.push_episodes_due(),
  public.push_episode_out(uuid, integer, integer, jsonb, text, text, text), public.push_tick() from public, anon, authenticated;
grant execute on function public.push_subscribe(text, text, text), public.push_unsubscribe(text) to authenticated;
grant execute on function public.push_claim(bigint), public.push_episodes_due(), public.push_episode_out(uuid, integer, integer, jsonb, text, text, text) to service_role;

-- (same name = the old one is replaced, never two)
select cron.schedule('anicoop-push-episodes', '*/15 * * * *', 'select public.push_tick()');

notify pgrst, 'reload schema';

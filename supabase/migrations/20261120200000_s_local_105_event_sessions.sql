-- S-local-105 (owner, 20 Nov 2026: "from the agenda is there any track about drone, dfr, docked drones, drone autonomy,
-- drone in public safety … we need the key speakers from these tracks"; approved: "run it for at least 150 events").
-- Agenda sessions about drones on an event edition, each from a saved agenda page with the words that show the topic,
-- and every speaker in them (agencies, partners, vendors, competitors) as the page names them. A speaker who is a person
-- in our app links to them; vendor and competitor speakers are only rows here (no account or person is created).
-- Research rows are written kept (page words, like speakers since 19 Nov 2026); a person can undo a session with a
-- reason, which undoes its speakers; an undone row is never added again (rule 4).

create table public.event_session (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.event_edition (id),
  title text not null check (length(trim(title)) between 2 and 500),
  track text check (track is null or length(trim(track)) between 1 and 300),
  session_date date,
  topics text[] not null check (
    cardinality(topics) >= 1
    and topics <@ array['drones', 'dfr', 'docked_drones', 'drone_autonomy', 'public_safety_drones', 'security_drones', 'counter_drone']::text[]
  ),
  source_item_id uuid not null references public.source_item (id),
  words text not null check (length(trim(words)) between 3 and 2000),
  review_status text not null default 'kept' check (review_status in ('pending', 'kept', 'undone')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (edition_id, title, source_item_id)
);
comment on table public.event_session is 'S-local-105: an agenda session about drones (drones, DFR, docked drones, drone autonomy, public-safety or security drones, counter-drone) on an event edition, with the saved agenda page and the words that show the topic.';
create index event_session_edition_idx on public.event_session (edition_id);
create index event_session_source_idx on public.event_session (source_item_id);
create trigger event_session_set_updated_at before update on public.event_session
  for each row execute function public.set_updated_at();

create table public.event_session_speaker (
  id uuid primary key default gen_random_uuid(),
  session_id uuid not null references public.event_session (id),
  full_name text not null check (length(trim(full_name)) between 2 and 200),
  title text check (title is null or length(trim(title)) between 1 and 300),
  organisation text check (organisation is null or length(trim(organisation)) between 1 and 300),
  role text not null check (role in ('speaker', 'panellist', 'moderator', 'chair')),
  person_id uuid references public.person (id),
  account_id uuid references public.account (id),
  source_item_id uuid not null references public.source_item (id),
  words text not null check (length(trim(words)) between 3 and 1000),
  review_status text not null default 'kept' check (review_status in ('pending', 'kept', 'undone')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  unique (session_id, full_name)
);
comment on table public.event_session_speaker is 'S-local-105: a speaker in an agenda session as the page names them (name, title, organisation, role). person_id / account_id only when they are in our app; vendor and competitor speakers are rows here only.';
create index event_session_speaker_session_idx on public.event_session_speaker (session_id);
create index event_session_speaker_person_idx on public.event_session_speaker (person_id) where person_id is not null;
create index event_session_speaker_account_idx on public.event_session_speaker (account_id) where account_id is not null;

alter table public.event_session enable row level security;
alter table public.event_session_speaker enable row level security;
revoke all on public.event_session, public.event_session_speaker from anon;
revoke insert, update, delete, truncate on public.event_session, public.event_session_speaker from authenticated;
grant select on public.event_session, public.event_session_speaker to authenticated;
create policy event_session_read on public.event_session for select to authenticated using ((select public.authorize('evidence.write')));
create policy event_session_speaker_read on public.event_session_speaker for select to authenticated using ((select public.authorize('evidence.write')));

-- add_event_session: idempotent on (edition, title, page); an undone session stays undone.
create or replace function public.add_event_session(
  p_edition_id uuid,
  p_title text,
  p_track text,
  p_topics text[],
  p_session_date date,
  p_source_item_id uuid,
  p_words text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  select id into v_id from public.event_session
   where edition_id = p_edition_id and title = trim(p_title) and source_item_id = p_source_item_id;
  if v_id is not null then
    return v_id;
  end if;
  insert into public.event_session (edition_id, title, track, session_date, topics, source_item_id, words)
  values (p_edition_id, trim(p_title), nullif(trim(p_track), ''), p_session_date,
          (select array_agg(distinct t order by t) from unnest(p_topics) t), p_source_item_id, trim(p_words))
  returning id into v_id;
  perform public.write_audit('event_session', v_id, null, null,
    jsonb_build_object('edition', p_edition_id, 'title', trim(p_title), 'track', nullif(trim(p_track), ''), 'topics', p_topics),
    case when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;
revoke execute on function public.add_event_session(uuid, text, text, text[], date, uuid, text) from public, anon;
grant execute on function public.add_event_session(uuid, text, text, text[], date, uuid, text) to authenticated, service_role;

-- add_session_speaker: idempotent on (session, name); never on an undone session.
create or replace function public.add_session_speaker(
  p_session_id uuid,
  p_full_name text,
  p_title text,
  p_organisation text,
  p_role text,
  p_person_id uuid,
  p_account_id uuid,
  p_source_item_id uuid,
  p_words text
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
begin
  perform public.require_permission('evidence.write');
  select review_status into v_status from public.event_session where id = p_session_id;
  if not found then
    raise exception 'session not found' using errcode = 'P0002';
  end if;
  if v_status = 'undone' then
    raise exception 'this session was undone' using errcode = 'P0001', hint = 'session_undone';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  if p_person_id is not null and not exists (select 1 from public.person where id = p_person_id and merged_into_id is null) then
    raise exception 'person not found' using errcode = 'P0002';
  end if;
  if p_account_id is not null and not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  select id into v_id from public.event_session_speaker where session_id = p_session_id and full_name = trim(p_full_name);
  if v_id is not null then
    return v_id;
  end if;
  insert into public.event_session_speaker (session_id, full_name, title, organisation, role, person_id, account_id, source_item_id, words)
  values (p_session_id, trim(p_full_name), nullif(trim(p_title), ''), nullif(trim(p_organisation), ''), p_role, p_person_id, p_account_id,
          p_source_item_id, trim(p_words))
  returning id into v_id;
  perform public.write_audit('event_session_speaker', v_id, null, null,
    jsonb_build_object('session', p_session_id, 'name', trim(p_full_name), 'organisation', nullif(trim(p_organisation), ''), 'role', p_role),
    case when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;
revoke execute on function public.add_session_speaker(uuid, text, text, text, text, uuid, uuid, uuid, text) from public, anon;
grant execute on function public.add_session_speaker(uuid, text, text, text, text, uuid, uuid, uuid, text) to authenticated, service_role;

-- undo_event_sessions: a person undoes sessions (and their speakers) with a reason; final.
create or replace function public.undo_event_sessions(p_session_ids uuid[], p_reason text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_ids uuid[] := coalesce(p_session_ids, '{}');
  v_reason text := nullif(trim(p_reason), '');
  r record;
  v_n integer := 0;
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person undoes sessions' using errcode = '42501';
  end if;
  if v_reason is null or length(v_reason) < 3 then
    raise exception 'undo needs a reason' using errcode = '22023';
  end if;
  if cardinality(v_ids) > 500 then
    raise exception 'at most 500 rows at a time' using errcode = '22023';
  end if;
  for r in update public.event_session set review_status = 'undone'
            where id = any (v_ids) and review_status <> 'undone' returning id, source_item_id loop
    perform public.write_audit('event_session', r.id, 'review_status', null, to_jsonb('undone'::text), 'ui', v_reason, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  update public.event_session_speaker set review_status = 'undone' where session_id = any (v_ids) and review_status <> 'undone';
  return v_n;
end;
$$;
revoke execute on function public.undo_event_sessions(uuid[], text) from public, anon;
grant execute on function public.undo_event_sessions(uuid[], text) to authenticated, service_role;

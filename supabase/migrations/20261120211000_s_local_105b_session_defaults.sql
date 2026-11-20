-- S-local-105b: optional arguments (track, date; title, organisation, person, account) get defaults, so a caller may
-- leave them out. Same bodies, same checks, same grants. Named calls are unchanged.

drop function public.add_event_session(uuid, text, text, text[], date, uuid, text);
drop function public.add_session_speaker(uuid, text, text, text, text, uuid, uuid, uuid, text);

create or replace function public.add_event_session(
  p_edition_id uuid,
  p_title text,
  p_topics text[],
  p_source_item_id uuid,
  p_words text,
  p_track text default null,
  p_session_date date default null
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
revoke execute on function public.add_event_session(uuid, text, text[], uuid, text, text, date) from public, anon;
grant execute on function public.add_event_session(uuid, text, text[], uuid, text, text, date) to authenticated, service_role;

create or replace function public.add_session_speaker(
  p_session_id uuid,
  p_full_name text,
  p_role text,
  p_source_item_id uuid,
  p_words text,
  p_title text default null,
  p_organisation text default null,
  p_person_id uuid default null,
  p_account_id uuid default null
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
revoke execute on function public.add_session_speaker(uuid, text, text, uuid, text, text, text, uuid, uuid) from public, anon;
grant execute on function public.add_session_speaker(uuid, text, text, uuid, text, text, text, uuid, uuid) to authenticated, service_role;

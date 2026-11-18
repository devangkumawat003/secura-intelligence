-- S-local-60 (approved by the owner 18 Nov 2026, "nice this is good go ahead", after the Events redesign
-- boards V10_* and the S-local-60 list in chat; docs/schema-changes.md). Manager brief, 18 Nov 2026:
-- DFR / SSP split on every events view, Attending Yes / Maybe / No on the card, and an event page with
-- venue, organiser email and the call for speakers (deadline + link).
--
-- 1. event_series.segments: which of our two markets the event is for, DFR and/or SSP. Set by a person.
-- 2. event_participation.decision gains 'maybe' (Attending: Yes = go, Maybe = maybe, No = no_go).
--    set_event_participation accepts it; signature unchanged.
-- 3. event_edition: venue, organiser_email (the organiser's published contact address, never a person's
--    private one, NFR-4), cfs_deadline, cfs_url (call for speakers).
-- 4. RPCs: set_series_segments, set_edition_details (evidence.write, audited), set_event_attending
--    (event.plan, audited; changes only the decision, keeps owner, budget and note).
-- Additive only: no existing RPC signature changes (the research loaders keep working).

-- ===========================================================================
-- 1. segments
-- ===========================================================================
alter table public.event_series
  add column segments text[] not null default '{}'
    check (segments <@ array['dfr', 'ssp']::text[]);
comment on column public.event_series.segments is 'S-local-60: our markets this event is for: dfr (drone first responder, public safety) and/or ssp (security service providers). Set by a person (set_series_segments). Empty = not set yet.';

-- ===========================================================================
-- 2. Attending: maybe
-- ===========================================================================
do $$
declare r record;
begin
  for r in select conname from pg_constraint
           where conrelid = 'public.event_participation'::regclass and contype = 'c'
             and pg_get_constraintdef(oid) like '%decision = ANY%' and pg_get_constraintdef(oid) like '%undecided%'
  loop
    execute format('alter table public.event_participation drop constraint %I', r.conname);
  end loop;
end $$;
alter table public.event_participation
  add constraint event_participation_decision_check check (decision in ('undecided', 'go', 'maybe', 'no_go'));

create or replace function public.set_event_participation(
  p_edition_id uuid,
  p_decision text,
  p_kind text default null,
  p_owner_user_id uuid default null,
  p_budget numeric default null,
  p_currency text default null,
  p_note text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
  v_new jsonb;
begin
  perform public.require_permission('event.plan');
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if p_decision is null or p_decision not in ('undecided', 'go', 'maybe', 'no_go') then
    raise exception 'decision must be undecided, go, maybe or no_go' using errcode = '22023', hint = 'decision';
  end if;
  if p_owner_user_id is not null and not exists (select 1 from public.app_user where id = p_owner_user_id and active) then
    raise exception 'owner not found' using errcode = 'P0002', hint = 'owner';
  end if;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_old from public.event_participation p where p.edition_id = p_edition_id for update;

  insert into public.event_participation as ep (edition_id, decision, kind, owner_user_id, budget, currency, note, decided_by, decided_at)
  values (p_edition_id, p_decision, nullif(p_kind, ''), p_owner_user_id, p_budget, nullif(upper(trim(p_currency)), ''),
          nullif(trim(p_note), ''),
          case when p_decision = 'undecided' then null else (select auth.uid()) end,
          case when p_decision = 'undecided' then null else now() end)
  on conflict (edition_id) do update
     set decision = excluded.decision, kind = excluded.kind, owner_user_id = excluded.owner_user_id,
         budget = excluded.budget, currency = excluded.currency, note = excluded.note,
         decided_by = case when excluded.decision = ep.decision then coalesce(ep.decided_by, excluded.decided_by) else excluded.decided_by end,
         decided_at = case when excluded.decision = ep.decision then coalesce(ep.decided_at, excluded.decided_at) else excluded.decided_at end
  returning id into v_id;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_new from public.event_participation p where p.id = v_id;
  perform public.write_audit('event_participation', v_id, null, v_old, v_new, 'ui', null, null);
  return v_id;
end;
$$;

-- ===========================================================================
-- 3. edition details
-- ===========================================================================
alter table public.event_edition
  add column venue text check (venue is null or length(trim(venue)) between 1 and 200),
  add column organiser_email text check (organiser_email is null or (length(organiser_email) <= 254 and organiser_email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$')),
  add column cfs_deadline date,
  add column cfs_url text check (cfs_url is null or cfs_url ~* '^https?://');
comment on column public.event_edition.organiser_email is 'S-local-60: the organiser''s published contact address (e.g. info@, speakers@). Never a person''s private address (NFR-4).';
comment on column public.event_edition.cfs_deadline is 'S-local-60: call for speakers closes on this day (as the event''s own page states).';
comment on column public.event_edition.cfs_url is 'S-local-60: the event''s own call-for-speakers page.';

-- ===========================================================================
-- 4. RPCs
-- ===========================================================================
create or replace function public.set_series_segments(p_series_id uuid, p_segments text[])
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_segs text[];
begin
  perform public.require_permission('evidence.write');
  select coalesce(array_agg(distinct s order by s), '{}') into v_segs from unnest(coalesce(p_segments, '{}')) s;
  if not (v_segs <@ array['dfr', 'ssp']::text[]) then
    raise exception 'segments are dfr and/or ssp' using errcode = '22023', hint = 'segments';
  end if;
  select jsonb_build_object('segments', segments) into v_old from public.event_series where id = p_series_id for update;
  if v_old is null then
    raise exception 'event not found' using errcode = 'P0002';
  end if;
  update public.event_series set segments = v_segs, updated_at = now() where id = p_series_id;
  perform public.write_audit('event_series', p_series_id, null, v_old, jsonb_build_object('segments', v_segs), 'ui', null, null);
end;
$$;
revoke execute on function public.set_series_segments(uuid, text[]) from public, anon;
grant execute on function public.set_series_segments(uuid, text[]) to authenticated, service_role;

create or replace function public.set_edition_details(
  p_edition_id uuid,
  p_venue text default null,
  p_organiser_email text default null,
  p_cfs_deadline date default null,
  p_cfs_url text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
begin
  perform public.require_permission('evidence.write');
  select jsonb_build_object('venue', venue, 'organiser_email', organiser_email, 'cfs_deadline', cfs_deadline, 'cfs_url', cfs_url)
    into v_old from public.event_edition where id = p_edition_id for update;
  if v_old is null then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  update public.event_edition
     set venue = nullif(trim(p_venue), ''),
         organiser_email = nullif(lower(trim(p_organiser_email)), ''),
         cfs_deadline = p_cfs_deadline,
         cfs_url = nullif(trim(p_cfs_url), ''),
         updated_at = now()
   where id = p_edition_id
  returning jsonb_build_object('venue', venue, 'organiser_email', organiser_email, 'cfs_deadline', cfs_deadline, 'cfs_url', cfs_url) into v_new;
  perform public.write_audit('event_edition', p_edition_id, null, v_old, v_new, 'ui', null, null);
end;
$$;
revoke execute on function public.set_edition_details(uuid, text, text, date, text) from public, anon;
grant execute on function public.set_edition_details(uuid, text, text, date, text) to authenticated, service_role;

-- Attending on the card: only the decision changes. No keeps kind 'not_attending'; Yes / Maybe drop it.
create or replace function public.set_event_attending(p_edition_id uuid, p_decision text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_old jsonb;
  v_new jsonb;
begin
  perform public.require_permission('event.plan');
  if p_decision is null or p_decision not in ('undecided', 'go', 'maybe', 'no_go') then
    raise exception 'decision must be undecided, go, maybe or no_go' using errcode = '22023', hint = 'decision';
  end if;
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_old from public.event_participation p where p.edition_id = p_edition_id for update;

  insert into public.event_participation as ep (edition_id, decision, kind, decided_by, decided_at)
  values (p_edition_id, p_decision,
          case when p_decision = 'no_go' then 'not_attending' else null end,
          case when p_decision = 'undecided' then null else (select auth.uid()) end,
          case when p_decision = 'undecided' then null else now() end)
  on conflict (edition_id) do update
     set decision = excluded.decision,
         kind = case when excluded.decision = 'no_go' then 'not_attending'
                     when ep.kind = 'not_attending' then null
                     else ep.kind end,
         decided_by = case when excluded.decision = ep.decision then ep.decided_by else excluded.decided_by end,
         decided_at = case when excluded.decision = ep.decision then ep.decided_at else excluded.decided_at end
  returning id into v_id;

  select to_jsonb(p) - 'id' - 'created_at' - 'updated_at' into v_new from public.event_participation p where p.id = v_id;
  perform public.write_audit('event_participation', v_id, null, v_old, v_new, 'ui', null, null);
  return v_id;
end;
$$;
revoke execute on function public.set_event_attending(uuid, text) from public, anon;
grant execute on function public.set_event_attending(uuid, text) to authenticated, service_role;

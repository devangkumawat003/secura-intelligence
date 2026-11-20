-- S-local-108 (owner, 20 Nov 2026: "Keep track of cadence of each event"; "is there any track on agenda about drones,
-- DFR, drone autonomy, docked drones"; approved: "yes approved go ahead").
--   1. An event series' cadence with its proof: the saved page and its words (basis 'words'), or the edition years on
--      the organiser's page (basis 'editions'). Null basis = the old create-time default, shown as not proven.
--      A cadence set by a person is not overwritten by the Auto-accept job (precedence ladder 2).
--   2. One programme check per edition: published or not, and how many drone sessions were found when it was read
--      (zero included), so "No drone sessions" differs from "Not checked".
-- Writes only through the two RPCs (evidence.write, audited).

-- 1. Cadence with its proof ---------------------------------------------------------------------------------------
alter table public.event_series
  add column cadence_basis text check (cadence_basis is null or cadence_basis in ('words', 'editions')),
  add column cadence_source_item_id uuid references public.source_item (id),
  add column cadence_words text,
  add column cadence_set_by uuid references public.app_user (id),
  add column cadence_set_at timestamptz;
alter table public.event_series add constraint event_series_cadence_proof_check
  check (cadence_basis is null or (cadence_source_item_id is not null and length(trim(coalesce(cadence_words, ''))) >= 3));
comment on column public.event_series.cadence_basis is 'S-local-108: how the cadence is proven: words (the page states it) or editions (the page lists the edition years). Null = the create-time default, not proven.';

create or replace function public.set_series_cadence(
  p_series_id uuid,
  p_cadence text,
  p_basis text,
  p_source_item_id uuid,
  p_words text,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_set_by uuid;
  v_set_by_job boolean;
begin
  perform public.require_permission('evidence.write');
  if p_cadence is null or p_cadence not in ('annual', 'biennial', 'irregular', 'one_off') then
    raise exception 'cadence must be annual, biennial, irregular or one_off' using errcode = '22023';
  end if;
  if p_basis is null or p_basis not in ('words', 'editions') then
    raise exception 'basis must be words or editions' using errcode = '22023';
  end if;
  if p_source_item_id is null or length(trim(coalesce(p_words, ''))) < 3 then
    raise exception 'give the saved page and the words that show it' using errcode = '22023', hint = 'proof';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  select jsonb_build_object('cadence', cadence, 'basis', cadence_basis, 'source_item_id', cadence_source_item_id, 'words', cadence_words), cadence_set_by
    into v_old, v_set_by from public.event_series where id = p_series_id for update;
  if v_old is null then
    raise exception 'event not found' using errcode = 'P0002';
  end if;
  -- A person's cadence stands until a person changes it.
  select coalesce(lower(u.email) = public.auto_accept_email(), false) into v_set_by_job from public.app_user u where u.id = v_set_by;
  if public.is_auto_accept_user() and v_set_by is not null and not coalesce(v_set_by_job, false) then
    return;
  end if;
  update public.event_series
     set cadence = p_cadence,
         cadence_basis = p_basis,
         cadence_source_item_id = p_source_item_id,
         cadence_words = trim(p_words),
         cadence_set_by = auth.uid(),
         cadence_set_at = now(),
         updated_at = now()
   where id = p_series_id;
  perform public.write_audit('event_series', p_series_id, 'cadence', v_old,
    jsonb_build_object('cadence', p_cadence, 'basis', p_basis, 'source_item_id', p_source_item_id, 'words', trim(p_words)),
    'ui', p_reason, p_source_item_id);
end;
$$;
revoke execute on function public.set_series_cadence(uuid, text, text, uuid, text, text) from public, anon;
grant execute on function public.set_series_cadence(uuid, text, text, uuid, text, text) to authenticated, service_role;

-- 2. Programme check per edition -----------------------------------------------------------------------------------
create table public.event_agenda_check (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null unique references public.event_edition (id),
  published boolean not null,
  drone_sessions integer check (drone_sessions is null or drone_sessions >= 0),
  source_item_id uuid references public.source_item (id),
  note text check (note is null or length(trim(note)) between 1 and 1000),
  checked_by uuid default auth.uid() references public.app_user (id),
  checked_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  -- A published programme was read from a saved page and has a count.
  check (not published or (source_item_id is not null and drone_sessions is not null)),
  check (published or drone_sessions is null)
);
comment on table public.event_agenda_check is 'S-local-108: the programme of an edition was checked: published (with the saved programme page and the drone sessions found, zero included) or not published yet. No row = not checked.';
create index event_agenda_check_source_idx on public.event_agenda_check (source_item_id) where source_item_id is not null;
create trigger event_agenda_check_set_updated_at before update on public.event_agenda_check
  for each row execute function public.set_updated_at();
alter table public.event_agenda_check enable row level security;
revoke all on public.event_agenda_check from anon;
revoke insert, update, delete, truncate on public.event_agenda_check from authenticated;
grant select on public.event_agenda_check to authenticated;
create policy event_agenda_check_read on public.event_agenda_check for select to authenticated using ((select public.authorize('evidence.write')));

create or replace function public.set_agenda_check(
  p_edition_id uuid,
  p_published boolean,
  p_drone_sessions integer default null,
  p_source_item_id uuid default null,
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
begin
  perform public.require_permission('evidence.write');
  if p_published is null then
    raise exception 'say whether the programme is published' using errcode = '22023';
  end if;
  if p_published and (p_source_item_id is null or p_drone_sessions is null or p_drone_sessions < 0) then
    raise exception 'a published programme needs its saved page and the drone sessions found' using errcode = '22023', hint = 'proof';
  end if;
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if p_source_item_id is not null and not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  select jsonb_build_object('published', published, 'drone_sessions', drone_sessions, 'source_item_id', source_item_id, 'note', note)
    into v_old from public.event_agenda_check where edition_id = p_edition_id for update;
  insert into public.event_agenda_check (edition_id, published, drone_sessions, source_item_id, note, checked_by, checked_at)
  values (p_edition_id, p_published, case when p_published then p_drone_sessions end, p_source_item_id, nullif(trim(coalesce(p_note, '')), ''), auth.uid(), now())
  on conflict (edition_id) do update
     set published = excluded.published,
         drone_sessions = excluded.drone_sessions,
         source_item_id = excluded.source_item_id,
         note = excluded.note,
         checked_by = excluded.checked_by,
         checked_at = excluded.checked_at
  returning id into v_id;
  perform public.write_audit('event_agenda_check', v_id, 'agenda_check', v_old,
    jsonb_build_object('published', p_published, 'drone_sessions', p_drone_sessions, 'source_item_id', p_source_item_id, 'note', p_note),
    'ui', null, p_source_item_id);
  return v_id;
end;
$$;
revoke execute on function public.set_agenda_check(uuid, boolean, integer, uuid, text) from public, anon;
grant execute on function public.set_agenda_check(uuid, boolean, integer, uuid, text) to authenticated, service_role;

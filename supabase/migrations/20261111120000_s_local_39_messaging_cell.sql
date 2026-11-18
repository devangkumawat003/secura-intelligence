-- S-local-39 (approved by the owner 10 Nov 2026, docs/schema-changes.md), the `messaging_cell` part,
-- built in V7-5c (docs/build-phases.md): the Messaging matrix on /markets/messaging.
-- One cell per country x segment (police | fire | other) naming the outreach playbook to lead with.
-- Code suggests a playbook from data (markets/rules/messaging-suggest.ts, never AI); a person
-- confirms the suggestion or picks a playbook by hand. Nothing is set automatically: only these
-- two audited RPCs write a cell, and only for a signed-in person with `outreach.write`
-- (member, approver, admin; the board names no stricter role).

create table public.messaging_cell (
  id uuid primary key default gen_random_uuid(),
  country text not null references public.country (iso2),
  segment text not null check (segment in ('police', 'fire', 'other')),
  playbook_id uuid references public.outreach_playbook (id),
  suggested_playbook_id uuid references public.outreach_playbook (id),
  suggested_by text check (suggested_by is null or suggested_by = 'code'),
  suggestion_reason text check (suggestion_reason is null or length(suggestion_reason) <= 500),
  confirmed_by uuid references public.app_user (id),
  confirmed_at timestamptz,
  note text check (note is null or length(note) <= 1000),
  updated_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (country, segment),
  -- A confirmed cell names its playbook and who confirmed it.
  check ((confirmed_by is null) = (confirmed_at is null)),
  check (confirmed_by is null or playbook_id is not null)
);
comment on table public.messaging_cell is
  'S-local-39 (V7-5c): which outreach playbook to lead with per country and segment. Code suggests (suggested_by = code), a person confirms.';
create trigger messaging_cell_set_updated_at before update on public.messaging_cell for each row execute function public.set_updated_at();

alter table public.messaging_cell enable row level security;
revoke all on public.messaging_cell from anon;
revoke insert, update, delete, truncate on public.messaging_cell from authenticated;
grant select on public.messaging_cell to authenticated;
create policy messaging_cell_read on public.messaging_cell for select to authenticated using (true);

-- Pick a playbook for a cell by hand (a person's choice counts as confirmed by that person).
-- p_playbook_id null clears the cell back to "Not set yet" (the code suggestion shows again).
create or replace function public.set_messaging_cell(p_country text, p_segment text, p_playbook_id uuid, p_note text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.messaging_cell;
  v_id uuid;
  v_note text := nullif(btrim(coalesce(p_note, '')), '');
begin
  perform public.require_permission('outreach.write');
  if p_segment is null or p_segment not in ('police', 'fire', 'other') then
    raise exception 'segment must be police, fire or other' using errcode = '22023';
  end if;
  if not exists (select 1 from public.country where iso2 = p_country) then
    raise exception 'Unknown country %', p_country using errcode = 'P0002';
  end if;
  if p_playbook_id is not null and not exists (select 1 from public.outreach_playbook where id = p_playbook_id and archived_at is null) then
    raise exception 'playbook not found' using errcode = 'P0002';
  end if;
  select * into v_old from public.messaging_cell where country = p_country and segment = p_segment for update;
  insert into public.messaging_cell (country, segment, playbook_id, suggested_playbook_id, suggested_by, suggestion_reason, confirmed_by, confirmed_at, note, updated_by)
  values (p_country, p_segment, p_playbook_id, null, null, null,
          case when p_playbook_id is null then null else (select auth.uid()) end,
          case when p_playbook_id is null then null else now() end,
          v_note, (select auth.uid()))
  on conflict (country, segment) do update
     set playbook_id = excluded.playbook_id,
         suggested_playbook_id = null,
         suggested_by = null,
         suggestion_reason = null,
         confirmed_by = excluded.confirmed_by,
         confirmed_at = excluded.confirmed_at,
         note = excluded.note,
         updated_by = excluded.updated_by
  returning id into v_id;
  perform public.write_audit('messaging_cell', v_id, 'playbook_id',
    case when v_old.id is null then null else jsonb_build_object('playbook_id', v_old.playbook_id, 'note', v_old.note) end,
    jsonb_build_object('country', p_country, 'segment', p_segment, 'playbook_id', p_playbook_id, 'note', v_note, 'set_by_hand', true),
    'ui', null, null);
  return v_id;
end;
$$;

-- Confirm the code's suggestion for a cell: stores the playbook with the suggestion's reason.
-- The app recomputes the suggestion server-side and passes only the playbook the code suggested.
create or replace function public.confirm_messaging_cell(p_country text, p_segment text, p_playbook_id uuid, p_reason text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.messaging_cell;
  v_id uuid;
begin
  perform public.require_permission('outreach.write');
  if p_segment is null or p_segment not in ('police', 'fire', 'other') then
    raise exception 'segment must be police, fire or other' using errcode = '22023';
  end if;
  if not exists (select 1 from public.country where iso2 = p_country) then
    raise exception 'Unknown country %', p_country using errcode = 'P0002';
  end if;
  if p_playbook_id is null or not exists (select 1 from public.outreach_playbook where id = p_playbook_id and archived_at is null) then
    raise exception 'playbook not found' using errcode = 'P0002';
  end if;
  if length(btrim(coalesce(p_reason, ''))) = 0 then
    raise exception 'A reason is needed' using errcode = '22023';
  end if;
  select * into v_old from public.messaging_cell where country = p_country and segment = p_segment for update;
  insert into public.messaging_cell (country, segment, playbook_id, suggested_playbook_id, suggested_by, suggestion_reason, confirmed_by, confirmed_at, note, updated_by)
  values (p_country, p_segment, p_playbook_id, p_playbook_id, 'code', left(btrim(p_reason), 500), (select auth.uid()), now(), null, (select auth.uid()))
  on conflict (country, segment) do update
     set playbook_id = excluded.playbook_id,
         suggested_playbook_id = excluded.suggested_playbook_id,
         suggested_by = 'code',
         suggestion_reason = excluded.suggestion_reason,
         confirmed_by = excluded.confirmed_by,
         confirmed_at = excluded.confirmed_at,
         updated_by = excluded.updated_by
  returning id into v_id;
  perform public.write_audit('messaging_cell', v_id, 'confirmed_by',
    case when v_old.id is null then null else jsonb_build_object('playbook_id', v_old.playbook_id, 'confirmed_by', v_old.confirmed_by) end,
    jsonb_build_object('country', p_country, 'segment', p_segment, 'playbook_id', p_playbook_id, 'suggested_by', 'code'),
    'ui', left(btrim(p_reason), 500), null);
  return v_id;
end;
$$;

revoke execute on function public.set_messaging_cell(text, text, uuid, text) from public, anon;
grant execute on function public.set_messaging_cell(text, text, uuid, text) to authenticated;
revoke execute on function public.confirm_messaging_cell(text, text, uuid, text) from public, anon;
grant execute on function public.confirm_messaging_cell(text, text, uuid, text) to authenticated;

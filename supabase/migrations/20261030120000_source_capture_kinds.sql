-- S-local-11 (approved 30 Oct 2026): sources that are not web pages.
-- An event (and later a fact) can come from pasted text, an uploaded file or a
-- team note, so every record still has a trail a person can open.
-- Non-web items keep url NOT NULL with an internal address
-- `secura://<kind>/<content_hash>`, so the natural key (normalized_url,
-- content_hash) and the "same text twice = same item" rule still hold.
-- Team notes are always Weak (FR-SIG rule 9.1: they never confirm on their own);
-- an approver can still set a fact Proven by hand (confidence_override).

alter table public.source_item
  add column capture_kind text not null default 'web'
    check (capture_kind in ('web', 'pasted_text', 'file', 'team_note')),
  add column captured_from text check (captured_from is null or length(captured_from) <= 300),
  add column file_path text,
  add column file_type text check (file_type is null or file_type in (
    'application/pdf',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'image/png', 'image/jpeg', 'text/plain')),
  add column written_by uuid references public.app_user (id);

alter table public.source_item
  add constraint source_item_capture_url check (
    (capture_kind = 'web') = (url !~ '^secura://')),
  add constraint source_item_team_note_weak check (
    capture_kind <> 'team_note' or (tier = 'weak' and written_by is not null and not is_primary_publisher)),
  add constraint source_item_file_path check (
    (capture_kind = 'file') = (file_path is not null and file_type is not null));

comment on column public.source_item.capture_kind is
  'How the text was captured: web (fetched page), pasted_text, file (original in snapshots/files/), team_note (written by a team member). S-local-11.';

-- The new columns are as immutable as the rest of the item.
create or replace function public.source_item_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if (new.url, new.normalized_url, new.content_hash, new.snapshot_path, new.tier,
        new.source_id, new.supersedes_item_id, new.fetched_at, new.publish_date, new.title, new.publisher, new.language,
        new.capture_kind, new.captured_from, new.file_path, new.file_type, new.written_by)
       is distinct from
       (old.url, old.normalized_url, old.content_hash, old.snapshot_path, old.tier,
        old.source_id, old.supersedes_item_id, old.fetched_at, old.publish_date, old.title, old.publisher, old.language,
        old.capture_kind, old.captured_from, old.file_path, old.file_type, old.written_by) then
      raise exception 'source_item is immutable; a changed page is a new item (supersedes_item_id)'
        using errcode = 'P0001';
    end if;
  end if;

  if new.origin_item_id is not null then
    if exists (select 1 from public.source_item t where t.id = new.origin_item_id and t.origin_item_id is not null) then
      raise exception 'origin must be the root original, not a copy of another page'
        using errcode = 'P0001';
    end if;
    if exists (select 1 from public.source_item c where c.origin_item_id = new.id) then
      raise exception 'other pages copy this item; mark them against the root instead'
        using errcode = 'P0001';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

-- add_source_item v2: same behaviour for web pages, plus the capture kinds.
drop function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean);

create or replace function public.add_source_item(
  p_url text,
  p_normalized_url text,
  p_content_hash text,
  p_tier text,
  p_snapshot_path text default null,
  p_title text default null,
  p_publisher text default null,
  p_publish_date date default null,
  p_language text default null,
  p_source_id uuid default null,
  p_is_primary_publisher boolean default false,
  p_capture_kind text default 'web',
  p_captured_from text default null,
  p_file_path text default null,
  p_file_type text default null
)
returns table (item_id uuid, created boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_existing uuid;
  v_previous uuid;
  v_id uuid;
  v_kind text := coalesce(p_capture_kind, 'web');
  v_tier text := p_tier;
  v_primary boolean := coalesce(p_is_primary_publisher, false);
  v_writer uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if v_kind <> 'web' and p_url <> format('secura://%s/%s', v_kind, p_content_hash) then
    raise exception 'a % source must use its internal address', v_kind using errcode = '22023';
  end if;
  if v_kind = 'team_note' then
    -- A team note never confirms on its own (S-local-11): always Weak, written by the caller.
    v_tier := 'weak';
    v_primary := false;
    v_writer := (select auth.uid());
    if v_writer is null then
      raise exception 'a team note needs a signed-in author' using errcode = '42501';
    end if;
  end if;

  select si.id into v_existing
  from public.source_item si
  where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
  if v_existing is not null then
    return query select v_existing, false;
    return;
  end if;

  if v_kind = 'web' then
    select si.id into v_previous
    from public.source_item si
    where si.normalized_url = p_normalized_url
    order by si.fetched_at desc
    limit 1;
  end if;

  insert into public.source_item (
    source_id, url, normalized_url, title, publisher, publish_date, language, tier,
    is_primary_publisher, supersedes_item_id, content_hash, snapshot_path,
    capture_kind, captured_from, file_path, file_type, written_by)
  values (
    p_source_id, p_url, p_normalized_url, p_title, p_publisher, p_publish_date, p_language, v_tier,
    v_primary, v_previous, p_content_hash, p_snapshot_path,
    v_kind, nullif(trim(p_captured_from), ''), p_file_path, p_file_type, v_writer)
  on conflict (normalized_url, content_hash) do nothing
  returning id into v_id;

  if v_id is null then -- lost a race with an identical insert
    select si.id into v_id from public.source_item si
    where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
    return query select v_id, false;
    return;
  end if;

  perform public.write_audit('source_item', v_id, null, null,
    jsonb_build_object('url', p_url, 'tier', v_tier, 'supersedes', v_previous, 'capture_kind', v_kind),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

revoke execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text) from public, anon;
grant execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text) to authenticated, service_role;

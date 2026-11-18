-- S-local-53 (approved by the owner 18 Nov 2026): images and video. Owner decision 24.
-- Owner modules: evidence (source_item, page_media, the media bucket), extraction (ai_run / ai_switch /
-- prompt_version step `vision`, v_ai_reader_queue, rule_version `media`).
--
-- What it adds:
--   1. source_item.capture_kind gains 'image' and 'video'; source_item.parent_item_id (the page or video an image
--      or frame came from; the page an embedded video was found on). An image needs a parent, a stored file and the
--      key secura://image/<content_hash>. Images and videos keep their public address as url.
--   2. add_source_item v4: p_parent_item_id. An image takes its parent's ORIGIN ROOT (coalesce(origin, id)) as its
--      origin (derivation 'summary': a written description of part of that publication), its tier and its
--      primary-publisher flag, so it never counts as a second origin under rule 9.1. A video is its own publication
--      (its own origin), checked against website blocks like a web page, and supersedes an earlier item at its
--      address (e.g. the same YouTube address saved before as a web page).
--   3. set_item_origin v2: moving a page's origin moves its images with it (the G.4 trigger would otherwise refuse:
--      "other pages copy this item"); an image's own origin cannot be set by hand.
--   4. page_media: the candidate images and videos found on a saved page, waiting for the media step. RLS: read with
--      evidence.write, nothing for anon; writes only through record_page_media / set_page_media_status (security
--      definer, authorize, audited).
--   5. Storage bucket `media` (private; same policies as `snapshots`) for kept images and video frames.
--   6. Step `vision` in ai_run / prompt_version CHECKs, and its ai_switch row, created OFF.
--   7. rule_version `media` (limits per page; defaults mirrored in evidence/rules/media.ts mediaParamsSchema).
--   8. v_ai_reader_queue reads `video` items and never `image` items (S-local-52's pre-read exclusion kept);
--      v_unread_pages and v_saved_pages leave image items out (they are part of their page, not pages to read).
--
-- With the `vision` switch off (as created here) nothing changes for any page: no media rows are recorded, no video
-- page is read as a video, the reader gets no images. The app code checks the switch row itself: a missing row is OFF.

-- ===========================================================================================================
-- 1. source_item: kinds, parent, checks
-- ===========================================================================================================
alter table public.source_item drop constraint source_item_capture_kind_check;
alter table public.source_item add constraint source_item_capture_kind_check
  check (capture_kind in ('web', 'pasted_text', 'file', 'team_note', 'crm', 'image', 'video'));
comment on column public.source_item.capture_kind is
  'web | pasted_text | file | team_note | crm | image | video. pasted_text, file, team_note and crm use secura://<kind>/<hash> (S-local-11, P6c). image = a kept photo or video frame (file in bucket media, text = its description, key secura://image/<hash>); video = a video page (text = title, description, transcript). S-local-53.';

alter table public.source_item add column parent_item_id uuid references public.source_item (id);
create index source_item_parent_idx on public.source_item (parent_item_id) where parent_item_id is not null;
comment on column public.source_item.parent_item_id is
  'S-local-53: the page or video an image or frame came from (required for image), or the page an embedded video was found on. Lineage only; origin (rule 9.1) is origin_item_id.';

alter table public.source_item drop constraint source_item_capture_url;
alter table public.source_item add constraint source_item_capture_url check (
  (capture_kind in ('web', 'image', 'video')) = (url !~ '^secura://'));

alter table public.source_item drop constraint source_item_file_path;
alter table public.source_item add constraint source_item_file_path check (
  (capture_kind in ('file', 'image')) = (file_path is not null and file_type is not null));

alter table public.source_item drop constraint if exists source_item_file_type_check;
alter table public.source_item add constraint source_item_file_type_check check (file_type is null or file_type in (
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'image/png', 'image/jpeg', 'image/webp', 'image/gif', 'text/plain'));

alter table public.source_item add constraint source_item_image_parent check (
  capture_kind <> 'image'
  or (parent_item_id is not null and file_path is not null and normalized_url = 'secura://image/' || content_hash and origin_item_id is not null));
alter table public.source_item add constraint source_item_parent_not_self check (parent_item_id is null or parent_item_id <> id);

-- G.4 guard: parent_item_id joins the columns that never change.
create or replace function public.source_item_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if (new.url, new.normalized_url, new.content_hash, new.snapshot_path, new.tier,
        new.source_id, new.supersedes_item_id, new.fetched_at, new.publish_date, new.title, new.publisher, new.language,
        new.capture_kind, new.captured_from, new.file_path, new.file_type, new.written_by, new.parent_item_id)
       is distinct from
       (old.url, old.normalized_url, old.content_hash, old.snapshot_path, old.tier,
        old.source_id, old.supersedes_item_id, old.fetched_at, old.publish_date, old.title, old.publisher, old.language,
        old.capture_kind, old.captured_from, old.file_path, old.file_type, old.written_by, old.parent_item_id) then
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

-- ===========================================================================================================
-- 2. add_source_item v4: + p_parent_item_id; image and video kinds
-- ===========================================================================================================
drop function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text);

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
  p_file_type text default null,
  p_parent_item_id uuid default null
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
  v_block uuid;
  v_strength text;
  v_parent public.source_item;
  v_origin uuid;
  v_derivation text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if v_kind not in ('web', 'image', 'video') and p_url <> format('secura://%s/%s', v_kind, p_content_hash) then
    raise exception 'a % source must use its internal address', v_kind using errcode = '22023';
  end if;
  if v_kind in ('image', 'video') and p_url !~ '^https?://' then
    raise exception 'an image or video keeps its public address' using errcode = '22023';
  end if;
  if v_kind = 'team_note' then
    v_tier := 'weak';
    v_primary := false;
    v_writer := (select auth.uid());
    if v_writer is null then
      raise exception 'a team note needs a signed-in author' using errcode = '42501';
    end if;
  end if;

  if p_parent_item_id is not null then
    select * into v_parent from public.source_item si where si.id = p_parent_item_id;
    if not found then
      raise exception 'the parent page was not found' using errcode = 'P0002';
    end if;
    if v_parent.capture_kind = 'image' then
      raise exception 'an image cannot be a parent' using errcode = '22023';
    end if;
    if v_kind not in ('image', 'video') then
      raise exception 'only an image or a video has a parent page' using errcode = '22023';
    end if;
  end if;

  if v_kind = 'image' then
    if p_parent_item_id is null or p_file_path is null or p_file_type is null then
      raise exception 'an image needs its page and its stored file' using errcode = '22023';
    end if;
    if p_normalized_url <> format('secura://image/%s', p_content_hash) then
      raise exception 'an image is keyed by secura://image/<content hash>' using errcode = '22023';
    end if;
    -- Rule 9.1: an image is part of its page's publication, never a second origin.
    v_tier := v_parent.tier;
    v_primary := v_parent.is_primary_publisher;
    v_origin := coalesce(v_parent.origin_item_id, v_parent.id);
    v_derivation := 'summary';
  end if;

  select si.id into v_existing
  from public.source_item si
  where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
  if v_existing is not null then
    return query select v_existing, false;
    return;
  end if;

  if v_kind in ('web', 'video') then
    select fb.block_id, fb.strength into v_block, v_strength from public.find_website_block(p_url) fb;
    if v_strength = 'never' then
      perform public.block_hit_count(v_block);
      raise exception 'this website is set to Never' using errcode = 'P0001', hint = 'website_never';
    end if;
    select si.id into v_previous
    from public.source_item si
    where si.normalized_url = p_normalized_url
    order by si.fetched_at desc
    limit 1;
  end if;

  insert into public.source_item (
    source_id, url, normalized_url, title, publisher, publish_date, language, tier,
    is_primary_publisher, supersedes_item_id, content_hash, snapshot_path,
    capture_kind, captured_from, file_path, file_type, written_by,
    parent_item_id, origin_item_id, derivation)
  values (
    p_source_id, p_url, p_normalized_url, p_title, p_publisher, p_publish_date, p_language, v_tier,
    v_primary, v_previous, p_content_hash, p_snapshot_path,
    v_kind, nullif(trim(p_captured_from), ''), p_file_path, p_file_type, v_writer,
    p_parent_item_id, v_origin, v_derivation)
  on conflict (normalized_url, content_hash) do nothing
  returning id into v_id;

  if v_id is null then
    select si.id into v_id from public.source_item si
    where si.normalized_url = p_normalized_url and si.content_hash = p_content_hash;
    return query select v_id, false;
    return;
  end if;

  if v_block is not null then
    perform public.block_hit_count(v_block);
    insert into public.block_hit (block_id, source_item_id, raw_text, origin)
    values (v_block, v_id, coalesce(p_title, p_url), case when public.is_service_role() then 'collector' else 'ui' end);
  end if;

  perform public.write_audit('source_item', v_id, null, null,
    jsonb_build_object('url', p_url, 'tier', v_tier, 'supersedes', v_previous, 'capture_kind', v_kind, 'parent', p_parent_item_id, 'origin', v_origin),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

revoke execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) from public, anon;
grant execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) to authenticated, service_role;

-- ===========================================================================================================
-- 3. set_item_origin v2: a page's images follow its origin
-- ===========================================================================================================
create or replace function public.set_item_origin(
  p_item_id uuid,
  p_origin_item_id uuid,
  p_derivation text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old uuid;
  v_kind text;
begin
  perform public.require_permission('evidence.write');
  select si.origin_item_id, si.capture_kind into v_old, v_kind from public.source_item si where si.id = p_item_id for update;
  if not found then
    raise exception 'source item not found' using errcode = 'P0002';
  end if;
  if v_kind = 'image' then
    raise exception 'an image''s origin follows its page; mark the page instead' using errcode = '22023';
  end if;

  if p_origin_item_id is not null then
    -- Images first (to the new root), so the G.4 trigger does not see them as copies of this item.
    update public.source_item
       set origin_item_id = p_origin_item_id
     where parent_item_id = p_item_id and capture_kind = 'image';
    update public.source_item
       set origin_item_id = p_origin_item_id,
           derivation = p_derivation
     where id = p_item_id;
  else
    update public.source_item
       set origin_item_id = null,
           derivation = null
     where id = p_item_id;
    update public.source_item
       set origin_item_id = p_item_id
     where parent_item_id = p_item_id and capture_kind = 'image';
  end if;
  perform public.write_audit('source_item', p_item_id, 'origin_item_id',
    to_jsonb(v_old), jsonb_build_object('origin', p_origin_item_id, 'derivation', p_derivation), 'ui', null, p_item_id);
end;
$$;

-- ===========================================================================================================
-- 4. page_media
-- ===========================================================================================================
create table public.page_media (
  id uuid primary key default gen_random_uuid(),
  source_item_id uuid not null references public.source_item (id),
  position smallint not null default 0,
  kind text not null check (kind in ('image', 'video')),
  url text not null check (url ~ '^https?://' and length(url) <= 2048),
  found_as text not null check (found_as in ('og', 'inline', 'embed', 'link', 'page')),
  caption text check (caption is null or length(caption) <= 300),
  status text not null default 'pending' check (status in ('pending', 'read', 'skipped', 'failed')),
  media_item_id uuid references public.source_item (id),
  reason text check (reason is null or length(reason) <= 300),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (source_item_id, url)
);
create index page_media_pending_idx on public.page_media (source_item_id, position) where status = 'pending';
create index page_media_media_item_idx on public.page_media (media_item_id) where media_item_id is not null;
comment on table public.page_media is
  'S-local-53: images (og:image, article images, video covers, YouTube thumbnails) and videos (YouTube, Vimeo, video files) found on a saved page, read by the media step before the page reader. found_as: og | inline | embed | link | page (the page is the video). media_item_id = the image or video item it became.';

alter table public.page_media enable row level security;
revoke all on public.page_media from anon;
revoke insert, update, delete, truncate on public.page_media from authenticated;
grant select on public.page_media to authenticated;
create policy page_media_read on public.page_media for select to authenticated using ((select public.authorize('evidence.write')));

-- Records a saved page's candidates (at most 30 per call, in the order given). Service role (feeds, the reading
-- job) or evidence.write (a person saving a page). Duplicates by address are ignored. Audited once per call.
create or replace function public.record_page_media(p_source_item_id uuid, p_media jsonb)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer := 0;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if jsonb_typeof(p_media) is distinct from 'array' then
    raise exception 'p_media must be a JSON array' using errcode = '22023';
  end if;
  if not exists (select 1 from public.source_item si where si.id = p_source_item_id and si.capture_kind <> 'image') then
    raise exception 'source item not found' using errcode = 'P0002';
  end if;

  insert into public.page_media (source_item_id, position, kind, url, found_as, caption)
  select p_source_item_id, e.n::smallint, e.m ->> 'kind', e.m ->> 'url', e.m ->> 'found_as', left(nullif(trim(e.m ->> 'caption'), ''), 300)
  from jsonb_array_elements(p_media) with ordinality as e(m, n)
  where e.m ->> 'kind' in ('image', 'video')
    and e.m ->> 'found_as' in ('og', 'inline', 'embed', 'link', 'page')
    and (e.m ->> 'url') ~ '^https?://'
    and length(e.m ->> 'url') <= 2048
  order by e.n
  limit 30
  on conflict (source_item_id, url) do nothing;
  get diagnostics v_n = row_count;

  if v_n > 0 then
    perform public.write_audit('source_item', p_source_item_id, 'page_media', null, jsonb_build_object('added', v_n),
      case when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  end if;
  return v_n;
end;
$$;

create or replace function public.set_page_media_status(p_id uuid, p_status text, p_reason text default null, p_media_item_id uuid default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old public.page_media;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_status not in ('read', 'skipped', 'failed') then
    raise exception 'status must be read, skipped or failed' using errcode = '22023';
  end if;
  select * into v_old from public.page_media pm where pm.id = p_id for update;
  if not found then
    raise exception 'media row not found' using errcode = 'P0002';
  end if;
  update public.page_media
     set status = p_status,
         reason = left(nullif(trim(p_reason), ''), 300),
         media_item_id = p_media_item_id,
         updated_at = now()
   where id = p_id;
  perform public.write_audit('page_media', p_id, 'status', to_jsonb(v_old.status),
    jsonb_build_object('status', p_status, 'media_item_id', p_media_item_id),
    case when public.is_service_role() then 'job' else 'ui' end, left(nullif(trim(p_reason), ''), 300), v_old.source_item_id);
end;
$$;

revoke execute on function public.record_page_media(uuid, jsonb) from public, anon;
grant execute on function public.record_page_media(uuid, jsonb) to authenticated, service_role;
revoke execute on function public.set_page_media_status(uuid, text, text, uuid) from public, anon;
grant execute on function public.set_page_media_status(uuid, text, text, uuid) to authenticated, service_role;

-- ===========================================================================================================
-- 5. Storage bucket `media` (private; members read and add, nobody overwrites; same policies as snapshots)
-- ===========================================================================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('media', 'media', false, 8388608, array['image/jpeg', 'image/png', 'image/webp', 'image/gif'])
on conflict (id) do nothing;

create policy media_read on storage.objects
  for select to authenticated
  using (bucket_id = 'media' and (select public.authorize('evidence.write')));

create policy media_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'media' and (select public.authorize('evidence.write')));

-- ===========================================================================================================
-- 6. AI step `vision` (one vision call per image or frame), switched OFF
-- ===========================================================================================================
alter table public.ai_run drop constraint if exists ai_run_step_check;
alter table public.ai_run add constraint ai_run_step_check check (step in (
  'reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate', 'chat',
  'signal_summary', 'contact_summary', 'country_summary', 'event_why_go', 'personal_fields', 'vision'));
alter table public.prompt_version drop constraint if exists prompt_version_step_check;
alter table public.prompt_version add constraint prompt_version_step_check check (step in (
  'reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate', 'chat',
  'signal_summary', 'contact_summary', 'country_summary', 'event_why_go', 'personal_fields', 'vision'));

insert into public.ai_switch (scope, key, enabled)
values ('step', 'vision', false)
on conflict (scope, key) do nothing;

-- ===========================================================================================================
-- 7. rule_version `media`: the media step's limits per page
-- ===========================================================================================================
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('media' = any (v_vals)) then
    v_vals := array_append(v_vals, 'media'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

insert into public.rule_version (rule, program, version, params, reason)
select 'media', 'dfr', coalesce(max(version), 0) + 1,
       jsonb_build_object(
         'maxImagesPerPage', 6, 'maxVisionCallsPerPage', 12, 'maxVideosPerPage', 1, 'framesPerVideo', 5,
         'minImageBytes', 15000, 'maxImageBytes', 8388608, 'maxVideoSeconds', 900, 'maxVideoBytes', 157286400,
         'videoTimeoutSeconds', 300, 'readVideoPages', true),
       'Owner, 18 Nov 2026: image and video reading for the radars; Dock Radar 2.0 limits (6 images kept per page, < 15 KB skipped, videos up to 15 minutes / 150 MB)'
  from public.rule_version where rule = 'media' and program = 'dfr';

-- ===========================================================================================================
-- 8. Views: the reader reads videos, never images; images are not pages to read or list
-- ===========================================================================================================
create or replace view public.v_ai_reader_queue
with (security_invoker = true) as
select si.id as source_item_id, si.url, si.title, si.tier, si.source_id, si.fetched_at, si.language
from public.source_item si
where si.capture_kind in ('web', 'pasted_text', 'file', 'video')
  and si.snapshot_path is not null
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and not exists (
    select 1 from public.ai_run r
    where r.source_item_id = si.id and r.step = 'reader'
      and (r.status in ('running', 'succeeded') or (r.status = 'skipped' and r.goal = 'pre-read check'))
  )
order by si.fetched_at asc;

comment on view public.v_ai_reader_queue is
  'P10a + S-local-52 + S-local-53: saved pages and videos the page reader has not read, oldest first; pages skipped by the pre-read check and image items (read as part of their page) are left out.';

create or replace view public.v_unread_pages
with (security_invoker = true) as
select si.id as source_item_id,
       si.title,
       si.url,
       si.publisher,
       si.publish_date,
       si.tier,
       si.fetched_at,
       si.language,
       h.feed_id,
       f.name as feed_name,
       h.account_hint_id,
       a.canonical_name as account_hint_name,
       t.word_sort,
       t.judge_score,
       t.judge_reason,
       t.readable,
       t.readable_note
from public.source_item si
left join public.page_triage t on t.source_item_id = si.id
left join lateral (
  select fh.feed_id, fh.account_hint_id from public.feed_hit fh where fh.source_item_id = si.id order by fh.found_at limit 1
) h on true
left join public.feed f on f.id = h.feed_id
left join public.account a on a.id = h.account_hint_id
where si.capture_kind <> 'image'
  and not exists (select 1 from public.mention m where m.source_item_id = si.id)
  and not exists (select 1 from public.claim_evidence e where e.source_item_id = si.id)
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and (t.source_item_id is null or (t.status = 'to_read' and t.word_sort <> 'noise'))
order by si.fetched_at desc;

create or replace view public.v_saved_pages
with (security_invoker = true) as
select si.id as source_item_id,
       si.title,
       si.url,
       si.publisher,
       si.publish_date,
       si.tier,
       si.fetched_at,
       si.language,
       si.is_primary_publisher,
       si.origin_item_id,
       si.derivation,
       (select count(*) from public.mention m where m.source_item_id = si.id) as mention_count,
       (select count(*) from public.claim_evidence e where e.source_item_id = si.id) as evidence_count
from public.source_item si
where si.capture_kind <> 'image'
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id);

notify pgrst, 'reload schema';

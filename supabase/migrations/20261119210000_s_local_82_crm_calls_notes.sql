-- S-local-82 (owner decision 19 Nov 2026, exception to decision 8): FlytForce call transcripts, meeting notes, call
-- interactions, deal notes and interaction logs are STRONG sources the page reader may read, for agency facts and job
-- roles only. Never emails (get_account_emails is never called), never CRM status, suppression or warm-path data.
-- Owner modules: evidence (source_item, add_source_item), crm (crm_record_item, save_crm_record), extraction
-- (v_ai_reader_queue). Pre-approved for dev with the remediation plan.
--
-- 1. source_item.capture_kind gains 'crm_call' (meetings, call transcripts, call interactions) and 'crm_note' (deal
--    notes, interaction logs, deal comments). CHECK: these are Strong, not "the agency's own page", unsigned, and keep
--    the internal address secura://crm-call/<record id> | secura://crm-note/<record id> as url and normalized_url.
--    The old 'crm' carrier rows are unchanged (Weak, out of proof, never read by the AI, never indexed).
-- 2. add_source_item v8 = v7 (S-local-81) + the two kinds: the address is the record's (so an edited record is a new
--    version with supersedes_item_id, like a web page); the tier is always Strong; no website block, no copy link.
-- 3. crm_record_item: which CRM record (system, kind, id, company, deal) a saved item is, for which account (the
--    account the CRM company is linked to in crm_link). The account hint and the sync's memory of what it saved.
-- 4. save_crm_record(...): service role only. Checks the company is linked to the account in crm_link, then
--    add_source_item, then crm_record_item. Idempotent on (address, content hash).
-- 5. v_ai_reader_queue: the two kinds are read like other pages.
-- 6. job_switch 'crm_calls' (default ON, owner 19 Nov 2026).

-- 1. ---------------------------------------------------------------------------------------------------------------
alter table public.source_item drop constraint source_item_capture_kind_check;
alter table public.source_item add constraint source_item_capture_kind_check
  check (capture_kind in ('web', 'pasted_text', 'file', 'team_note', 'crm', 'image', 'video', 'crm_call', 'crm_note'));
comment on column public.source_item.capture_kind is
  'web | pasted_text | file | team_note | crm (S-local-11) | image | video (S-local-53) | crm_call | crm_note (S-local-82: FlytForce calls / meetings and deal notes, Strong).';

alter table public.source_item add constraint source_item_crm_record_strong check (
  capture_kind not in ('crm_call', 'crm_note')
  or (tier = 'strong'
      and not is_primary_publisher
      and written_by is null
      and normalized_url = url
      and url ~ ('^secura://' || replace(capture_kind, '_', '-') || '/[A-Za-z0-9_:.-]{1,128}$')));
comment on constraint source_item_crm_record_strong on public.source_item is
  'S-local-82 (owner, 19 Nov 2026): a FlytForce call or note is Strong, never Primary, unsigned, at secura://crm-call|crm-note/<record id>.';

-- 2. ---------------------------------------------------------------------------------------------------------------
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
  v_tier_reason text := 'requested';
  v_primary boolean := coalesce(p_is_primary_publisher, false);
  v_writer uuid;
  v_block uuid;
  v_strength text;
  v_parent public.source_item;
  v_origin uuid;
  v_derivation text;
  v_origin_why text;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if v_kind in ('crm_call', 'crm_note') then
    -- S-local-82: a CRM record keeps its own address (one per record id), so an edited record is a new version.
    if p_url !~ ('^secura://' || replace(v_kind, '_', '-') || '/[A-Za-z0-9_:.-]{1,128}$') or p_normalized_url <> p_url then
      raise exception 'a % source must use secura://%/<record id>', v_kind, replace(v_kind, '_', '-') using errcode = '22023';
    end if;
  elsif v_kind not in ('web', 'image', 'video') and p_url <> format('secura://%s/%s', v_kind, p_content_hash) then
    raise exception 'a % source must use its internal address', v_kind using errcode = '22023';
  end if;
  if v_kind in ('image', 'video') and p_url !~ '^https?://' then
    raise exception 'an image or video keeps its public address' using errcode = '22023';
  end if;
  if v_kind = 'team_note' then
    -- S-local-81 (owner, 19 Nov 2026): a signed team note is Primary (the tier comes from source_tier_decision);
    -- it still needs its signed-in author and is never "the agency's own page".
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
    v_tier_reason := 'parent';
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

  -- Rule 9.1 v4 (S-local-72, S-local-81): one decision for every kind but images. A public page by its address
  -- (owner's weak list → Weak, vendor → vendorTier, agency's own site → Primary); a team note → Primary; CRM → Weak;
  -- otherwise the requested tier, never below Strong. S-local-82: a FlytForce call or note is always Strong.
  if v_kind in ('crm_call', 'crm_note') then
    v_tier := 'strong';
    v_tier_reason := 'crm_record';
    v_primary := false;
  elsif v_kind <> 'image' then
    select d.tier, d.reason into v_tier, v_tier_reason
    from public.source_tier_decision(p_url, v_kind, p_tier) d;
    if v_tier_reason = 'own_site' then
      v_primary := true;
    elsif v_tier_reason in ('vendor', 'weak_host', 'team_note', 'crm') then
      v_primary := false;
    end if;
  end if;
  if v_kind = 'video' and p_parent_item_id is not null then
    -- A video embedded in a page is part of that publication, like its images.
    v_origin := coalesce(v_parent.origin_item_id, v_parent.id);
    v_derivation := 'summary';
  end if;

  if v_kind in ('web', 'video') then
    select fb.block_id, fb.strength into v_block, v_strength from public.find_website_block(p_url) fb;
    if v_strength = 'never' then
      perform public.block_hit_count(v_block);
      raise exception 'this website is set to Never' using errcode = 'P0001', hint = 'website_never';
    end if;
  end if;
  if v_kind in ('web', 'video', 'crm_call', 'crm_note') then
    select si.id into v_previous
    from public.source_item si
    where si.normalized_url = p_normalized_url
    order by si.fetched_at desc
    limit 1;
  end if;

  -- S-local-72: the same publication saved again (same text elsewhere, a new version of this address, the same
  -- document at another query string) counts as one origin.
  if v_kind in ('crm_call', 'crm_note') and v_previous is not null then
    -- S-local-82: an edited CRM record is the same publication as its earlier version (one origin, rule 9.1).
    select coalesce(prev.origin_item_id, prev.id) into v_origin from public.source_item prev where prev.id = v_previous;
    v_derivation := 'copy';
    v_origin_why := 'earlier_version';
  end if;
  if v_origin is null and v_kind in ('web', 'pasted_text', 'file') then
    select pr.root, pr.why into v_origin, v_origin_why
    from public.source_publication_root(p_content_hash, p_normalized_url, p_snapshot_path, v_previous) pr;
    if v_origin is not null then
      v_derivation := 'copy';
    end if;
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
    jsonb_build_object('url', p_url, 'tier', v_tier, 'requested_tier', p_tier, 'tier_reason', v_tier_reason,
      'supersedes', v_previous, 'capture_kind', v_kind, 'parent', p_parent_item_id, 'origin', v_origin, 'origin_why', v_origin_why, 'derivation', v_derivation),
    case when public.is_service_role() then 'job' else 'ui' end, null, v_id);
  return query select v_id, true;
end;
$$;

revoke execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) from public, anon;
grant execute on function public.add_source_item(text, text, text, text, text, text, text, date, text, uuid, boolean, text, text, text, text, uuid) to authenticated, service_role;

-- 3. ---------------------------------------------------------------------------------------------------------------
create table public.crm_record_item (
  id uuid primary key default gen_random_uuid(),
  crm_system text not null check (crm_system in ('flytforce')),
  -- call = a meeting, call transcript or call interaction (get_account_meetings); note = a deal note, interaction
  -- log or deal comment (list_notes). Emails are never saved.
  record_kind text not null check (record_kind in ('call', 'note')),
  -- The CRM's own type word, normalised (e.g. call_transcript, meeting_note, interaction_call, deal_note).
  record_type text not null check (record_type ~ '^[a-z_]{1,40}$' and record_type !~ 'email'),
  crm_record_id text not null check (crm_record_id ~ '^[A-Za-z0-9_:.-]{1,128}$'),
  crm_company_id text not null check (length(trim(crm_company_id)) > 0),
  crm_deal_id text,
  account_id uuid not null references public.account (id),
  source_item_id uuid not null references public.source_item (id),
  recorded_at timestamptz,
  first_seen_at timestamptz not null default now(),
  last_seen_at timestamptz not null default now(),
  unique (crm_system, record_kind, crm_record_id, source_item_id)
);
create index crm_record_item_account_idx on public.crm_record_item (account_id);
create index crm_record_item_item_idx on public.crm_record_item (source_item_id);
create index crm_record_item_record_idx on public.crm_record_item (crm_system, record_kind, crm_record_id);
comment on table public.crm_record_item is
  'S-local-82: a saved FlytForce call or note (source_item) and the account its CRM company is linked to (crm_link). Written only by save_crm_record (service role).';

alter table public.crm_record_item enable row level security;
revoke all on public.crm_record_item from anon;
revoke insert, update, delete, truncate on public.crm_record_item from authenticated;
grant select on public.crm_record_item to authenticated;
create policy crm_record_item_read on public.crm_record_item for select to authenticated
  using ((select public.authorize('evidence.write')));

-- 4. ---------------------------------------------------------------------------------------------------------------
create or replace function public.save_crm_record(
  p_crm_system text,
  p_record_kind text,
  p_record_type text,
  p_crm_record_id text,
  p_crm_company_id text,
  p_crm_deal_id text,
  p_account_id uuid,
  p_content_hash text,
  p_snapshot_path text,
  p_title text,
  p_recorded_at timestamptz,
  p_language text default null,
  p_captured_from text default null
)
returns table (item_id uuid, created boolean)
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_kind text;
  v_address text;
  v_item uuid;
  v_created boolean;
begin
  if not public.is_service_role() then
    raise exception 'only the CRM sync job saves CRM records' using errcode = '42501';
  end if;
  if p_record_kind not in ('call', 'note') then
    raise exception 'unknown CRM record kind %', p_record_kind using errcode = '22023';
  end if;
  if p_record_type ~ 'email' then
    raise exception 'emails are never saved (owner, 19 Nov 2026)' using errcode = '22023';
  end if;
  -- The account hint is the account the CRM company is linked to; never a guess.
  if not exists (
    select 1 from public.crm_link cl
    where cl.crm_system = p_crm_system and cl.crm_id = p_crm_company_id and cl.account_id = p_account_id
      and cl.kind <> 'contact' and cl.gone_at is null
  ) then
    raise exception 'the CRM company is not linked to this account' using errcode = '22023';
  end if;
  if p_snapshot_path is null then
    raise exception 'a CRM record needs its saved text' using errcode = '22023';
  end if;

  v_kind := 'crm_' || p_record_kind;
  v_address := format('secura://crm-%s/%s', p_record_kind, p_crm_record_id);
  select a.item_id, a.created into v_item, v_created
  from public.add_source_item(
    p_url => v_address,
    p_normalized_url => v_address,
    p_content_hash => p_content_hash,
    p_tier => 'strong',
    p_snapshot_path => p_snapshot_path,
    p_title => p_title,
    p_publisher => 'FlytForce',
    p_publish_date => (p_recorded_at at time zone 'UTC')::date,
    p_language => p_language,
    p_is_primary_publisher => false,
    p_capture_kind => v_kind,
    p_captured_from => p_captured_from) a;

  insert into public.crm_record_item (crm_system, record_kind, record_type, crm_record_id, crm_company_id, crm_deal_id,
    account_id, source_item_id, recorded_at)
  values (p_crm_system, p_record_kind, p_record_type, p_crm_record_id, p_crm_company_id, nullif(trim(p_crm_deal_id), ''),
    p_account_id, v_item, p_recorded_at)
  on conflict (crm_system, record_kind, crm_record_id, source_item_id)
  do update set last_seen_at = now(), account_id = excluded.account_id, record_type = excluded.record_type;

  return query select v_item, v_created;
end;
$$;
revoke execute on function public.save_crm_record(text, text, text, text, text, text, uuid, text, text, text, timestamptz, text, text) from public, anon, authenticated;
grant execute on function public.save_crm_record(text, text, text, text, text, text, uuid, text, text, text, timestamptz, text, text) to service_role;
comment on function public.save_crm_record(text, text, text, text, text, text, uuid, text, text, text, timestamptz, text, text) is
  'S-local-82: save one FlytForce call or note as a Strong source_item (via add_source_item) for the account its company is linked to. Service role only; idempotent.';

-- 5. ---------------------------------------------------------------------------------------------------------------
create or replace view public.v_ai_reader_queue
with (security_invoker = true) as
select si.id as source_item_id, si.url, si.title, si.tier, si.source_id, si.fetched_at, si.language
from public.source_item si
left join public.page_triage t on t.source_item_id = si.id
where si.capture_kind in ('web', 'pasted_text', 'file', 'video', 'crm_call', 'crm_note')
  and si.snapshot_path is not null
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and not exists (
    select 1 from public.ai_run r
    where r.source_item_id = si.id and r.step = 'reader'
      and (r.status = 'succeeded'
           or (r.status = 'running' and r.started_at > now() - interval '30 minutes')
           or (r.status = 'skipped' and r.goal = 'pre-read check'
               and case r.params->>'reason'
                     when 'noise' then coalesce(t.word_sort, 'noise') = 'noise'
                     when 'same_title' then exists (
                       select 1 from public.source_item tw
                        where tw.id = case when (r.params->>'sameAs') ~* '^[0-9a-f-]{36}$' then (r.params->>'sameAs')::uuid end
                          and (tw.content_hash = si.content_hash
                               or coalesce(tw.origin_item_id, tw.id) = coalesce(si.origin_item_id, si.id)))
                     else true
                   end))
  )
  and (select count(*) from public.ai_run f
        where f.source_item_id = si.id and f.step = 'reader' and f.status = 'failed') < 3
order by si.fetched_at desc;

comment on view public.v_ai_reader_queue is
  'P10a + S-local-52/53/54/75/82: saved pages, videos and FlytForce calls / notes the page reader has not read, newest first. Left out: image items, CRM carriers, pages with 3+ failed reads, a read running under 30 minutes, and pre-read skips whose reason still holds.';

-- 6. ---------------------------------------------------------------------------------------------------------------
insert into public.job_switch (job, enabled, note)
values ('crm_calls', true, 'S-local-82: daily read-only sync of FlytForce calls, meetings and deal notes (never emails) into saved sources. On by owner decision 19 Nov 2026.')
on conflict (job) do nothing;

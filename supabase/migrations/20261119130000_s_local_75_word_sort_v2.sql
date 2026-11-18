-- S-local-75 (remediation plan Phase 4 items 3 and 5, 19 Nov 2026; schema change pre-approved for this phase):
--   1. page_triage records which word-sort version sorted the page (sort_rule_version, sorted_at). Rows written before
--      this are version 1 (the feed's language only, first 20,000 characters).
--   2. resort_page_triage: a job (or an approver/admin) re-sorts pages with word sort v2 (the page's own language, dock
--      products alone, drone tender codes; collectors/rules/word-sort.ts). Only the word sort moves; a person's
--      Add / Watch / Dismiss (status) is never touched. Every change is audited (old and new sort, rule version).
--      record_feed_hit still writes the first sort only; a re-sort is the one way a sort changes.
--   3. v_ai_reader_queue: a pre-read skip keeps a page out only while its reason still holds:
--        noise       → only while the page's current word sort is still noise (a re-sorted page is queued again);
--        same_title  → only when the page it duplicated is the same text (same content hash, or the same origin root,
--                      S-local-72). A second outlet with its own text is read: it is what makes a fact Verified.
--        delivery    → unchanged.
--   4. rule_version 'pre_read' v2: sameTitleSameTextOnly = true (extraction/rules/pre-read.ts).

-- 1 -----------------------------------------------------------------------------------------------------------------
alter table public.page_triage
  add column sort_rule_version smallint not null default 1 check (sort_rule_version between 1 and 99),
  add column sorted_at timestamptz;
comment on column public.page_triage.sort_rule_version is
  'S-local-75: the word-sort version that set word_sort (1 = feed language only; 2 = the page''s language, dock products, drone CPV). Changed only by resort_page_triage.';
comment on column public.page_triage.sorted_at is 'S-local-75: when resort_page_triage last changed word_sort (null = the first sort, at save time).';

-- 2 -----------------------------------------------------------------------------------------------------------------
create or replace function public.resort_page_triage(p_items jsonb, p_rule_version integer, p_reason text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_item jsonb;
  v_id uuid;
  v_new text;
  v_old text;
  v_changed integer := 0;
  v_source text := case when public.is_service_role() then 'job' else 'ui' end;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;
  if p_rule_version is null or p_rule_version < 1 then
    raise exception 'resort_page_triage: a rule version is required';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'resort_page_triage: a reason is required';
  end if;
  if jsonb_typeof(p_items) <> 'array' or jsonb_array_length(p_items) > 1000 then
    raise exception 'resort_page_triage: p_items must be an array of at most 1,000 pages';
  end if;
  for v_item in select * from jsonb_array_elements(p_items) loop
    v_id := (v_item->>'id')::uuid;
    v_new := v_item->>'word_sort';
    if v_new not in ('relevant', 'maybe', 'noise') then
      raise exception 'resort_page_triage: word_sort must be relevant, maybe or noise (got %)', v_new;
    end if;
    select t.word_sort into v_old from public.page_triage t where t.source_item_id = v_id for update;
    if not found then continue; end if;
    if v_old = v_new then
      update public.page_triage set sort_rule_version = p_rule_version where source_item_id = v_id and sort_rule_version <> p_rule_version;
      continue;
    end if;
    update public.page_triage
       set word_sort = v_new, sort_rule_version = p_rule_version, sorted_at = now()
     where source_item_id = v_id;
    perform public.write_audit('page_triage', v_id, 'word_sort', to_jsonb(v_old), to_jsonb(v_new), v_source,
      format('%s (word sort v%s)', p_reason, p_rule_version), v_id);
    v_changed := v_changed + 1;
  end loop;
  return v_changed;
end;
$$;
revoke execute on function public.resort_page_triage(jsonb, integer, text) from public, anon;
grant execute on function public.resort_page_triage(jsonb, integer, text) to authenticated, service_role;
comment on function public.resort_page_triage(jsonb, integer, text) is
  'S-local-75: re-sort pages with a newer word-sort version; [{id, word_sort}], at most 1,000 per call. Audited; status untouched.';

-- 3 -----------------------------------------------------------------------------------------------------------------
create or replace view public.v_ai_reader_queue
with (security_invoker = true) as
select si.id as source_item_id, si.url, si.title, si.tier, si.source_id, si.fetched_at, si.language
from public.source_item si
left join public.page_triage t on t.source_item_id = si.id
where si.capture_kind in ('web', 'pasted_text', 'file', 'video')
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
  'P10a + S-local-52/53/54/75: saved pages and videos the page reader has not read, newest first. Left out: image items, pages with 3+ failed reads, a read running under 30 minutes, and pre-read skips whose reason still holds (noise while still noise; same headline only when the same text; delivery).';

-- 4 -----------------------------------------------------------------------------------------------------------------
update public.rule_version set valid_to = now() where rule = 'pre_read' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'pre_read', 'dfr', coalesce(max(version), 0) + 1,
       jsonb_build_object('skipNoise', true, 'sameTitleDays', 14, 'minTitleChars', 24, 'skipDelivery', true, 'sameTitleSameTextOnly', true),
       'Remediation plan Phase 4 item 5 (owner agreed, 19 Nov 2026): a second outlet of the same story is read; only a copy of the same text (hash or origin) is skipped'
  from public.rule_version where rule = 'pre_read' and program = 'dfr';

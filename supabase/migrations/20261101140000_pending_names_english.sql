-- Pending names carry what a person needs to recognise them (owner, 1 Nov 2026:
-- "Politiet alone: how will I know which agency it is?"): the English name and the
-- website the reader found (mention.context), the agency type it suggests, and
-- which questions the parked suggestions answer. Bulk creation names the account
-- the way the universe does: English canonical name, native name, spelling as alias.

drop view if exists public.v_pending_names;
create view public.v_pending_names
with (security_invoker = true) as
with pending as (
  select m.id, m.raw_text, m.source_item_id, m.match_score, m.resolution, m.created_at,
         public.f_unaccent(lower(m.raw_text)) as name_key,
         coalesce(upper(m.context ->> 'country'), '') as country,
         nullif(m.context ->> 'nameEnglish', '') as name_en,
         nullif(lower(m.context ->> 'domain'), '') as domain,
         nullif(m.context ->> 'agencyType', '') as agency_type
  from public.mention m
  where m.entity_kind = 'account' and m.resolution in ('proposed', 'review') and m.blocked_by_id is null
)
select p.name_key,
       min(p.raw_text) as raw_text,
       p.country,
       max(p.name_en) as name_en,
       max(p.domain) as domain,
       max(p.agency_type) as agency_type,
       array_agg(p.id order by p.created_at) as mention_ids,
       array_agg(distinct p.source_item_id) filter (where p.source_item_id is not null) as source_item_ids,
       count(*) as mentions,
       (select count(*) from public.research_answer r where r.status = 'proposed' and r.mention_id in (select x.id from pending x where x.name_key = p.name_key and x.country = p.country)) as parked,
       (select string_agg(distinct r.question, ',') from public.research_answer r where r.status = 'proposed' and r.mention_id in (select x.id from pending x where x.name_key = p.name_key and x.country = p.country)) as parked_questions,
       max(p.match_score) as best_score,
       bool_or(p.resolution = 'review') as has_candidate,
       min(p.created_at) as first_seen_at,
       max(p.created_at) as last_seen_at
from pending p
group by p.name_key, p.country;

-- p_rows: [{ "mention_id": uuid, "agency_type": text|null, "kind": text|null }]
create or replace function public.create_accounts_from_mentions(p_rows jsonb, p_reason text default null)
returns table (mention_id uuid, outcome text, account_id uuid, detail text)
language plpgsql
security definer
set search_path = ''
as $$
declare
  r jsonb;
  v_m public.mention%rowtype;
  v_id uuid;
  v_best real;
  v_best_name text;
  v_country text;
  v_type text;
  v_kind text;
  v_name_en text;
  v_canonical text;
  v_native text;
begin
  perform public.require_permission('evidence.write');
  for r in select * from jsonb_array_elements(coalesce(p_rows, '[]'::jsonb)) loop
    mention_id := (r ->> 'mention_id')::uuid;
    account_id := null;
    detail := null;
    select * into v_m from public.mention m where m.id = mention_id;
    if not found or v_m.entity_kind <> 'account' then
      outcome := 'not_found'; return next; continue;
    end if;
    if v_m.resolution in ('auto_linked', 'linked', 'created') then
      outcome := 'already_resolved'; account_id := v_m.resolved_account_id; return next; continue;
    end if;
    if v_m.resolution = 'dismissed' then
      outcome := 'dismissed'; return next; continue;
    end if;
    v_country := nullif(upper(trim(coalesce(v_m.context ->> 'country', ''))), '');
    v_name_en := nullif(trim(coalesce(v_m.context ->> 'nameEnglish', '')), '');
    -- The universe convention: the canonical name is the English one when the reader gave it; the spelling on the page stays as the native name and an alias.
    v_canonical := coalesce(v_name_en, trim(v_m.raw_text));
    v_native := case when v_name_en is not null and lower(v_name_en) <> lower(trim(v_m.raw_text)) then trim(v_m.raw_text) else null end;
    select m.score, m.canonical_name into v_best, v_best_name from public.top_account_matches(trim(v_m.raw_text), v_country, 1) m;
    if coalesce(v_best, 0) <= 0.6 and v_name_en is not null then
      select m.score, m.canonical_name into v_best, v_best_name from public.top_account_matches(v_name_en, v_country, 1) m;
    end if;
    if coalesce(v_best, 0) > 0.6 then
      outcome := 'needs_review'; detail := format('looks like %s (%s%%)', v_best_name, round(v_best * 100)); return next; continue;
    end if;
    v_kind := coalesce(nullif(r ->> 'kind', ''), 'agency');
    v_type := coalesce(nullif(r ->> 'agency_type', ''), nullif(v_m.context ->> 'agencyType', ''));
    begin
      v_id := public.create_account(v_kind, v_canonical, v_country, v_native, null, nullif(v_m.context ->> 'domain', ''), null, mention_id, null, p_reason);
      if v_type is not null and v_kind in ('agency', 'parent_body') then
        perform public.set_dfr_profile(v_id, v_type);
      end if;
      outcome := 'created'; account_id := v_id;
    exception when others then
      outcome := 'failed'; detail := left(sqlerrm, 200);
    end;
    return next;
  end loop;
end;
$$;

revoke all on public.v_pending_names from anon;
grant select on public.v_pending_names to authenticated;

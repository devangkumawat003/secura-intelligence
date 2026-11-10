-- P9c audit follow-up (S-local-20): v_tender_list gains the relevance reason
-- and the English title read from the page's stored translation, so the board
-- can hide off-topic notices (with their reason) and show English titles.
-- Appended columns only; security invoker as before.
create or replace view public.v_tender_list
with (security_invoker = true) as
select r.id,
       r.source_item_id,
       r.feed_id,
       r.register,
       r.reference,
       r.notice_type,
       coalesce(r.title, si.title) as title,
       r.party_name as buyer_name,
       r.country,
       r.lifecycle,
       r.published_on,
       r.deadline_at,
       r.awarded_on,
       r.contract_end,
       r.amount,
       r.currency,
       r.cpv_codes,
       r.supplier_names,
       r.dock_words,
       r.parsed_by,
       r.created_at as first_seen_at,
       si.url,
       si.language,
       mm.mention_id,
       mm.resolution as name_status,
       prof.account_id,
       prof.canonical_name as account_name,
       prof.tier,
       prof.crm_systems,
       b.id as bid_id,
       b.stage as bid_stage,
       b.submission_deadline as bid_deadline,
       b.owner_id as bid_owner_id,
       -- P9c follow-up: the page's sort and a person's Watch / Dismiss, so the board hides noise and dismissed notices by default.
       t.word_sort,
       t.status as triage_status,
       t.judge_score,
       -- P9c audit (2 Nov 2026): the relevance check's reason, and the English
       -- title from the page's stored translation ("Title:" line), if any.
       t.judge_reason,
       (regexp_match(tr.text, '^Title:[[:space:]]*(.+)$', 'n'))[1] as title_en
from public.register_record r
join public.source_item si on si.id = r.source_item_id
left join lateral (
  -- The buyer's name on this page: the same spelling (accents and case aside) or a close one.
  select m.id as mention_id, m.resolution, coalesce(a.merged_into_id, a.id) as account_id
  from public.mention m
  left join public.account a on a.id = m.resolved_account_id
  where m.source_item_id = r.source_item_id
    and m.entity_kind = 'account'
    and (public.f_unaccent(lower(m.raw_text)) = public.f_unaccent(lower(r.party_name))
         or extensions.similarity(public.f_unaccent(lower(m.raw_text)), public.f_unaccent(lower(r.party_name))) >= 0.6)
  order by (m.resolved_account_id is not null) desc, m.created_at
  limit 1
) mm on true
left join public.v_dfr_account_profile prof on prof.account_id = mm.account_id
left join public.bid b on b.register_record_id = r.id and b.program = 'dfr'
left join public.page_triage t on t.source_item_id = r.source_item_id
left join public.source_item_translation tr on tr.source_item_id = r.source_item_id and tr.language = 'en'
where r.kind = 'tender'
  and not exists (select 1 from public.source_item n where n.supersedes_item_id = r.source_item_id);

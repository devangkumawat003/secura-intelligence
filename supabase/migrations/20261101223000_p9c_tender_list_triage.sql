-- P9c follow-up (S-local-20): the Tenders board hides what the rest of the app
-- hides by default: pages sorted as noise (no drone words) and pages a person
-- dismissed. The view gains the page's sort, triage status and judge score
-- (appended columns); the menu count leaves hidden notices out.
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
       t.judge_score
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
where r.kind = 'tender'
  and not exists (select 1 from public.source_item n where n.supersedes_item_id = r.source_item_id);

create or replace function public.nav_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'resolve', (select count(*) from public.v_resolve_queue),
    'signals', (select count(*) from public.v_signal_queue),
    'unread', (select count(*) from public.v_unread_pages),
    'came_back', (select count(*) from public.v_came_back),
    'review', (select coalesce(sum(open_answers), 0) from public.v_review_queue),
    'inbox', (select count(*) from public.v_review_queue)
             + (select count(*) from public.v_pending_names)
             + (select count(*) from public.page_triage t where not t.readable and t.status = 'to_read'),
    'tenders', (select count(*) from public.v_tender_list t
                 where t.lifecycle = 'open'
                   and t.deadline_at between now() and now() + interval '14 days'
                   and coalesce(t.bid_stage, 'undecided') in ('undecided', 'bid', 'preparing')
                   and coalesce(t.triage_status, 'to_read') <> 'dismissed'
                   and coalesce(t.word_sort, 'relevant') <> 'noise')
  );
$$;

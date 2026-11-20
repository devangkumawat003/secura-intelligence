-- S-local-101: the tender list reads its four account fields from the precomputed account list (owner, 19 Nov 2026: "yes").
-- v_tender_list only takes account_id, canonical_name, tier and crm_systems from the account profile, but it joined
-- v_dfr_account_profile_base, the live profile that recomputes every account's dock stage, evidence and freshness from
-- the facts on each read: ~1.3 s inside Postgres for the next-step query (Dashboard Priority signals, Accounts and
-- Leads lists). It now joins v_dfr_account_profile (private.mv_dfr_account_profile, the list the Accounts page shows,
-- refreshed by refresh_account_profile() about 30 s after a change), with the same access guard (evidence.write).
-- Unchanged: which tenders are listed, which account each belongs to (the mention lateral), every column and type.
-- Trade-off: a tender's account name / tier / CRM systems can lag a change by about 30 s, as the Accounts list does.
-- Same text as the live definition apart from that one join (pg_get_viewdef, 19 Nov 2026), names schema-qualified.

create or replace view public.v_tender_list with (security_invoker = true) as
SELECT r.id,
    r.source_item_id,
    r.feed_id,
    r.register,
    r.reference,
    r.notice_type,
    COALESCE(r.title, si.title) AS title,
    r.party_name AS buyer_name,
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
    r.created_at AS first_seen_at,
    si.url,
    si.language,
    mm.mention_id,
    mm.resolution AS name_status,
    prof.account_id,
    prof.canonical_name AS account_name,
    prof.tier,
    prof.crm_systems,
    b.id AS bid_id,
    b.stage AS bid_stage,
    b.submission_deadline AS bid_deadline,
    b.owner_id AS bid_owner_id,
    t.word_sort,
    t.status AS triage_status,
    t.judge_score,
    t.judge_reason,
    (regexp_match(tr.text, '^Title:[[:space:]]*(.+)$'::text, 'n'::text))[1] AS title_en
   FROM public.register_record r
     JOIN public.source_item si ON si.id = r.source_item_id
     LEFT JOIN LATERAL ( SELECT m.id AS mention_id,
            m.resolution,
            COALESCE(a.merged_into_id, a.id) AS account_id
           FROM public.mention m
             LEFT JOIN public.account a ON a.id = m.resolved_account_id
          WHERE m.source_item_id = r.source_item_id AND m.entity_kind = 'account'::text AND (public.f_unaccent(lower(m.raw_text)) = public.f_unaccent(lower(r.party_name)) OR extensions.similarity(public.f_unaccent(lower(m.raw_text)), public.f_unaccent(lower(r.party_name))) >= 0.6::double precision)
          ORDER BY (m.resolved_account_id IS NOT NULL) DESC, m.created_at
         LIMIT 1) mm ON true
     LEFT JOIN public.v_dfr_account_profile prof ON prof.account_id = mm.account_id
     LEFT JOIN public.bid b ON b.register_record_id = r.id AND b.program = 'dfr'::text
     LEFT JOIN public.page_triage t ON t.source_item_id = r.source_item_id
     LEFT JOIN public.source_item_translation tr ON tr.source_item_id = r.source_item_id AND tr.language = 'en'::text
  WHERE r.kind = 'tender'::text AND NOT (EXISTS ( SELECT 1
           FROM public.source_item n
          WHERE n.supersedes_item_id = r.source_item_id));

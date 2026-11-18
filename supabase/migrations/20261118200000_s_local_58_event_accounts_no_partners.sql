-- S-local-58 follow-up (18 Nov 2026): partners are never agencies (owner decision 2, S-local-58 "Never").
-- v_event_accounts counted partner accounts (their people's appearances and presences) as our accounts at an edition,
-- so v_event_reach.accounts and the edition's our-accounts list included partners. Same columns; partners are left out.
create or replace view public.v_event_accounts with (security_invoker = true) as
WITH present AS (
         SELECT ap.edition_id,
            e.account_id,
            'person'::text AS via,
            ap.role,
            ap.person_id,
            p.full_name AS person_name
           FROM ((event_appearance ap
             JOIN person p ON (((p.id = ap.person_id) AND (p.merged_into_id IS NULL))))
             JOIN employment e ON (((e.person_id = ap.person_id) AND (e.end_date IS NULL))))
        UNION ALL
         SELECT pr_1.edition_id,
            pr_1.account_id,
            'presence'::text,
            pr_1.role,
            NULL::uuid AS uuid,
            NULL::text AS text
           FROM event_presence pr_1
        )
 SELECT pr.edition_id,
    ed.series_id,
    s.name AS series_name,
    ed.edition_label,
    ed.year,
    ed.start_date,
    ed.status AS edition_status,
    s.usual_month,
    ed.created_at,
    COALESCE(a.merged_into_id, a.id) AS account_id,
    a.canonical_name AS account_name,
    pr.via,
    pr.role,
    pr.person_id,
    pr.person_name,
    prof.tier,
    (EXISTS ( SELECT 1
           FROM champion ch
          WHERE ((ch.person_id = pr.person_id) AND (ch.agency_account_id = a.id) AND (ch.contact_status = 'champion'::text)))) AS is_champion,
    (EXISTS ( SELECT 1
           FROM lead l
          WHERE ((l.account_id = a.id) AND (l.status <> 'disqualified'::text)))) AS has_open_lead,
    (EXISTS ( SELECT 1
           FROM crm_link c
          WHERE ((c.account_id = a.id) AND (c.kind = 'customer'::text) AND (c.crm_status = 'live'::text) AND (c.gone_at IS NULL)))) AS is_customer
   FROM ((((present pr
     JOIN event_edition ed ON ((ed.id = pr.edition_id)))
     JOIN event_series s ON ((s.id = ed.series_id)))
     JOIN account a ON ((a.id = pr.account_id)))
     LEFT JOIN account_dfr_profile prof ON ((prof.account_id = a.id)))
  WHERE (NOT (EXISTS ( SELECT 1
           FROM partner pa
          WHERE (pa.account_id = COALESCE(a.merged_into_id, a.id)))));

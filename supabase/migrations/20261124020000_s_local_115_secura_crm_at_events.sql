-- S-local-115 (owner, 24 Nov 2026): "In the events we have to track our FlytForce accounts also that are tagged Secura
-- ... it shows in the total accounts count in events, and inside a specific event page it shows as FlytForce account
-- (tagged Secura)". v_event_accounts gains is_secura_crm: the account (or its merge winner) has an un-gone FlytForce
-- link (company kinds: customer, partner, prospect; never a contact) whose pod is Secura. Display only: it changes no
-- priority, tier, lead or score. The view is otherwise unchanged from S-local-63; the new column is appended last.
create or replace view public.v_event_accounts with (security_invoker = true) as
 WITH present AS (
         SELECT ap.edition_id,
            e.account_id,
            'person'::text AS via,
            ap.role,
            ap.person_id,
            p.full_name AS person_name,
            ap.review_status
           FROM event_appearance ap
             JOIN person p ON p.id = ap.person_id AND p.merged_into_id IS NULL
             JOIN employment e ON e.person_id = ap.person_id AND e.end_date IS NULL
          WHERE ap.review_status <> 'undone'::text
        UNION ALL
         SELECT pr_1.edition_id,
            pr_1.account_id,
            'presence'::text AS text,
            pr_1.role,
            NULL::uuid AS uuid,
            NULL::text AS text,
            pr_1.review_status
           FROM event_presence pr_1
          WHERE pr_1.review_status <> 'undone'::text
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
          WHERE ch.person_id = pr.person_id AND ch.agency_account_id = a.id AND ch.contact_status = 'champion'::text)) AS is_champion,
    (EXISTS ( SELECT 1
           FROM lead l
          WHERE l.account_id = a.id AND l.status <> 'disqualified'::text)) AS has_open_lead,
    (EXISTS ( SELECT 1
           FROM crm_link c
          WHERE c.account_id = a.id AND c.kind = 'customer'::text AND c.crm_status = 'live'::text AND c.gone_at IS NULL)) AS is_customer,
    (EXISTS ( SELECT 1
           FROM crm_link c
          WHERE c.account_id = a.id AND c.kind <> 'contact'::text AND c.crm_status = 'open_deal'::text AND c.gone_at IS NULL)) AS has_open_deal,
    pr.review_status = 'pending'::text AS pending,
    (EXISTS ( SELECT 1
           FROM crm_link c
          WHERE c.account_id = COALESCE(a.merged_into_id, a.id) AND c.crm_system = 'flytforce'::text AND c.kind <> 'contact'::text AND lower(c.pod) = 'secura'::text AND c.gone_at IS NULL)) AS is_secura_crm
   FROM present pr
     JOIN event_edition ed ON ed.id = pr.edition_id
     JOIN event_series s ON s.id = ed.series_id
     JOIN account a ON a.id = pr.account_id
     LEFT JOIN account_dfr_profile prof ON prof.account_id = a.id
  WHERE NOT (EXISTS ( SELECT 1
           FROM partner pa
          WHERE pa.account_id = COALESCE(a.merged_into_id, a.id)));


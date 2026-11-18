-- S-local-63 (18 Nov 2026, owner "1 approved"): proof on each event appearance, and Pending review for research rows.
--
-- 1. event_appearance gains source_item_id + words (the saved page and its exact words showing the person and the
--    role). Both or neither: a person adding an appearance by hand may give no page. The words are checked against
--    the page's saved text in the app with checkQuote before the call (FR-SIG-6), exactly as add_event_presence does;
--    the saved text lives in storage, so SQL checks that the page exists and the words are not empty.
-- 2. review_status (pending | kept | undone, default kept) on event_appearance and event_presence. Research loaders
--    write pending; a person's own entry is kept at once. Pending rows still list (marked Pending review).
-- 3. add_appearance gains p_source_item_id, p_words, p_review_status; add_event_presence gains p_review_status.
--    Old calls keep working through the defaults. Pending only with a page. Both are idempotent on their natural
--    key: an undone row is returned unchanged (never re-added, precedence ladder rule 4); an existing row without a
--    page gets the page and words; an existing kept row of the caller's own that no person kept becomes pending when
--    the caller asks for pending (so a loader re-run, or the backfill, puts its own rows up for review). A duplicate
--    call without a page still gets today's unique-violation answer (the Add attendee form says "already listed").
-- 4. keep_event_rows / undo_event_rows (evidence.write, audited, field review_status). Only pending rows change; a
--    person's Keep or Undo is final. Undo needs a reason. The Auto-accept user never keeps or undoes (AI does not).
-- 5. Views: undone rows leave v_event_accounts (and so v_event_reach), v_event_partners, v_champion_profile and
--    v_contact_list. v_event_accounts appends `pending`; v_event_reach appends `pending` (accounts at the series known
--    only from rows pending review); v_event_partners now carries the appearance's page and words and appends
--    review_status + row_id. Every existing column (S-local-58 partner filter, S-local-62 columns) is unchanged.
-- No row is deleted. Definitions below were copied from the live database on 18 Nov 2026.

-- 1 + 2 ---------------------------------------------------------------------------------------------------------
alter table public.event_appearance
  add column source_item_id uuid references public.source_item(id),
  add column words text,
  add column review_status text not null default 'kept',
  add constraint event_appearance_review_status_check check (review_status in ('pending', 'kept', 'undone')),
  add constraint event_appearance_proof_check check (
    (source_item_id is null and words is null) or (source_item_id is not null and length(trim(words)) > 0)
  );
comment on column public.event_appearance.source_item_id is 'S-local-63: the saved page that shows the person at this edition in this role.';
comment on column public.event_appearance.words is 'S-local-63: the exact words on that page (quote-checked in the app) naming the person and showing the role or session.';
comment on column public.event_appearance.review_status is 'S-local-63: pending (written by a research loader, not yet reviewed), kept, undone (hidden from every list and count, never re-added).';

alter table public.event_presence
  add column review_status text not null default 'kept',
  add constraint event_presence_review_status_check check (review_status in ('pending', 'kept', 'undone'));
comment on column public.event_presence.review_status is 'S-local-63: pending (written by a research loader, not yet reviewed), kept, undone (hidden from every list and count, never re-added).';

create index event_appearance_pending_idx on public.event_appearance (edition_id) where review_status = 'pending';
create index event_presence_pending_idx on public.event_presence (edition_id) where review_status = 'pending';

-- A person's Keep or Undo of an event row, from the audit trail (keep_event_rows / undo_event_rows).
create or replace function public.event_row_decided(p_table text, p_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.audit_log a
     where a.entity_table = p_table and a.entity_id = p_id and a.field = 'review_status'
       and a.new_value in (to_jsonb('kept'::text), to_jsonb('undone'::text))
  );
$$;
revoke execute on function public.event_row_decided(text, uuid) from public, anon, authenticated;

-- 3 -------------------------------------------------------------------------------------------------------------
drop function public.add_appearance(uuid, uuid, text, text, uuid);
create function public.add_appearance(
  p_person_id uuid,
  p_edition_id uuid,
  p_role text,
  p_topic text default null,
  p_evidence_claim_id uuid default null,
  p_source_item_id uuid default null,
  p_words text default null,
  p_review_status text default 'kept'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_row public.event_appearance%rowtype;
  v_words text := nullif(trim(p_words), '');
begin
  perform public.require_permission('evidence.write');
  if p_evidence_claim_id is not null and not exists (
    select 1 from public.claim c where c.id = p_evidence_claim_id and c.subject_person_id = p_person_id
  ) then
    raise exception 'the proof must be a fact about this person' using errcode = 'P0001';
  end if;
  if p_review_status is null or p_review_status not in ('pending', 'kept') then
    raise exception 'review status must be pending or kept' using errcode = '22023';
  end if;
  if (p_source_item_id is null) <> (v_words is null) then
    raise exception 'a page needs its words, and words need their page' using errcode = '22023', hint = 'proof_pair';
  end if;
  if p_review_status = 'pending' and p_source_item_id is null then
    raise exception 'pending review needs the page and its words' using errcode = '22023', hint = 'pending_needs_page';
  end if;
  if p_source_item_id is not null and not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002', hint = 'unknown_page';
  end if;

  insert into public.event_appearance (edition_id, person_id, role, topic, evidence_claim_id, source_item_id, words, review_status)
  values (p_edition_id, p_person_id, p_role, nullif(trim(p_topic), ''), p_evidence_claim_id, p_source_item_id, v_words, p_review_status)
  on conflict (edition_id, person_id, role) do nothing
  returning id into v_id;
  if v_id is not null then
    perform public.write_audit('event_appearance', v_id, null, null,
      jsonb_build_object('person', p_person_id, 'edition', p_edition_id, 'role', p_role, 'review_status', p_review_status),
      'ui', null, p_source_item_id);
    return v_id;
  end if;

  -- Already there. An undone row is returned unchanged and never re-added (rule 4).
  select * into v_row from public.event_appearance
   where edition_id = p_edition_id and person_id = p_person_id and role = p_role
   for update;
  if v_row.review_status = 'undone' then
    return v_row.id;
  end if;
  if v_row.source_item_id is null and p_source_item_id is not null then
    update public.event_appearance
       set source_item_id = p_source_item_id, words = v_words,
           topic = coalesce(nullif(trim(p_topic), ''), topic), updated_at = now()
     where id = v_row.id;
    perform public.write_audit('event_appearance', v_row.id, 'source_item_id', null,
      jsonb_build_object('source_item', p_source_item_id, 'words', v_words, 'topic', nullif(trim(p_topic), '')), 'ui', null, p_source_item_id);
  end if;
  if p_review_status = 'pending' and v_row.review_status = 'kept'
     and v_row.created_by = (select auth.uid())
     and not public.event_row_decided('event_appearance', v_row.id) then
    update public.event_appearance set review_status = 'pending', updated_at = now() where id = v_row.id;
    perform public.write_audit('event_appearance', v_row.id, 'review_status', to_jsonb('kept'::text), to_jsonb('pending'::text),
      'ui', 'research row put up for review (S-local-63)', p_source_item_id);
  end if;
  -- A call without a page (a person's form, an old loader) keeps today's answer for a duplicate.
  if p_source_item_id is null then
    raise exception 'duplicate key value violates unique constraint "event_appearance_edition_id_person_id_role_key"'
      using errcode = '23505';
  end if;
  return v_row.id;
end;
$$;
revoke execute on function public.add_appearance(uuid, uuid, text, text, uuid, uuid, text, text) from public, anon;
grant execute on function public.add_appearance(uuid, uuid, text, text, uuid, uuid, text, text) to authenticated, service_role;

drop function public.add_event_presence(uuid, uuid, text, uuid, text);
create function public.add_event_presence(
  p_account_id uuid,
  p_edition_id uuid,
  p_role text,
  p_source_item_id uuid,
  p_words text,
  p_review_status text default 'kept'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_row public.event_presence%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_review_status is null or p_review_status not in ('pending', 'kept') then
    raise exception 'review status must be pending or kept' using errcode = '22023';
  end if;
  if not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002', hint = 'unknown_page';
  end if;
  insert into public.event_presence (edition_id, account_id, role, source_item_id, words, review_status)
  values (p_edition_id, p_account_id, p_role, p_source_item_id, trim(p_words), p_review_status)
  on conflict (account_id, edition_id, role) do nothing
  returning id into v_id;
  if v_id is not null then
    perform public.write_audit('event_presence', v_id, null, null,
      jsonb_build_object('account', p_account_id, 'edition', p_edition_id, 'role', p_role, 'review_status', p_review_status),
      'ui', null, p_source_item_id);
    return v_id;
  end if;

  -- Already there: an undone row is returned unchanged (rule 4); the caller's own kept row that no person kept
  -- becomes pending when the caller asks for pending.
  select * into v_row from public.event_presence
   where account_id = p_account_id and edition_id = p_edition_id and role = p_role
   for update;
  if p_review_status = 'pending' and v_row.review_status = 'kept'
     and v_row.created_by = (select auth.uid())
     and not public.event_row_decided('event_presence', v_row.id) then
    update public.event_presence set review_status = 'pending' where id = v_row.id;
    perform public.write_audit('event_presence', v_row.id, 'review_status', to_jsonb('kept'::text), to_jsonb('pending'::text),
      'ui', 'research row put up for review (S-local-63)', p_source_item_id);
  end if;
  return v_row.id;
end;
$$;
revoke execute on function public.add_event_presence(uuid, uuid, text, uuid, text, text) from public, anon;
grant execute on function public.add_event_presence(uuid, uuid, text, uuid, text, text) to authenticated, service_role;

-- 4 -------------------------------------------------------------------------------------------------------------
-- Returns how many rows changed. Refused (P0001, hint already_reviewed) when a row is already kept or undone.
create or replace function public.keep_event_rows(p_appearance_ids uuid[] default '{}', p_presence_ids uuid[] default '{}')
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_a uuid[] := coalesce(p_appearance_ids, '{}');
  v_p uuid[] := coalesce(p_presence_ids, '{}');
  r record;
  v_n integer := 0;
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person keeps or undoes event rows' using errcode = '42501';
  end if;
  if cardinality(v_a) + cardinality(v_p) = 0 then return 0; end if;
  if cardinality(v_a) + cardinality(v_p) > 500 then
    raise exception 'at most 500 rows at a time' using errcode = '22023';
  end if;
  if exists (select 1 from public.event_appearance where id = any (v_a) and review_status <> 'pending')
     or exists (select 1 from public.event_presence where id = any (v_p) and review_status <> 'pending') then
    raise exception 'this row was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  for r in update public.event_appearance set review_status = 'kept', updated_at = now()
            where id = any (v_a) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_appearance', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('kept'::text), 'ui', null, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  for r in update public.event_presence set review_status = 'kept'
            where id = any (v_p) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_presence', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('kept'::text), 'ui', null, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke execute on function public.keep_event_rows(uuid[], uuid[]) from public, anon;
grant execute on function public.keep_event_rows(uuid[], uuid[]) to authenticated, service_role;

create or replace function public.undo_event_rows(p_appearance_ids uuid[] default '{}', p_presence_ids uuid[] default '{}', p_reason text default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_a uuid[] := coalesce(p_appearance_ids, '{}');
  v_p uuid[] := coalesce(p_presence_ids, '{}');
  v_reason text := nullif(trim(p_reason), '');
  r record;
  v_n integer := 0;
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person keeps or undoes event rows' using errcode = '42501';
  end if;
  if v_reason is null or length(v_reason) < 3 then
    raise exception 'undo needs a reason' using errcode = '22023';
  end if;
  if cardinality(v_a) + cardinality(v_p) = 0 then return 0; end if;
  if cardinality(v_a) + cardinality(v_p) > 500 then
    raise exception 'at most 500 rows at a time' using errcode = '22023';
  end if;
  if exists (select 1 from public.event_appearance where id = any (v_a) and review_status <> 'pending')
     or exists (select 1 from public.event_presence where id = any (v_p) and review_status <> 'pending') then
    raise exception 'this row was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  for r in update public.event_appearance set review_status = 'undone', updated_at = now()
            where id = any (v_a) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_appearance', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('undone'::text), 'ui', v_reason, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  for r in update public.event_presence set review_status = 'undone'
            where id = any (v_p) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_presence', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('undone'::text), 'ui', v_reason, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke execute on function public.undo_event_rows(uuid[], uuid[], text) from public, anon;
grant execute on function public.undo_event_rows(uuid[], uuid[], text) to authenticated, service_role;

-- 5 -------------------------------------------------------------------------------------------------------------
-- v_event_accounts: live definition (S-local-58 partner filter, S-local-62 has_open_deal) with undone rows left out
-- and `pending` appended (true when this row comes from a row pending review).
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
    pr.review_status = 'pending'::text AS pending
   FROM present pr
     JOIN event_edition ed ON ed.id = pr.edition_id
     JOIN event_series s ON s.id = ed.series_id
     JOIN account a ON a.id = pr.account_id
     LEFT JOIN account_dfr_profile prof ON prof.account_id = a.id
  WHERE NOT (EXISTS ( SELECT 1
           FROM partner pa
          WHERE pa.account_id = COALESCE(a.merged_into_id, a.id)));
comment on column public.v_event_accounts.pending is 'S-local-63: this row comes from an appearance or presence pending review. Undone rows are left out.';

-- v_event_reach: live definition with `pending` appended = accounts at the series known only from rows pending
-- review (they are also in `accounts`; screens say how many of those are pending).
create or replace view public.v_event_reach with (security_invoker = true) as
 SELECT s.id AS series_id,
    s.name,
    s.cadence,
    s.usual_month,
    s.usual_city,
    s.usual_country_code,
    s.website,
    (( SELECT count(*) AS count
           FROM event_edition e
          WHERE e.series_id = s.id))::integer AS editions,
    nx.id AS next_edition_id,
    nx.edition_label AS next_label,
    nx.start_date AS next_start,
    nx.status AS next_status,
    nx.year AS next_year,
    lt.id AS latest_edition_id,
    lt.edition_label AS latest_label,
    lt.start_date AS latest_start,
    lt.year AS latest_year,
    count(DISTINCT ea.person_id) FILTER (WHERE ea.is_champion)::integer AS champions,
    count(DISTINCT ea.person_id) FILTER (WHERE ea.is_champion AND ea.tier = 1)::integer AS tier1_champions,
    count(DISTINCT ea.account_id) FILTER (WHERE ea.has_open_lead)::integer AS leads,
    count(DISTINCT ea.account_id) FILTER (WHERE ea.is_customer)::integer AS customers,
    count(DISTINCT ea.account_id) FILTER (WHERE ea.tier = ANY (ARRAY[1, 2]))::integer AS target_accounts,
    count(DISTINCT ea.person_id)::integer AS people,
    count(DISTINCT ea.account_id)::integer AS accounts,
    (( SELECT count(DISTINCT vp.account_id) AS count
           FROM v_event_partners vp
          WHERE vp.series_id = s.id))::integer AS partners,
    (count(DISTINCT ea.account_id) - count(DISTINCT ea.account_id) FILTER (WHERE NOT ea.pending))::integer AS pending
   FROM event_series s
     LEFT JOIN v_event_accounts ea ON ea.series_id = s.id
     LEFT JOIN LATERAL ( SELECT e.id,
            e.edition_label,
            e.start_date,
            e.status,
            e.year
           FROM event_edition e
          WHERE e.series_id = s.id AND (e.status = ANY (ARRAY['expected'::text, 'confirmed'::text])) AND COALESCE(e.end_date, e.start_date, make_date(COALESCE(e.year::integer, 1990), 12, 31)) >= CURRENT_DATE
          ORDER BY (COALESCE(e.start_date, make_date(COALESCE(e.year::integer, 2100), COALESCE(s.usual_month::integer, 1), 1)))
         LIMIT 1) nx ON true
     LEFT JOIN LATERAL ( SELECT e.id,
            e.edition_label,
            e.start_date,
            e.year
           FROM event_edition e
          WHERE e.series_id = s.id AND (e.status = 'past'::text OR COALESCE(e.end_date, e.start_date) < CURRENT_DATE)
          ORDER BY (COALESCE(e.start_date, make_date(COALESCE(e.year::integer, 1990), 1, 1))) DESC
         LIMIT 1) lt ON true
  GROUP BY s.id, nx.id, nx.edition_label, nx.start_date, nx.status, nx.year, lt.id, lt.edition_label, lt.start_date, lt.year;
comment on column public.v_event_reach.pending is 'S-local-63: accounts at the series known only from appearances or presences pending review.';

-- v_event_partners: live definition; undone rows left out, the appearance's own page and words (were null), and
-- review_status + row_id (the appearance or presence id) appended for Keep / Undo on the partner page.
create or replace view public.v_event_partners with (security_invoker = true) as
 WITH present AS (
         SELECT pr_1.edition_id,
            pr_1.account_id,
            'presence'::text AS via,
            pr_1.role,
            NULL::uuid AS person_id,
            NULL::text AS person_name,
            pr_1.source_item_id,
            pr_1.words,
            pr_1.review_status,
            pr_1.id AS row_id
           FROM event_presence pr_1
          WHERE pr_1.review_status <> 'undone'::text
        UNION ALL
         SELECT ap.edition_id,
            e.account_id,
            'person'::text AS text,
            ap.role,
            ap.person_id,
            p.full_name,
            ap.source_item_id,
            ap.words,
            ap.review_status,
            ap.id
           FROM event_appearance ap
             JOIN person p ON p.id = ap.person_id AND p.merged_into_id IS NULL
             JOIN employment e ON e.person_id = ap.person_id AND e.end_date IS NULL
          WHERE ap.review_status <> 'undone'::text
        )
 SELECT pr.edition_id,
    ed.series_id,
    s.name AS series_name,
    ed.edition_label,
    ed.year,
    ed.start_date,
    ed.end_date,
    ed.city,
    ed.status AS edition_status,
    pt.id AS partner_id,
    a.id AS account_id,
    a.canonical_name AS partner_name,
    pt.partner_type,
    pr.via,
    pr.role,
    pr.person_id,
    pr.person_name,
    pr.source_item_id,
    pr.words,
    pr.review_status,
    pr.row_id
   FROM present pr
     JOIN partner pt ON pt.account_id = pr.account_id
     JOIN account a ON a.id = pt.account_id
     JOIN event_edition ed ON ed.id = pr.edition_id
     JOIN event_series s ON s.id = ed.series_id;

-- v_champion_profile and v_contact_list: live definitions, undone appearances left out.
create or replace view public.v_champion_profile with (security_invoker = true) as
 SELECT c.subject_person_id AS person_id,
    'fact'::text AS item_kind,
    c.claim_type AS item_type,
    c.id AS claim_id,
    NULL::uuid AS item_id,
    c.value,
    c.event_date,
    c.date_precision,
    COALESCE(c.confidence_override, c.confidence) AS confidence,
    c.subject_account_id AS account_id,
    c.created_at
   FROM claim c
  WHERE c.subject_person_id IS NOT NULL AND c.status <> 'archived'::text AND (c.claim_type = ANY (ARRAY['person_role'::text, 'kundali.statement'::text, 'kundali.past_work'::text, 'kundali.team'::text, 'kundali.network_path'::text]))
UNION ALL
 SELECT ea.person_id,
    'appearance'::text AS item_kind,
    ea.role AS item_type,
    ea.evidence_claim_id AS claim_id,
    ea.id AS item_id,
    jsonb_build_object('edition_id', ea.edition_id, 'series', s.name, 'edition', ed.edition_label, 'city', ed.city, 'topic', ea.topic) AS value,
    ed.start_date AS event_date,
    ed.date_precision,
    NULL::text AS confidence,
    NULL::uuid AS account_id,
    ea.created_at
   FROM event_appearance ea
     JOIN event_edition ed ON ed.id = ea.edition_id
     JOIN event_series s ON s.id = ed.series_id
  WHERE ea.review_status <> 'undone'::text
UNION ALL
 SELECT cm.person_id,
    'membership'::text AS item_kind,
    COALESCE(cm.role, 'member'::text) AS item_type,
    cm.evidence_claim_id AS claim_id,
    cm.id AS item_id,
    jsonb_build_object('community_id', cm.community_id, 'community', co.name, 'until', cm.until) AS value,
    cm.since AS event_date,
        CASE
            WHEN cm.since IS NULL THEN NULL::text
            ELSE 'day'::text
        END AS date_precision,
    NULL::text AS confidence,
    NULL::uuid AS account_id,
    cm.created_at
   FROM community_membership cm
     JOIN community co ON co.id = cm.community_id;

create or replace view public.v_contact_list with (security_invoker = true) as
 WITH pairs AS (
         SELECT e.person_id,
            e.account_id
           FROM employment e
        UNION
         SELECT ch_1.person_id,
            ch_1.agency_account_id
           FROM champion ch_1
          WHERE ch_1.program = 'dfr'::text
        )
 SELECT p.id AS person_id,
    p.full_name,
    p.native_name,
    a.id AS account_id,
    a.canonical_name AS account_name,
    a.country_code,
    a.owner_user_id,
    prof.agency_type,
    COALESCE(prof.fit_override, prof.tier) AS tier,
    ch.id AS champion_id,
    ch.contact_status,
    ch.contact_status_origin,
    ch.contact_status_set_by,
    ch.contact_status_set_at,
    ai.status_value AS ai_proposed_status,
    ai.id AS ai_answer_id,
    j.id AS employment_id,
    j.title,
    j.title_native,
    j.last_verified_at AS role_last_confirmed,
    j.end_date AS employment_end_date,
    j.end_date IS NOT NULL AND j.end_date <= CURRENT_DATE AS is_former,
        CASE
            WHEN (EXISTS ( SELECT 1
               FROM person_email pe
              WHERE pe.person_id = p.id AND pe.status = 'valid'::text)) THEN 'verified'::text
            WHEN (EXISTS ( SELECT 1
               FROM person_email pe
              WHERE pe.person_id = p.id AND pe.status = 'risky'::text)) THEN 'unverified'::text
            ELSE 'not_found'::text
        END AS email_state,
    nx.edition_id AS next_edition_id,
    nx.event_name AS next_event_name,
    nx.start_date AS next_event_date,
    nx.series_id AS next_series_id
   FROM pairs pr
     JOIN person p ON p.id = pr.person_id AND p.merged_into_id IS NULL
     JOIN account a ON a.id = pr.account_id AND a.merged_into_id IS NULL
     LEFT JOIN account_dfr_profile prof ON prof.account_id = a.id
     LEFT JOIN champion ch ON ch.person_id = p.id AND ch.agency_account_id = a.id AND ch.program = 'dfr'::text
     LEFT JOIN LATERAL ( SELECT e.id,
            e.title,
            e.title_native,
            e.last_verified_at,
            e.end_date
           FROM employment e
          WHERE e.person_id = p.id AND e.account_id = a.id
          ORDER BY e.end_date NULLS FIRST, e.start_date DESC NULLS LAST, e.created_at DESC
         LIMIT 1) j ON true
     LEFT JOIN LATERAL ( SELECT r.id,
            r.value #>> '{}'::text[] AS status_value
           FROM research_answer r
          WHERE r.person_id = p.id AND r.account_id = a.id AND r.field = 'contact_status'::text AND r.status = 'proposed'::text
          ORDER BY r.created_at DESC
         LIMIT 1) ai ON true
     LEFT JOIN LATERAL ( SELECT ed.id AS edition_id,
            s.id AS series_id,
            TRIM(BOTH FROM (s.name || ' '::text) || COALESCE(ed.edition_label, ed.year::text, ''::text)) AS event_name,
            ed.start_date
           FROM event_appearance ap
             JOIN event_edition ed ON ed.id = ap.edition_id
             JOIN event_series s ON s.id = ed.series_id
          WHERE ap.person_id = p.id AND ap.review_status <> 'undone'::text AND COALESCE(ed.end_date, ed.start_date) >= CURRENT_DATE
          ORDER BY ed.start_date
         LIMIT 1) nx ON true
  WHERE NOT (EXISTS ( SELECT 1
           FROM block_list b
          WHERE b.undone_at IS NULL AND b.target_kind = 'person'::text AND b.person_id = p.id));

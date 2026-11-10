-- P9e — Events (owner decision 15; S-local-23c, approved 2 Nov 2026).
-- PRD 2.2 ("the 2027 event roadmap is built from the events where our champions
-- already speak and attend"), FR-EVT-1..7, 6.5, Appendix D.
--
-- 1. event_presence: an account at an edition (exhibitor, presenter, delegation),
--    with the page and its words (exhibitor lists often name only the organisation).
--    RPC add_event_presence (evidence.write, audited); merge_account re-points it.
-- 2. set_edition_dates: the organiser published dates → the edition is Confirmed
--    (FR-EVT-5). Expected next editions use the existing create_edition (status
--    'expected', month precision from the series' usual month).
-- 3. v_event_accounts: per edition, every account there, through its people
--    (appearance → current job) or itself (presence), with tier, open lead,
--    customer and champion flags.
-- 4. v_event_reach / v_community_reach: per event (series) and community, plain
--    counts across all editions: champions (Tier 1 champions apart, FR-EVT-7),
--    leads, customers, target accounts (Tier 1/2), people; next and latest edition.
-- 5. v_account_timeline gains event rows (buying signals, origin 'event').

-- ===========================================================================
-- 1. event_presence
-- ===========================================================================
create table public.event_presence (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.event_edition (id),
  account_id uuid not null references public.account (id),
  role text not null check (role in ('exhibitor', 'presenter', 'delegation', 'sponsor')),
  source_item_id uuid not null references public.source_item (id),
  words text not null check (length(trim(words)) > 0),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  unique (account_id, edition_id, role)
);
create index event_presence_edition_idx on public.event_presence (edition_id);
comment on table public.event_presence is 'An account at an event edition (P9e, FR-EVT-3 for organisations): role, the saved page and its words. Mentions before records: the account and edition exist already.';

alter table public.event_presence enable row level security;
revoke all on public.event_presence from anon;
revoke insert, update, delete, truncate on public.event_presence from authenticated;
grant select on public.event_presence to authenticated;
create policy event_presence_read on public.event_presence for select to authenticated using ((select public.authorize('evidence.write')));

-- The words are checked against the saved page by the app (checkQuote) before this is called.
create or replace function public.add_event_presence(p_account_id uuid, p_edition_id uuid, p_role text, p_source_item_id uuid, p_words text)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002', hint = 'unknown_page';
  end if;
  insert into public.event_presence (edition_id, account_id, role, source_item_id, words)
  values (p_edition_id, p_account_id, p_role, p_source_item_id, trim(p_words))
  on conflict (account_id, edition_id, role) do nothing
  returning id into v_id;
  if v_id is null then
    select id into v_id from public.event_presence where account_id = p_account_id and edition_id = p_edition_id and role = p_role;
    return v_id;
  end if;
  perform public.write_audit('event_presence', v_id, null, null, jsonb_build_object('account', p_account_id, 'edition', p_edition_id, 'role', p_role), 'ui', null, p_source_item_id);
  return v_id;
end;
$$;
revoke execute on function public.add_event_presence(uuid, uuid, text, uuid, text) from public, anon;
grant execute on function public.add_event_presence(uuid, uuid, text, uuid, text) to authenticated, service_role;

-- ===========================================================================
-- 2. Dates published → Confirmed (FR-EVT-5)
-- ===========================================================================
create or replace function public.set_edition_dates(p_edition_id uuid, p_start date, p_end date default null, p_city text default null, p_url text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  if p_start is null then
    raise exception 'a start date is needed' using errcode = 'P0001';
  end if;
  select jsonb_build_object('start', start_date, 'end', end_date, 'status', status) into v_old from public.event_edition where id = p_edition_id for update;
  if not found then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  update public.event_edition
     set start_date = p_start, end_date = coalesce(p_end, end_date), date_precision = 'day',
         city = coalesce(p_city, city), url = coalesce(p_url, url),
         status = case when p_start < current_date and coalesce(p_end, p_start) < current_date then 'past' else 'confirmed' end,
         year = extract(year from p_start)::smallint
   where id = p_edition_id;
  perform public.write_audit('event_edition', p_edition_id, 'dates', v_old, jsonb_build_object('start', p_start, 'end', p_end), 'ui', null, null);
end;
$$;
revoke execute on function public.set_edition_dates(uuid, date, date, text, text) from public, anon;
grant execute on function public.set_edition_dates(uuid, date, date, text, text) to authenticated, service_role;

-- ===========================================================================
-- 3. Accounts at each edition
-- ===========================================================================
create or replace view public.v_event_accounts
with (security_invoker = true) as
with present as (
  -- people: an appearance → the person's current job (their account at the time we look)
  select ap.edition_id, e.account_id, 'person'::text as via, ap.role, ap.person_id, p.full_name as person_name
  from public.event_appearance ap
  join public.person p on p.id = ap.person_id and p.merged_into_id is null
  join public.employment e on e.person_id = ap.person_id and e.end_date is null
  union all
  select pr.edition_id, pr.account_id, 'presence', pr.role, null::uuid, null::text
  from public.event_presence pr
)
select pr.edition_id,
       ed.series_id,
       s.name as series_name,
       ed.edition_label,
       ed.year,
       ed.start_date,
       ed.status as edition_status,
       s.usual_month,
       ed.created_at,
       coalesce(a.merged_into_id, a.id) as account_id,
       a.canonical_name as account_name,
       pr.via,
       pr.role,
       pr.person_id,
       pr.person_name,
       prof.tier,
       exists (select 1 from public.champion ch where ch.person_id = pr.person_id and ch.agency_account_id = a.id and ch.status <> 'lost') as is_champion,
       exists (select 1 from public.lead l where l.account_id = a.id and l.status <> 'disqualified') as has_open_lead,
       exists (select 1 from public.crm_link c where c.account_id = a.id and c.kind = 'customer' and c.crm_status = 'live' and c.gone_at is null) as is_customer
from present pr
join public.event_edition ed on ed.id = pr.edition_id
join public.event_series s on s.id = ed.series_id
join public.account a on a.id = pr.account_id
left join public.account_dfr_profile prof on prof.account_id = a.id;
comment on view public.v_event_accounts is 'Every account at an event edition, through its people (appearance → current job) or itself (event_presence), with tier, champion, open lead and customer flags (P9e).';
revoke all on public.v_event_accounts from anon;
grant select on public.v_event_accounts to authenticated;

-- ===========================================================================
-- 4. Reach per event and per community (plain counts, FR-EVT-7 widened by owner decision 15)
-- ===========================================================================
create or replace view public.v_event_reach
with (security_invoker = true) as
select s.id as series_id,
       s.name,
       s.cadence,
       s.usual_month,
       s.usual_city,
       s.usual_country_code,
       s.website,
       (select count(*) from public.event_edition e where e.series_id = s.id)::integer as editions,
       nx.id as next_edition_id, nx.edition_label as next_label, nx.start_date as next_start, nx.status as next_status, nx.year as next_year,
       lt.id as latest_edition_id, lt.edition_label as latest_label, lt.start_date as latest_start, lt.year as latest_year,
       count(distinct ea.person_id) filter (where ea.is_champion)::integer as champions,
       count(distinct ea.person_id) filter (where ea.is_champion and ea.tier = 1)::integer as tier1_champions,
       count(distinct ea.account_id) filter (where ea.has_open_lead)::integer as leads,
       count(distinct ea.account_id) filter (where ea.is_customer)::integer as customers,
       count(distinct ea.account_id) filter (where ea.tier in (1, 2))::integer as target_accounts,
       count(distinct ea.person_id)::integer as people,
       count(distinct ea.account_id)::integer as accounts
from public.event_series s
left join public.v_event_accounts ea on ea.series_id = s.id
left join lateral (
  select e.id, e.edition_label, e.start_date, e.status, e.year from public.event_edition e
  where e.series_id = s.id and e.status in ('expected', 'confirmed')
    and coalesce(e.end_date, e.start_date, make_date(coalesce(e.year, 1990), 12, 31)) >= current_date
  order by coalesce(e.start_date, make_date(coalesce(e.year, 2100), coalesce(s.usual_month, 1), 1))
  limit 1
) nx on true
left join lateral (
  select e.id, e.edition_label, e.start_date, e.year from public.event_edition e
  where e.series_id = s.id and (e.status = 'past' or coalesce(e.end_date, e.start_date) < current_date)
  order by coalesce(e.start_date, make_date(coalesce(e.year, 1990), 1, 1)) desc
  limit 1
) lt on true
group by s.id, nx.id, nx.edition_label, nx.start_date, nx.status, nx.year, lt.id, lt.edition_label, lt.start_date, lt.year;
comment on view public.v_event_reach is 'Per event (series), across all editions: champions (Tier 1 apart), leads, customers, target accounts (Tier 1/2), people and accounts; next and latest edition (P9e, FR-EVT-5/7).';
revoke all on public.v_event_reach from anon;
grant select on public.v_event_reach to authenticated;

create or replace view public.v_community_reach
with (security_invoker = true) as
with members as (
  select m.community_id, m.person_id, e.account_id, prof.tier,
         exists (select 1 from public.champion ch where ch.person_id = m.person_id and ch.agency_account_id = e.account_id and ch.status <> 'lost') as is_champion,
         exists (select 1 from public.lead l where l.account_id = e.account_id and l.status <> 'disqualified') as has_open_lead,
         exists (select 1 from public.crm_link c where c.account_id = e.account_id and c.kind = 'customer' and c.crm_status = 'live' and c.gone_at is null) as is_customer
  from public.community_membership m
  join public.person p on p.id = m.person_id and p.merged_into_id is null
  left join public.employment e on e.person_id = m.person_id and e.end_date is null
  left join public.account_dfr_profile prof on prof.account_id = e.account_id
  where m.until is null or m.until >= current_date
)
select c.id as community_id, c.name, c.community_type, c.platform, c.url,
       count(distinct mb.person_id) filter (where mb.is_champion)::integer as champions,
       count(distinct mb.person_id) filter (where mb.is_champion and mb.tier = 1)::integer as tier1_champions,
       count(distinct mb.account_id) filter (where mb.has_open_lead)::integer as leads,
       count(distinct mb.account_id) filter (where mb.is_customer)::integer as customers,
       count(distinct mb.account_id) filter (where mb.tier in (1, 2))::integer as target_accounts,
       count(distinct mb.person_id)::integer as people
from public.community c
left join members mb on mb.community_id = c.id
group by c.id;
comment on view public.v_community_reach is 'Per community: current members who are champions (Tier 1 apart), and their accounts that are leads, customers or Tier 1/2 (P9e, FR-EVT-7).';
revoke all on public.v_community_reach from anon;
grant select on public.v_community_reach to authenticated;

-- ===========================================================================
-- 5. Buying signals: event rows
-- ===========================================================================
create or replace view public.v_account_timeline
with (security_invoker = true) as
select c.subject_account_id as account_id,
       c.claim_type as kind,
       'fact'::text as origin,
       coalesce(d.known_date::timestamptz, c.created_at) as occurred_at,
       c.id as ref_id,
       null::uuid as source_item_id,
       coalesce(c.confidence_override, c.confidence) as status,
       null::text as title,
       jsonb_build_object('stage', c.stage, 'value', c.value, 'dateStated', d.date_stated) as detail
from public.claim c
left join public.v_claim_dates d on d.claim_id = c.id
where c.subject_account_id is not null
  and c.status <> 'archived'
  and c.claim_type in ('stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role')
union all
select r.account_id,
       'ai_suggestion',
       'ai_suggestion',
       max(r.created_at),
       null::uuid,
       r.source_item_id,
       'pending_review',
       si.title,
       jsonb_build_object('count', count(*), 'questions', jsonb_agg(distinct r.question))
from public.research_answer r
join public.source_item si on si.id = r.source_item_id
where r.status = 'proposed' and r.account_id is not null
group by r.account_id, r.source_item_id, si.title
union all
select t.account_id,
       'tender_notice',
       'integration',
       coalesce(t.published_on::timestamptz, t.first_seen_at),
       t.id,
       t.source_item_id,
       t.lifecycle,
       coalesce(t.title_en, t.title),
       jsonb_build_object('deadlineAt', t.deadline_at, 'bidStage', t.bid_stage)
from public.v_tender_list t
where t.account_id is not null
  and coalesce(t.triage_status, 'to_read') <> 'dismissed'
  and coalesce(t.word_sort, 'relevant') <> 'noise'
union all
select w.target_account_id,
       'warm_intro',
       'crm',
       w.first_seen_at,
       w.id,
       null::uuid,
       w.strength,
       w.words,
       jsonb_build_object('linkType', w.link_type)
from public.warm_path w
where w.status = 'suggested'
union all
select r.account_id,
       'research_run',
       'research',
       r.started_at,
       r.id,
       null::uuid,
       r.status,
       null::text,
       jsonb_build_object('proposals', r.proposals_created)
from public.ai_run r
where r.step = 'research' and r.account_id is not null and r.status in ('succeeded', 'failed')
union all
select s.account_id,
       'stale_' || s.kind,
       'stale',
       coalesce(s.since, now()),
       s.ref_id,
       null::uuid,
       'stale',
       s.label,
       jsonb_build_object('personId', s.person_id)
from public.v_stale_records s
union all
-- P9e: the account's people at an event, and the account itself at an event.
select ea.account_id,
       'event_' || ea.via,
       'event',
       coalesce(ea.start_date::timestamptz, make_date(ea.year, coalesce(ea.usual_month, 1), 1)::timestamptz, ea.created_at),
       ea.edition_id,
       null::uuid,
       ea.edition_status,
       ea.series_name || ' ' || ea.edition_label,
       jsonb_build_object('role', ea.role, 'personName', ea.person_name, 'seriesId', ea.series_id)
from public.v_event_accounts ea;


-- ===========================================================================
-- 6. merge_account re-points event_presence (accounts CLAUDE.md: every table pointing at account)
-- ===========================================================================
create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_id uuid;
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge an account into itself' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  -- Lock both rows in id order (no deadlock, no cycle from a concurrent reverse merge).
  perform 1 from public.account where id in (p_loser, p_winner) order by id for update;
  select count(*) into v_n from public.account where id in (p_loser, p_winner);
  if v_n <> 2 then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.account where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the accounts is already merged' using errcode = 'P0001';
  end if;

  -- Hierarchy: children of the loser move to the winner; a winner that hung under the loser takes the loser's parent.
  update public.account set parent_account_id = (select parent_account_id from public.account where id = p_loser)
   where id = p_winner and parent_account_id = p_loser;
  update public.account set parent_account_id = p_winner where parent_account_id = p_loser and id <> p_winner;

  -- Aliases move unless the winner already has the same name.
  update public.account_alias al set account_id = p_winner
   where al.account_id = p_loser
     and not exists (select 1 from public.account_alias w
                     where w.account_id = p_winner
                       and public.f_unaccent(lower(w.alias)) = public.f_unaccent(lower(al.alias)));

  update public.account_relationship set from_account_id = p_winner
   where from_account_id = p_loser and to_account_id <> p_winner;
  update public.account_relationship set to_account_id = p_winner
   where to_account_id = p_loser and from_account_id <> p_winner;
  update public.suppression set account_id = p_winner where account_id = p_loser;

  -- Jobs: a person's current job at the loser moves unless they already hold a current job at the winner.
  for v_id in
    select e.id from public.employment e
     where e.account_id = p_loser and e.end_date is null
       and exists (select 1 from public.employment w
                   where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null)
  loop
    perform public.merge_note('employment', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.employment e set account_id = p_winner
   where e.account_id = p_loser
     and not (e.end_date is null
              and exists (select 1 from public.employment w
                          where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null));

  update public.claim set subject_account_id = p_winner where subject_account_id = p_loser;
  update public.mention set resolved_account_id = p_winner where resolved_account_id = p_loser;
  update public.event_series set organiser_account_id = p_winner where organiser_account_id = p_loser;

  -- Champions (P6a): unique per person × agency × program.
  for v_id in
    select c.id from public.champion c
     where c.agency_account_id = p_loser
       and exists (select 1 from public.champion w
                   where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program)
  loop
    perform public.merge_note('champion', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.champion c set agency_account_id = p_winner
   where c.agency_account_id = p_loser
     and not exists (select 1 from public.champion w
                     where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program);

  -- Blocks (P6b): an active block on the loser moves unless the winner has the same active block.
  for v_id in
    select b.id from public.block_list b
     where b.account_id = p_loser and b.undone_at is null
       and exists (select 1 from public.block_list w
                   where w.account_id = p_winner and w.undone_at is null
                     and w.target_kind = b.target_kind and w.key_norm = b.key_norm)
  loop
    perform public.merge_note('block_list', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.block_list b set account_id = p_winner
   where b.account_id = p_loser
     and not (b.undone_at is null
              and exists (select 1 from public.block_list w
                          where w.account_id = p_winner and w.undone_at is null
                            and w.target_kind = b.target_kind and w.key_norm = b.key_norm));

  -- Research answers (P6d) and universe import rows (P6d).
  update public.research_answer set account_id = p_winner where account_id = p_loser;
  update public.import_row set match_account_id = p_winner where match_account_id = p_loser;
  update public.import_row set account_id = p_winner where account_id = p_loser;

  -- SCUBA / DFR profile: one per account. The winner's profile stands; the loser's is kept on the loser.
  if exists (select 1 from public.account_dfr_profile where account_id = p_loser) then
    if exists (select 1 from public.account_dfr_profile where account_id = p_winner) then
      perform public.merge_note('account_dfr_profile', p_loser, p_loser, p_winner, p_reason);
    else
      update public.account_dfr_profile set account_id = p_winner where account_id = p_loser;
    end if;
  end if;

  -- CRM links and warm paths (P6c). A warm path that would clash with one the
  -- winner already has stays on the loser; open suggestions there are marked
  -- gone (the next sync recomputes them); decided rows get an audit line.
  update public.crm_link set account_id = p_winner where account_id = p_loser;
  update public.crm_link set candidate_account_id = p_winner where candidate_account_id = p_loser;
  update public.crm_link set rejected_account_ids = array_replace(rejected_account_ids, p_loser, p_winner) where p_loser = any (rejected_account_ids);
  update public.warm_path w set target_account_id = p_winner
   where w.target_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = p_winner and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  update public.warm_path w set connector_account_id = p_winner
   where w.connector_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = w.target_account_id and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = p_winner
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  for v_id in select id from public.warm_path
    where (target_account_id = p_loser or connector_account_id = p_loser) and status in ('used', 'not_useful') loop
    perform public.merge_note('warm_path', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.warm_path set status = 'gone'
   where (target_account_id = p_loser or connector_account_id = p_loser) and status = 'suggested';

  -- Account at an event (P9e, S-local-23c): unique per account × edition × role.
  for v_id in
    select p.id from public.event_presence p
     where p.account_id = p_loser
       and exists (select 1 from public.event_presence w where w.account_id = p_winner and w.edition_id = p.edition_id and w.role = p.role)
  loop
    perform public.merge_note('event_presence', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.event_presence p set account_id = p_winner
   where p.account_id = p_loser
     and not exists (select 1 from public.event_presence w where w.account_id = p_winner and w.edition_id = p.edition_id and w.role = p.role);

  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;


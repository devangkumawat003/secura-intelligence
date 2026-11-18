-- S-local-33 follow-up: v_contact_list gains next_series_id (the Events page is per series, /events/[id]).
-- Same columns as 20261110201500 plus one at the end.
create or replace view public.v_contact_list with (security_invoker = true) as
with pairs as (
  select e.person_id, e.account_id from public.employment e
  union
  select ch.person_id, ch.agency_account_id from public.champion ch where ch.program = 'dfr'
)
select
  p.id as person_id,
  p.full_name,
  p.native_name,
  a.id as account_id,
  a.canonical_name as account_name,
  a.country_code,
  a.owner_user_id,
  prof.agency_type,
  coalesce(prof.fit_override, prof.tier) as tier,
  ch.id as champion_id,
  ch.contact_status,
  ch.contact_status_origin,
  ch.contact_status_set_by,
  ch.contact_status_set_at,
  ai.status_value as ai_proposed_status,
  ai.id as ai_answer_id,
  j.id as employment_id,
  j.title,
  j.title_native,
  j.last_verified_at as role_last_confirmed,
  j.end_date as employment_end_date,
  (j.end_date is not null and j.end_date <= current_date) as is_former,
  case
    when exists (select 1 from public.person_email pe where pe.person_id = p.id and pe.status = 'valid') then 'verified'
    when exists (select 1 from public.person_email pe where pe.person_id = p.id and pe.status = 'risky') then 'unverified'
    else 'not_found'
  end as email_state,
  nx.edition_id as next_edition_id,
  nx.event_name as next_event_name,
  nx.start_date as next_event_date,
  nx.series_id as next_series_id
from pairs pr
join public.person p on p.id = pr.person_id and p.merged_into_id is null
join public.account a on a.id = pr.account_id and a.merged_into_id is null
left join public.account_dfr_profile prof on prof.account_id = a.id
left join public.champion ch on ch.person_id = p.id and ch.agency_account_id = a.id and ch.program = 'dfr'
left join lateral (
  select e.id, e.title, e.title_native, e.last_verified_at, e.end_date
    from public.employment e
   where e.person_id = p.id and e.account_id = a.id
   order by e.end_date nulls first, e.start_date desc nulls last, e.created_at desc
   limit 1
) j on true
left join lateral (
  select r.id, r.value #>> '{}' as status_value
    from public.research_answer r
   where r.person_id = p.id and r.account_id = a.id and r.field = 'contact_status' and r.status = 'proposed'
   order by r.created_at desc
   limit 1
) ai on true
left join lateral (
  select ed.id as edition_id, s.id as series_id, trim(s.name || ' ' || coalesce(ed.edition_label, ed.year::text, '')) as event_name, ed.start_date
    from public.event_appearance ap
    join public.event_edition ed on ed.id = ap.edition_id
    join public.event_series s on s.id = ed.series_id
   where ap.person_id = p.id
     and coalesce(ed.end_date, ed.start_date) >= current_date
   order by ed.start_date
   limit 1
) nx on true
where not exists (
  select 1 from public.block_list b
   where b.undone_at is null and b.target_kind = 'person' and b.person_id = p.id
);


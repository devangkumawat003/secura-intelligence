-- S-local-80 (pre-approved with remediation plan Phase 5 item 5, 19 Nov 2026): one count of what is pending review.
-- The sidebar badge added accounts + names + unreadable pages + accounts with automatic additions for every
-- country, the bell called that sum "AI suggestions", the AI suggestions tab counted suggestions and the account
-- page counted facts. Now every surface reads review_counts(p_country): one number per Review queue tab, each in
-- its own unit, filtered by the Scope country, computed live (each part runs in 1–60 ms on dev).
--
--   tab                    unit                                    country
--   AI suggestions         accounts with open AI suggestions       the account's
--   Added automatically    accounts with pending Auto-accept items the account's
--   Match review           names (spelling + country) to match     the name's (mention context)
--   Processing errors      unreadable pages                        the first source (feed) that found the page
--   Came back              blocked items that came back            the block's, else the blocked account's
--   Events                 event rows pending review               the edition's
--
-- A page with no source, a block with no country and an edition with no country count only under All countries.
-- review_counts raises when the caller may not read the queue (it never answers zeros for "not allowed").

-- 1 ------------------------------------------------------------------------------------------------------
-- Came back: the country of the block (name blocks carry it, S-local-16b), else of the blocked account.
create or replace view public.v_came_back
with (security_invoker = true) as
select h.id as hit_id, h.created_at, h.raw_text, h.origin, h.mention_id, h.source_item_id,
       b.id as block_id, b.target_kind, b.strength, b.label, b.reason, b.note, b.blocked_at,
       u.display_name as blocked_by_name,
       si.title as item_title, si.url as item_url,
       coalesce(b.country_code, ba.country_code) as country_code
from public.block_hit h
join public.block_list b on b.id = h.block_id
left join public.app_user u on u.id = b.blocked_by
left join public.source_item si on si.id = h.source_item_id
left join public.account ba on ba.id = b.account_id
where h.status = 'waiting';

-- 2 ------------------------------------------------------------------------------------------------------
-- Processing errors: one row per unreadable page with the first source that found it (earliest feed_hit).
create or replace view public.v_unreadable_page
with (security_invoker = true) as
select t.source_item_id, t.readable_note, t.updated_at,
       si.title, si.url,
       fh.feed_id, f.name as feed_name, f.country
  from public.page_triage t
  join public.source_item si on si.id = t.source_item_id
  left join lateral (
    select h.feed_id from public.feed_hit h
     where h.source_item_id = t.source_item_id
     order by h.found_at, h.id
     limit 1
  ) fh on true
  left join public.feed f on f.id = fh.feed_id
 where not t.readable and t.status = 'to_read';
comment on view public.v_unreadable_page is
  'S-local-80: pages a source found but could not read (Review queue › Processing errors), with the first source that found them and its country.';
revoke all on public.v_unreadable_page from anon;
grant select on public.v_unreadable_page to authenticated;

-- 3 ------------------------------------------------------------------------------------------------------
-- Added automatically: accounts with Auto-accept batches nobody has kept or undone (owner decision 23).
create or replace view public.v_auto_accept_account
with (security_invoker = true) as
select b.account_id, a.canonical_name, a.country_code,
       count(*) as batches, sum(b.items) as items,
       min(b.created_at) as oldest_at, max(b.created_at) as newest_at
  from public.auto_accept_batch b
  join public.account a on a.id = b.account_id
 where b.review_state = 'pending' and b.items > 0
 group by b.account_id, a.canonical_name, a.country_code;
comment on view public.v_auto_accept_account is
  'S-local-80: accounts with pending Auto-accept batches (Review queue › Added automatically), one row per account.';
revoke all on public.v_auto_accept_account from anon;
grant select on public.v_auto_accept_account to authenticated;

-- 4 ------------------------------------------------------------------------------------------------------
create or replace function public.review_counts(p_country text default null)
returns jsonb
language plpgsql
stable
security invoker
set search_path = ''
as $$
declare
  v_c text := nullif(upper(trim(coalesce(p_country, ''))), '');
begin
  if not ((select public.authorize('evidence.write')) or (select public.is_service_role())) then
    raise exception 'Not allowed: evidence.write' using errcode = '42501';
  end if;
  return jsonb_build_object(
    'accounts_with_suggestions', (select count(*) from public.v_review_queue q where v_c is null or q.country_code = v_c),
    'suggestions', (select coalesce(sum(q.open_answers), 0) from public.v_review_queue q where v_c is null or q.country_code = v_c),
    'accounts_added_automatically', (select count(*) from public.v_auto_accept_account x where v_c is null or x.country_code = v_c),
    'names', (select count(*) from public.v_pending_names n where v_c is null or n.country = v_c),
    'unreadable_pages', (select count(*) from public.v_unreadable_page p where v_c is null or p.country = v_c),
    'came_back', (select count(*) from public.v_came_back c where v_c is null or c.country_code = v_c),
    'event_rows', (select count(*) from public.event_appearance ea join public.event_edition e on e.id = ea.edition_id
                    where ea.review_status = 'pending' and (v_c is null or e.country_code = v_c))
                + (select count(*) from public.event_presence ep join public.event_edition e on e.id = ep.edition_id
                    where ep.review_status = 'pending' and (v_c is null or e.country_code = v_c)),
    'country', v_c,
    'counted_at', now()
  );
end;
$$;
comment on function public.review_counts(text) is
  'S-local-80: what is pending review, per Review queue tab in its own unit, for one country (null = all). The sidebar badge, the bell, the tabs and the Dashboard all read this.';
revoke execute on function public.review_counts(text) from public, anon;
grant execute on function public.review_counts(text) to authenticated, service_role;

notify pgrst, 'reload schema';

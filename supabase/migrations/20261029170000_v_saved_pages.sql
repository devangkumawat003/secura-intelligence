-- All saved pages (latest version of each URL), with how much has been marked on them.
-- Backs the Review → "All pages" tab (owner request, 29 Oct 2026).
create view public.v_saved_pages
with (security_invoker = true) as
select si.id as source_item_id,
       si.title,
       si.url,
       si.publisher,
       si.publish_date,
       si.tier,
       si.fetched_at,
       si.language,
       si.is_primary_publisher,
       si.origin_item_id,
       si.derivation,
       (select count(*) from public.mention m where m.source_item_id = si.id) as mention_count,
       (select count(*) from public.claim_evidence e where e.source_item_id = si.id) as evidence_count
from public.source_item si
where not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id);

revoke all on public.v_saved_pages from anon;
grant select on public.v_saved_pages to authenticated;

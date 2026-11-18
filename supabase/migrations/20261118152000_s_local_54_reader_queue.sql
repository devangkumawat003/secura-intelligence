-- S-local-54 (owner decision 25, 17 Nov 2026, audit point 2): the reader queue
--   * leaves out a page after 3 failed reads (it shows under Processing errors; Read with AI still reads it),
--   * no longer hides a page forever behind a read stuck at 'running': after 30 minutes it is queued again,
--   * is read newest first by the worker (10 newest + 10 oldest per job, extraction/server/worker.ts), so new
--     radar finds do not wait behind the backlog. The view itself is ordered newest first.
create or replace view public.v_ai_reader_queue
with (security_invoker = true) as
select si.id as source_item_id, si.url, si.title, si.tier, si.source_id, si.fetched_at, si.language
from public.source_item si
where si.capture_kind in ('web', 'pasted_text', 'file', 'video')
  and si.snapshot_path is not null
  and not exists (select 1 from public.source_item newer where newer.supersedes_item_id = si.id)
  and not exists (
    select 1 from public.ai_run r
    where r.source_item_id = si.id and r.step = 'reader'
      and (r.status = 'succeeded'
           or (r.status = 'running' and r.started_at > now() - interval '30 minutes')
           or (r.status = 'skipped' and r.goal = 'pre-read check'))
  )
  and (select count(*) from public.ai_run f
        where f.source_item_id = si.id and f.step = 'reader' and f.status = 'failed') < 3
order by si.fetched_at desc;

comment on view public.v_ai_reader_queue is
  'P10a + S-local-52/53/54: saved pages and videos the page reader has not read, newest first; pages skipped by the pre-read check, image items, pages with 3+ failed reads and pages with a read running under 30 minutes are left out.';

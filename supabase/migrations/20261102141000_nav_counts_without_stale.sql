-- P11b follow-up: nav_counts runs on every navigation. Its 'stale' key added a
-- scan of v_stale_records (which reads v_dfr_account_profile) and no screen used
-- it: the Inbox › Stale records section counts the view itself. Back to the P9c
-- definition.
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

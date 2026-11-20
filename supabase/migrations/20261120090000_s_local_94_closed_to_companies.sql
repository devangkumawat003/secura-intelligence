-- S-local-94 (owner, 19 Nov 2026: "from this list of events remove all the conferences where no private company can
-- attend"; chose "New flag, hidden from lists"). A person marks an event series Closed to companies with the saved page
-- and the words that show it (quote-checked in the app). Events lists hide closed series; a filter shows them again.
-- Reversible, audited, never a delete.
alter table public.event_series
  add column closed_to_companies boolean not null default false,
  add column closed_source_item_id uuid references public.source_item (id),
  add column closed_words text,
  add column closed_by uuid references public.app_user (id),
  add column closed_at timestamptz;
alter table public.event_series add constraint event_series_closed_proof_check
  check (not closed_to_companies or (closed_source_item_id is not null and length(trim(coalesce(closed_words, ''))) >= 3));
comment on column public.event_series.closed_to_companies is 'S-local-94: no private company can attend (set by a person with closed_source_item_id + closed_words). Hidden from the Events lists.';

create or replace function public.set_series_closed(p_series_id uuid, p_closed boolean, p_source_item_id uuid default null, p_words text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person marks an event closed to companies' using errcode = '42501';
  end if;
  if p_closed and (p_source_item_id is null or length(trim(coalesce(p_words, ''))) < 3) then
    raise exception 'give the saved page and the words that show it' using errcode = '22023', hint = 'proof';
  end if;
  if p_closed and not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  select jsonb_build_object('closed_to_companies', closed_to_companies, 'source_item_id', closed_source_item_id, 'words', closed_words)
    into v_old from public.event_series where id = p_series_id for update;
  if v_old is null then
    raise exception 'event not found' using errcode = 'P0002';
  end if;
  update public.event_series
     set closed_to_companies = p_closed,
         closed_source_item_id = case when p_closed then p_source_item_id end,
         closed_words = case when p_closed then trim(p_words) end,
         closed_by = case when p_closed then auth.uid() end,
         closed_at = case when p_closed then now() end,
         updated_at = now()
   where id = p_series_id;
  perform public.write_audit('event_series', p_series_id, 'closed_to_companies', v_old,
    jsonb_build_object('closed_to_companies', p_closed, 'source_item_id', p_source_item_id, 'words', p_words), 'ui', null,
    case when p_closed then p_source_item_id end);
end;
$$;
revoke execute on function public.set_series_closed(uuid, boolean, uuid, text) from public, anon;
grant execute on function public.set_series_closed(uuid, boolean, uuid, text) to authenticated, service_role;

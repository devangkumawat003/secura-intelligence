-- S-local-93 (owner, 19 Nov 2026: "Website, Organiser, Speaker slots ... why is this data not added to app per event";
-- approved "yes"). Event details (website, organiser, venue, call for speakers address and deadline), each from a
-- saved page with the words that show it. Same shape as S-local-90: research rows land Pending review, a person's
-- Keep or Undo is final, an undone row is never added again (rule 4). The words are quote-checked in the app with
-- checkQuote and the value checked against them (events/rules/details.ts) before the call; the saved text lives in
-- storage, so SQL checks that the page exists and the words are not empty. A person's own Edit details (the
-- event_edition columns, set_edition_details) still wins on screen.

create table public.event_edition_detail (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.event_edition (id),
  field text not null check (field in ('website', 'organiser', 'venue', 'cfs_url', 'cfs_deadline')),
  value text not null check (length(trim(value)) between 1 and 1000),
  organiser_account_id uuid references public.account (id),
  source_item_id uuid not null references public.source_item (id),
  words text not null check (length(trim(words)) between 3 and 1000),
  review_status text not null default 'kept' check (review_status in ('pending', 'kept', 'undone')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  check (organiser_account_id is null or field = 'organiser'),
  check (field <> 'cfs_deadline' or value ~ '^\d{4}-\d{2}-\d{2}$'),
  check (field not in ('website', 'cfs_url') or value ~* '^https?://'),
  unique (edition_id, field, source_item_id)
);
comment on table public.event_edition_detail is 'S-local-93: an event edition''s detail (website, organiser, venue, call for speakers address or deadline) with the saved page and the words that show it. Pending review until a person keeps or undoes it.';
create index event_edition_detail_edition_idx on public.event_edition_detail (edition_id);
alter table public.event_edition_detail enable row level security;
revoke all on public.event_edition_detail from anon;
revoke insert, update, delete, truncate on public.event_edition_detail from authenticated;
grant select on public.event_edition_detail to authenticated;
create policy event_edition_detail_read on public.event_edition_detail for select to authenticated using ((select public.authorize('evidence.write')));

create or replace function public.add_edition_detail(
  p_edition_id uuid,
  p_field text,
  p_value text,
  p_source_item_id uuid,
  p_words text,
  p_organiser_account_id uuid default null,
  p_review_status text default 'kept'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('evidence.write');
  if p_review_status not in ('pending', 'kept') then
    raise exception 'review status must be pending or kept' using errcode = '22023';
  end if;
  if not exists (select 1 from public.event_edition where id = p_edition_id) then
    raise exception 'edition not found' using errcode = 'P0002';
  end if;
  if not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  if p_organiser_account_id is not null and not exists (select 1 from public.account where id = p_organiser_account_id and merged_into_id is null) then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  select id into v_id from public.event_edition_detail
   where edition_id = p_edition_id and field = p_field and source_item_id = p_source_item_id;
  if v_id is not null then
    return v_id; -- idempotent; an undone row stays undone (never added again)
  end if;
  insert into public.event_edition_detail (edition_id, field, value, organiser_account_id, source_item_id, words, review_status)
  values (p_edition_id, p_field, trim(p_value), p_organiser_account_id, p_source_item_id, trim(p_words), p_review_status)
  returning id into v_id;
  perform public.write_audit('event_edition_detail', v_id, null, null,
    jsonb_build_object('edition', p_edition_id, 'field', p_field, 'value', trim(p_value), 'organiser_account', p_organiser_account_id, 'review_status', p_review_status),
    case when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;
revoke execute on function public.add_edition_detail(uuid, text, text, uuid, text, uuid, text) from public, anon;
grant execute on function public.add_edition_detail(uuid, text, text, uuid, text, uuid, text) to authenticated, service_role;

create or replace function public.keep_edition_details(p_ids uuid[])
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_n integer := 0;
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person keeps or undoes event details' using errcode = '42501';
  end if;
  if cardinality(coalesce(p_ids, '{}')) > 500 then
    raise exception 'at most 500 rows at a time' using errcode = '22023';
  end if;
  for r in update public.event_edition_detail set review_status = 'kept'
            where id = any (coalesce(p_ids, '{}')) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_edition_detail', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('kept'::text), 'ui', null, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke execute on function public.keep_edition_details(uuid[]) from public, anon;
grant execute on function public.keep_edition_details(uuid[]) to authenticated, service_role;

create or replace function public.undo_edition_details(p_ids uuid[], p_reason text)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  r record;
  v_n integer := 0;
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person keeps or undoes event details' using errcode = '42501';
  end if;
  if p_reason is null or length(trim(p_reason)) < 3 then
    raise exception 'give a reason of at least 3 characters' using errcode = '22023', hint = 'reason';
  end if;
  if cardinality(coalesce(p_ids, '{}')) > 500 then
    raise exception 'at most 500 rows at a time' using errcode = '22023';
  end if;
  for r in update public.event_edition_detail set review_status = 'undone'
            where id = any (coalesce(p_ids, '{}')) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_edition_detail', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('undone'::text), 'ui', trim(p_reason), r.source_item_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke execute on function public.undo_edition_details(uuid[], text) from public, anon;
grant execute on function public.undo_edition_details(uuid[], text) to authenticated, service_role;

-- One row per edition and field: kept before pending, then the newest row. The screen puts a person's own Edit
-- details (event_edition columns) ahead of this.
create or replace view public.v_edition_details with (security_invoker = true) as
select distinct on (d.edition_id, d.field)
       d.edition_id, d.field, d.value, d.organiser_account_id,
       (d.review_status = 'pending') as pending,
       d.source_item_id, d.words, d.id as detail_id, s.url as source_url
  from public.event_edition_detail d
  join public.source_item s on s.id = d.source_item_id
 where d.review_status <> 'undone'
 order by d.edition_id, d.field,
          case d.review_status when 'kept' then 0 else 1 end,
          d.created_at desc;
comment on view public.v_edition_details is 'S-local-93: the best detail per edition and field (kept before pending, newest), not undone, with its page and words.';
revoke all on public.v_edition_details from anon;
grant select on public.v_edition_details to authenticated;

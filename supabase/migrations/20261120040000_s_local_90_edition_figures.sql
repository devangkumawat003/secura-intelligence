-- S-local-90 (owner, 19 Nov 2026: "the agent events research ... add them to the app data, sources should be there";
-- proposal in docs/schema-changes.md). Event size figures (attendees, exhibitors, speakers, sessions, countries,
-- floor space), each from a saved page with the words that state it. Research rows land Pending review; a person's
-- Keep or Undo is final; an undone row is never added again (rule 4). The All events "Scale and footfall" column
-- and the event page read v_edition_size.

create table public.event_edition_figure (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.event_edition (id),
  metric text not null check (metric in ('attendees', 'exhibitors', 'speakers', 'sessions', 'countries', 'floor_space')),
  value integer not null check (value > 0),
  bound text not null check (bound in ('exact', 'at_least', 'about', 'up_to')),
  unit text check (unit in ('m2', 'sq_ft')),
  basis text not null check (basis in ('reported', 'expected', 'typical')),
  source_item_id uuid not null references public.source_item (id),
  words text not null check (length(trim(words)) between 3 and 1000),
  review_status text not null default 'kept' check (review_status in ('pending', 'kept', 'undone')),
  created_by uuid default auth.uid() references public.app_user (id),
  created_at timestamptz not null default now(),
  check ((metric = 'floor_space') = (unit is not null)),
  unique (edition_id, metric, basis, bound, source_item_id)
);
comment on table public.event_edition_figure is 'S-local-90: an event edition''s size figure (attendees, exhibitors, speakers, sessions, countries, floor space) with the saved page and the words that state it. Pending review until a person keeps or undoes it.';
create index event_edition_figure_edition_idx on public.event_edition_figure (edition_id);
alter table public.event_edition_figure enable row level security;
revoke all on public.event_edition_figure from anon;
revoke insert, update, delete, truncate on public.event_edition_figure from authenticated;
grant select on public.event_edition_figure to authenticated;
create policy event_edition_figure_read on public.event_edition_figure for select to authenticated using ((select public.authorize('evidence.write')));

create or replace function public.add_edition_figure(
  p_edition_id uuid,
  p_metric text,
  p_value integer,
  p_bound text,
  p_basis text,
  p_source_item_id uuid,
  p_words text,
  p_unit text default null,
  p_review_status text default 'kept'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_status text;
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
  select id, review_status into v_id, v_status from public.event_edition_figure
   where edition_id = p_edition_id and metric = p_metric and basis = p_basis and bound = p_bound and source_item_id = p_source_item_id;
  if v_id is not null then
    return v_id; -- idempotent; an undone row stays undone (never added again)
  end if;
  insert into public.event_edition_figure (edition_id, metric, value, bound, unit, basis, source_item_id, words, review_status)
  values (p_edition_id, p_metric, p_value, p_bound, nullif(p_unit, ''), p_basis, p_source_item_id, trim(p_words), p_review_status)
  returning id into v_id;
  perform public.write_audit('event_edition_figure', v_id, null, null,
    jsonb_build_object('edition', p_edition_id, 'metric', p_metric, 'value', p_value, 'bound', p_bound, 'basis', p_basis, 'review_status', p_review_status),
    case when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;
revoke execute on function public.add_edition_figure(uuid, text, integer, text, text, uuid, text, text, text) from public, anon;
grant execute on function public.add_edition_figure(uuid, text, integer, text, text, uuid, text, text, text) to authenticated, service_role;

create or replace function public.keep_edition_figures(p_ids uuid[])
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
    raise exception 'only a person keeps or undoes figures' using errcode = '42501';
  end if;
  if cardinality(coalesce(p_ids, '{}')) > 500 then
    raise exception 'at most 500 rows at a time' using errcode = '22023';
  end if;
  for r in update public.event_edition_figure set review_status = 'kept'
            where id = any (coalesce(p_ids, '{}')) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_edition_figure', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('kept'::text), 'ui', null, r.source_item_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke execute on function public.keep_edition_figures(uuid[]) from public, anon;
grant execute on function public.keep_edition_figures(uuid[]) to authenticated, service_role;

create or replace function public.undo_edition_figures(p_ids uuid[], p_reason text)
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
    raise exception 'only a person keeps or undoes figures' using errcode = '42501';
  end if;
  if p_reason is null or length(trim(p_reason)) < 3 then
    raise exception 'give a reason of at least 3 characters' using errcode = '22023', hint = 'reason';
  end if;
  for r in update public.event_edition_figure set review_status = 'undone'
            where id = any (coalesce(p_ids, '{}')) and review_status = 'pending' returning id, source_item_id loop
    perform public.write_audit('event_edition_figure', r.id, 'review_status', to_jsonb('pending'::text), to_jsonb('undone'::text), 'ui', trim(p_reason), r.source_item_id);
    v_n := v_n + 1;
  end loop;
  return v_n;
end;
$$;
revoke execute on function public.undo_edition_figures(uuid[], text) from public, anon;
grant execute on function public.undo_edition_figures(uuid[], text) to authenticated, service_role;

-- One row per edition and metric: reported > expected > typical, then kept before pending, then the newest row.
create or replace view public.v_edition_size with (security_invoker = true) as
select distinct on (f.edition_id, f.metric)
       f.edition_id, f.metric, f.value, f.bound, f.unit, f.basis,
       (f.review_status = 'pending') as pending,
       f.source_item_id, f.words, f.id as figure_id, s.url as source_url
  from public.event_edition_figure f
  join public.source_item s on s.id = f.source_item_id
 where f.review_status <> 'undone'
 order by f.edition_id, f.metric,
          case f.basis when 'reported' then 0 when 'expected' then 1 else 2 end,
          case f.review_status when 'kept' then 0 else 1 end,
          f.created_at desc;
comment on view public.v_edition_size is 'S-local-90: the best size figure per edition and metric (reported > expected > typical, kept before pending, newest), not undone, with its page and words.';
revoke all on public.v_edition_size from anon;
grant select on public.v_edition_size to authenticated;

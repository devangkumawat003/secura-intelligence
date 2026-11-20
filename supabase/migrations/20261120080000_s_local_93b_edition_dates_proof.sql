-- S-local-93b (owner, 19 Nov 2026: "for all the events we have we have to find their dates also, at least the 2026
-- and 2027 events, as it shows expected for many of them and 2026 is about to end"). Extends S-local-93:
-- 1. event_edition_detail.field gains start_date and end_date (ISO day, the words must write the date: decision 10).
-- 2. set_edition_dates gains p_source_item_id (default null) so the audit row carries the page the dates came from;
--    old calls keep working.
-- 3. Editions marked confirmed whose dates are over become past (status is set only when dates are set, so a
--    June 2026 edition still said confirmed in November).

alter table public.event_edition_detail drop constraint event_edition_detail_field_check;
alter table public.event_edition_detail add constraint event_edition_detail_field_check
  check (field in ('website', 'organiser', 'venue', 'cfs_url', 'cfs_deadline', 'start_date', 'end_date'));
do $$
declare c record;
begin
  -- the unnamed S-local-93 CHECK on cfs_deadline's format (found by its definition, not a guessed name)
  for c in select conname from pg_constraint
            where conrelid = 'public.event_edition_detail'::regclass and contype = 'c'
              and pg_get_constraintdef(oid) like '%cfs_deadline%' and pg_get_constraintdef(oid) like '%\d{4}%' loop
    execute format('alter table public.event_edition_detail drop constraint %I', c.conname);
  end loop;
end $$;
alter table public.event_edition_detail add constraint event_edition_detail_date_check
  check (field not in ('cfs_deadline', 'start_date', 'end_date') or value ~ '^\d{4}-\d{2}-\d{2}$');

drop function public.set_edition_dates(uuid, date, date, text, text);
create function public.set_edition_dates(p_edition_id uuid, p_start date, p_end date default null, p_city text default null, p_url text default null, p_source_item_id uuid default null)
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
  if p_end is not null and p_end < p_start then
    raise exception 'the end date is before the start date' using errcode = '22023';
  end if;
  if p_source_item_id is not null and not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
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
  perform public.write_audit('event_edition', p_edition_id, 'dates', v_old, jsonb_build_object('start', p_start, 'end', p_end), 'ui', null, p_source_item_id);
end;
$$;
revoke execute on function public.set_edition_dates(uuid, date, date, text, text, uuid) from public, anon;
grant execute on function public.set_edition_dates(uuid, date, date, text, text, uuid) to authenticated, service_role;

-- 3. Confirmed editions that are over → past (audited per row).
do $$
declare r record;
begin
  for r in update public.event_edition set status = 'past'
            where status = 'confirmed' and start_date is not null and coalesce(end_date, start_date) < current_date
            returning id loop
    insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_source, reason)
    values ('event_edition', r.id, 'status', to_jsonb('confirmed'::text), to_jsonb('past'::text), 'job', 'S-local-93b: the edition''s dates are over');
  end loop;
end $$;

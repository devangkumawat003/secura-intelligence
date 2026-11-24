-- S-local-113 (owner, 24 Nov 2026: "change the name of CANASA to Security Canada Central as that is the name of the
-- event, CANASA is the organiser"): an audited rename of an event series. The old name is kept in event_series.aliases
-- so name matching and search still find it. Only a person renames (never the Auto-accept job); a reason is required;
-- the organiser's saved page may be given as proof.
create or replace function public.rename_event_series(
  p_series_id uuid,
  p_name text,
  p_reason text,
  p_source_item_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
  v_aliases text[];
  v_new text := trim(coalesce(p_name, ''));
begin
  perform public.require_permission('evidence.write');
  if public.is_auto_accept_user() then
    raise exception 'only a person renames an event' using errcode = '42501';
  end if;
  if length(v_new) < 2 or length(v_new) > 300 then
    raise exception 'give the event''s name (2 to 300 characters)' using errcode = '22023', hint = 'name';
  end if;
  if length(trim(coalesce(p_reason, ''))) < 3 then
    raise exception 'give a reason for the rename' using errcode = '22023', hint = 'reason';
  end if;
  if p_source_item_id is not null and not exists (select 1 from public.source_item where id = p_source_item_id) then
    raise exception 'saved page not found' using errcode = 'P0002';
  end if;
  select name, aliases into v_old, v_aliases from public.event_series where id = p_series_id for update;
  if v_old is null then
    raise exception 'event not found' using errcode = 'P0002';
  end if;
  if v_old = v_new then
    return;
  end if;
  update public.event_series
     set name = v_new,
         aliases = case when v_old = any (v_aliases) then array_remove(v_aliases, v_new)
                        else array_append(array_remove(v_aliases, v_new), v_old) end,
         updated_at = now()
   where id = p_series_id;
  perform public.write_audit('event_series', p_series_id, 'name', to_jsonb(v_old), to_jsonb(v_new), 'ui', trim(p_reason), p_source_item_id);
end;
$$;
revoke execute on function public.rename_event_series(uuid, text, text, uuid) from public, anon;
grant execute on function public.rename_event_series(uuid, text, text, uuid) to authenticated, service_role;
comment on function public.rename_event_series(uuid, text, text, uuid) is
  'S-local-113: rename an event series (a person only, reason required, audited); the old name stays in aliases.';

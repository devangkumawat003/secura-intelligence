-- Fix for 20261030160000 (found by the P6d DB tests): `text[] || 'literal'` is read as
-- array || array-literal and fails with 22P02. Append single elements with array_append.

create or replace function public.set_claim_date(
  p_claim_id uuid,
  p_event_date date,
  p_date_precision text,
  p_date_quote text,
  p_source_item_id uuid,
  p_origin text default 'manual',
  p_reason text default null
)
returns boolean
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_origin not in ('manual', 'import', 'ai') then
    raise exception 'unknown origin %', p_origin using errcode = '22023';
  end if;
  select * into v_c from public.claim where id = p_claim_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  if p_origin <> 'manual' and 'event_date' = any (v_c.locked_fields) then
    return false;
  end if;
  if p_event_date is not null then
    if p_date_precision not in ('day', 'month', 'year') then
      raise exception 'say how exact the date is' using errcode = '22023';
    end if;
    if coalesce(trim(p_date_quote), '') = '' or p_source_item_id is null then
      raise exception 'a date needs the words on the page that state it' using errcode = 'P0001', hint = 'date_needs_words';
    end if;
    if not exists (select 1 from public.claim_evidence e where e.claim_id = p_claim_id and e.source_item_id = p_source_item_id) then
      raise exception 'the date''s page must be proof for this fact' using errcode = 'P0001', hint = 'date_page_not_proof';
    end if;
  end if;
  update public.claim
     set event_date = p_event_date,
         date_precision = case when p_event_date is null then null else p_date_precision end,
         date_quote = case when p_event_date is null then null else trim(p_date_quote) end,
         date_source_item_id = case when p_event_date is null then null else p_source_item_id end,
         locked_fields = case when p_origin = 'manual' and not ('event_date' = any (locked_fields))
                              then array_append(locked_fields, 'event_date') else locked_fields end
   where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'event_date',
    jsonb_build_object('date', v_c.event_date, 'words', v_c.date_quote),
    jsonb_build_object('date', p_event_date, 'precision', p_date_precision, 'words', p_date_quote),
    case p_origin when 'manual' then 'ui' else 'ai_agent' end, p_reason, p_source_item_id);
  return true;
end;
$$;

create or replace function public.update_claim_fields(
  p_claim_id uuid,
  p_value jsonb default null,
  p_stage text default null,
  p_reason text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_c public.claim%rowtype;
  v_locks text[];
begin
  perform public.require_permission('evidence.write');
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'say why you changed it' using errcode = 'P0001';
  end if;
  select * into v_c from public.claim where id = p_claim_id for update;
  if not found then
    raise exception 'fact not found' using errcode = 'P0002';
  end if;
  if v_c.status = 'archived' then
    raise exception 'this fact is set aside' using errcode = 'P0001';
  end if;
  if p_stage is not null and v_c.claim_type <> 'stage' then
    raise exception 'only a stage fact has a stage' using errcode = '22023';
  end if;
  v_locks := v_c.locked_fields;
  if p_value is not null and p_value is distinct from v_c.value and not ('value' = any (v_locks)) then
    v_locks := array_append(v_locks, 'value');
  end if;
  if p_stage is not null and p_stage is distinct from v_c.stage and not ('stage' = any (v_locks)) then
    v_locks := array_append(v_locks, 'stage');
  end if;
  update public.claim
     set value = coalesce(p_value, value),
         stage = coalesce(p_stage, stage),
         locked_fields = v_locks
   where id = p_claim_id;
  perform public.write_audit('claim', p_claim_id, 'fields',
    jsonb_build_object('value', v_c.value, 'stage', v_c.stage),
    jsonb_build_object('value', coalesce(p_value, v_c.value), 'stage', coalesce(p_stage, v_c.stage)),
    'ui', p_reason, null);
end;
$$;


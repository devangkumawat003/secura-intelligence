-- Consistency: merging claims needs a reason, like merge_account / merge_person.
-- The check runs after the type/subject/archived checks so their errors are unchanged.

create or replace function public.merge_claim(p_loser uuid, p_winner uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_l public.claim%rowtype;
  v_w public.claim%rowtype;
begin
  perform public.require_permission('evidence.write');
  if p_loser = p_winner then
    raise exception 'cannot merge a claim into itself' using errcode = 'P0001';
  end if;
  select * into v_l from public.claim where id = p_loser for update;
  select * into v_w from public.claim where id = p_winner for update;
  if v_l.id is null or v_w.id is null then
    raise exception 'claim not found' using errcode = 'P0002';
  end if;
  if v_l.status = 'archived' or v_w.status = 'archived' then
    raise exception 'archived claims cannot be merged' using errcode = 'P0001';
  end if;
  if v_l.claim_type <> v_w.claim_type or v_l.program <> v_w.program
     or v_l.subject_account_id is distinct from v_w.subject_account_id
     or v_l.subject_person_id is distinct from v_w.subject_person_id then
    raise exception 'only claims of the same type about the same subject can be merged' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  insert into public.claim_evidence (claim_id, source_item_id, quote, quote_prefix, quote_suffix,
    quote_translation, stance, captured_by, captured_via)
  select p_winner, e.source_item_id, e.quote, e.quote_prefix, e.quote_suffix,
         e.quote_translation, e.stance, e.captured_by, e.captured_via
  from public.claim_evidence e where e.claim_id = p_loser
  on conflict (claim_id, source_item_id, quote_hash) do nothing;

  delete from public.claim_evidence where claim_id = p_loser;

  update public.claim
     set status = 'archived',
         value = coalesce(value, '{}'::jsonb) || jsonb_build_object('merged_into', p_winner)
   where id = p_loser;

  perform public.write_audit('claim', p_loser, 'merged_into', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

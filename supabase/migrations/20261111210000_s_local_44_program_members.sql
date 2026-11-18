-- S-local-44 (approved by the owner 11 Nov 2026): program members.
-- A force or service that takes part in a national program run by another
-- account (UK: the NPCC Drones Programme) is linked with
-- account_relationship.rel_type = 'program_member'
--   from_account_id = the participating force or service
--   to_account_id   = the account that runs the program
-- Proof: evidence_claim_id -> an 'initiative' fact on the force (the claim type
-- 'membership' is about people, so it cannot hold this). since = the fact's
-- stated date only (S-local-12), else empty.
-- Never: a dock, stage or money fact passes along this link (S-local-30 holds),
-- it adds no SCUBA points and makes no lead. No derived value reads it.

-- 1. rel_type CHECK gains program_member (keep every existing value).
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint
   where conname = 'account_relationship_rel_type_check' and conrelid = 'public.account_relationship'::regclass;
  select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  if not ('program_member' = any (v_vals)) then
    v_vals := array_append(v_vals, 'program_member'::text);
    execute 'alter table public.account_relationship drop constraint account_relationship_rel_type_check';
    execute format('alter table public.account_relationship add constraint account_relationship_rel_type_check check (rel_type = any (%L::text[]))', v_vals);
  end if;
end;
$$;

-- 2. add_program_member: approver/admin (same permission as the parent picker),
--    both accounts live, same country unless the program account is a parent body,
--    proof = a live initiative fact on the member. Idempotent on the open link.
create or replace function public.add_program_member(
  p_member uuid,
  p_program_account uuid,
  p_claim_id uuid,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_m public.account%rowtype;
  v_p public.account%rowtype;
  v_c public.claim%rowtype;
  v_id uuid;
  v_since date;
begin
  perform public.require_permission('record.merge');
  select * into v_m from public.account where id = p_member;
  if not found or v_m.merged_into_id is not null then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  select * into v_p from public.account where id = p_program_account;
  if not found or v_p.merged_into_id is not null then
    raise exception 'program account not found' using errcode = 'P0002';
  end if;
  if v_m.id = v_p.id then
    raise exception 'an account cannot be a member of its own program' using errcode = '22023';
  end if;
  if v_p.kind <> 'parent_body' and v_p.country_code is distinct from v_m.country_code then
    raise exception 'the program account must be in the same country' using errcode = '22023', hint = 'other_country';
  end if;

  select * into v_c from public.claim where id = p_claim_id;
  if not found or v_c.status = 'archived' then
    raise exception 'proof fact not found' using errcode = 'P0002', hint = 'no_proof';
  end if;
  if v_c.claim_type <> 'initiative' or v_c.subject_account_id is distinct from v_m.id then
    raise exception 'the proof must be an initiative fact on the member account' using errcode = '22023', hint = 'wrong_proof';
  end if;
  if not exists (select 1 from public.claim_evidence e where e.claim_id = v_c.id and e.stance = 'supports') then
    raise exception 'the proof fact has no page' using errcode = '22023', hint = 'no_proof';
  end if;

  select id into v_id from public.account_relationship
   where from_account_id = v_m.id and to_account_id = v_p.id and rel_type = 'program_member' and until is null;
  if v_id is not null then
    return v_id;
  end if;

  -- A start date only with the words that state it (S-local-12).
  v_since := case when v_c.date_quote is not null then v_c.event_date end;

  insert into public.account_relationship (from_account_id, to_account_id, rel_type, evidence_claim_id, since)
  values (v_m.id, v_p.id, 'program_member', v_c.id, v_since)
  returning id into v_id;

  perform public.write_audit('account', v_m.id, 'program_member', null,
    jsonb_build_object('relationship', v_id, 'program_account', v_p.id, 'claim', v_c.id),
    'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
  perform public.write_audit('account', v_p.id, 'program_member', null,
    jsonb_build_object('relationship', v_id, 'member', v_m.id, 'claim', v_c.id),
    'ui', nullif(trim(coalesce(p_reason, '')), ''), null);
  return v_id;
end;
$$;
revoke all on function public.add_program_member(uuid, uuid, uuid, text) from public, anon;
grant execute on function public.add_program_member(uuid, uuid, uuid, text) to authenticated;

-- 3. end_program_member: a force that leaves the program. Never a delete.
create or replace function public.end_program_member(
  p_id uuid,
  p_until date,
  p_reason text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_r public.account_relationship%rowtype;
begin
  perform public.require_permission('record.merge');
  if p_until is null then
    raise exception 'give the end date' using errcode = '22023';
  end if;
  if length(trim(coalesce(p_reason, ''))) < 5 then
    raise exception 'say why (at least 5 characters)' using errcode = '22023', hint = 'reason';
  end if;
  select * into v_r from public.account_relationship where id = p_id for update;
  if not found or v_r.rel_type <> 'program_member' then
    raise exception 'program link not found' using errcode = 'P0002';
  end if;
  if v_r.until is not null then
    raise exception 'the program link has already ended' using errcode = '22023';
  end if;
  if v_r.since is not null and p_until < v_r.since then
    raise exception 'the end date is before the start date' using errcode = '22023';
  end if;

  update public.account_relationship set until = p_until, updated_at = now() where id = p_id;

  perform public.write_audit('account', v_r.from_account_id, 'end_program_member',
    jsonb_build_object('relationship', p_id, 'until', null),
    jsonb_build_object('relationship', p_id, 'until', p_until, 'program_account', v_r.to_account_id),
    'ui', trim(p_reason), null);
end;
$$;
revoke all on function public.end_program_member(uuid, date, text) from public, anon;
grant execute on function public.end_program_member(uuid, date, text) to authenticated;

comment on column public.account_relationship.rel_type is
  'integrator_for, dsp_for, uses_vendor, partner_case_study, resells_in, resells_for (S-local-32), program_member (S-local-44: from = participating force, to = the account running the program; proof = an initiative fact on the force; docks never pass along it).';

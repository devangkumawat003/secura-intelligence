-- Merges v2 (code review 30 Oct 2026, item H3; FR-ACCT-6, G.5).
--
-- merge_account / merge_person were written in P3 and never followed the
-- tables added later, so a merge left champions, appearances, memberships,
-- blocks, research answers, import rows and the SCUBA profile on the
-- merged-away record, where every view hides them. Two merges in opposite
-- directions at the same moment could also form a cycle (A → B → A), and
-- merge_claim locked loser-then-winner, so opposite merges deadlocked.
--
-- Rules now:
-- * Both records are locked first, in id order, so concurrent merges wait
--   instead of racing or deadlocking. Then the "already merged" check runs on
--   the locked rows.
-- * Every table that points at the loser is re-pointed to the winner.
-- * Where a unique constraint would be violated (the winner already has the
--   same current job, champion, appearance, open membership, active block or
--   profile), the winner's row stands and the loser's row stays on the
--   merged-away record (nothing is deleted). Each such row gets an audit_log
--   entry (field `merge_kept_on_loser`) so the merge is accountable.

-- Internal: one audit line per row the merge left on the loser.
create or replace function public.merge_note(
  p_table text,
  p_id uuid,
  p_loser uuid,
  p_winner uuid,
  p_reason text
)
returns void
language sql
security definer
set search_path = ''
as $$
  select public.write_audit(
    p_table, p_id, 'merge_kept_on_loser', to_jsonb(p_loser), to_jsonb(p_winner), 'ui',
    'merge: the winner already has this row; kept on the merged record. ' || coalesce(p_reason, ''), null);
$$;
revoke execute on function public.merge_note(text, uuid, uuid, uuid, text) from public, anon, authenticated;

-- ---------------------------------------------------------------------------
-- merge_account
-- ---------------------------------------------------------------------------
create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_id uuid;
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge an account into itself' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  -- Lock both rows in id order (no deadlock, no cycle from a concurrent reverse merge).
  perform 1 from public.account where id in (p_loser, p_winner) order by id for update;
  select count(*) into v_n from public.account where id in (p_loser, p_winner);
  if v_n <> 2 then
    raise exception 'account not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.account where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the accounts is already merged' using errcode = 'P0001';
  end if;

  -- Hierarchy: children of the loser move to the winner; a winner that hung under the loser takes the loser's parent.
  update public.account set parent_account_id = (select parent_account_id from public.account where id = p_loser)
   where id = p_winner and parent_account_id = p_loser;
  update public.account set parent_account_id = p_winner where parent_account_id = p_loser and id <> p_winner;

  -- Aliases move unless the winner already has the same name.
  update public.account_alias al set account_id = p_winner
   where al.account_id = p_loser
     and not exists (select 1 from public.account_alias w
                     where w.account_id = p_winner
                       and public.f_unaccent(lower(w.alias)) = public.f_unaccent(lower(al.alias)));

  update public.account_relationship set from_account_id = p_winner
   where from_account_id = p_loser and to_account_id <> p_winner;
  update public.account_relationship set to_account_id = p_winner
   where to_account_id = p_loser and from_account_id <> p_winner;
  update public.suppression set account_id = p_winner where account_id = p_loser;

  -- Jobs: a person's current job at the loser moves unless they already hold a current job at the winner.
  for v_id in
    select e.id from public.employment e
     where e.account_id = p_loser and e.end_date is null
       and exists (select 1 from public.employment w
                   where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null)
  loop
    perform public.merge_note('employment', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.employment e set account_id = p_winner
   where e.account_id = p_loser
     and not (e.end_date is null
              and exists (select 1 from public.employment w
                          where w.person_id = e.person_id and w.account_id = p_winner and w.end_date is null));

  update public.claim set subject_account_id = p_winner where subject_account_id = p_loser;
  update public.mention set resolved_account_id = p_winner where resolved_account_id = p_loser;
  update public.event_series set organiser_account_id = p_winner where organiser_account_id = p_loser;

  -- Champions (P6a): unique per person × agency × program.
  for v_id in
    select c.id from public.champion c
     where c.agency_account_id = p_loser
       and exists (select 1 from public.champion w
                   where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program)
  loop
    perform public.merge_note('champion', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.champion c set agency_account_id = p_winner
   where c.agency_account_id = p_loser
     and not exists (select 1 from public.champion w
                     where w.person_id = c.person_id and w.agency_account_id = p_winner and w.program = c.program);

  -- Blocks (P6b): an active block on the loser moves unless the winner has the same active block.
  for v_id in
    select b.id from public.block_list b
     where b.account_id = p_loser and b.undone_at is null
       and exists (select 1 from public.block_list w
                   where w.account_id = p_winner and w.undone_at is null
                     and w.target_kind = b.target_kind and w.key_norm = b.key_norm)
  loop
    perform public.merge_note('block_list', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.block_list b set account_id = p_winner
   where b.account_id = p_loser
     and not (b.undone_at is null
              and exists (select 1 from public.block_list w
                          where w.account_id = p_winner and w.undone_at is null
                            and w.target_kind = b.target_kind and w.key_norm = b.key_norm));

  -- Research answers (P6d) and universe import rows (P6d).
  update public.research_answer set account_id = p_winner where account_id = p_loser;
  update public.import_row set match_account_id = p_winner where match_account_id = p_loser;
  update public.import_row set account_id = p_winner where account_id = p_loser;

  -- SCUBA / DFR profile: one per account. The winner's profile stands; the loser's is kept on the loser.
  if exists (select 1 from public.account_dfr_profile where account_id = p_loser) then
    if exists (select 1 from public.account_dfr_profile where account_id = p_winner) then
      perform public.merge_note('account_dfr_profile', p_loser, p_loser, p_winner, p_reason);
    else
      update public.account_dfr_profile set account_id = p_winner where account_id = p_loser;
    end if;
  end if;

  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- merge_person
-- ---------------------------------------------------------------------------
create or replace function public.merge_person(p_loser uuid, p_winner uuid, p_reason text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_n integer;
  v_id uuid;
begin
  perform public.require_permission('record.merge');
  if p_loser = p_winner then
    raise exception 'cannot merge a person into themselves' using errcode = 'P0001';
  end if;
  if coalesce(trim(p_reason), '') = '' then
    raise exception 'a merge needs a reason' using errcode = 'P0001';
  end if;

  perform 1 from public.person where id in (p_loser, p_winner) order by id for update;
  select count(*) into v_n from public.person where id in (p_loser, p_winner);
  if v_n <> 2 then
    raise exception 'person not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from public.person where id in (p_loser, p_winner) and merged_into_id is not null) then
    raise exception 'one of the people is already merged' using errcode = 'P0001';
  end if;

  -- Emails are unique across people, so they always move.
  update public.person_email set person_id = p_winner where person_id = p_loser;

  -- Jobs: a current job moves unless the winner already has a current job at that agency.
  for v_id in
    select e.id from public.employment e
     where e.person_id = p_loser and e.end_date is null
       and exists (select 1 from public.employment w
                   where w.person_id = p_winner and w.account_id = e.account_id and w.end_date is null)
  loop
    perform public.merge_note('employment', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.employment e set person_id = p_winner
   where e.person_id = p_loser
     and not (e.end_date is null
              and exists (select 1 from public.employment w
                          where w.person_id = p_winner and w.account_id = e.account_id and w.end_date is null));

  update public.claim set subject_person_id = p_winner where subject_person_id = p_loser;
  update public.mention set resolved_person_id = p_winner where resolved_person_id = p_loser;

  -- Champions (P6a): unique per person × agency × program.
  for v_id in
    select c.id from public.champion c
     where c.person_id = p_loser
       and exists (select 1 from public.champion w
                   where w.person_id = p_winner and w.agency_account_id = c.agency_account_id and w.program = c.program)
  loop
    perform public.merge_note('champion', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.champion c set person_id = p_winner
   where c.person_id = p_loser
     and not exists (select 1 from public.champion w
                     where w.person_id = p_winner and w.agency_account_id = c.agency_account_id and w.program = c.program);

  -- Event appearances (P6a): unique per edition × person × role.
  for v_id in
    select a.id from public.event_appearance a
     where a.person_id = p_loser
       and exists (select 1 from public.event_appearance w
                   where w.person_id = p_winner and w.edition_id = a.edition_id and w.role = a.role)
  loop
    perform public.merge_note('event_appearance', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.event_appearance a set person_id = p_winner
   where a.person_id = p_loser
     and not exists (select 1 from public.event_appearance w
                     where w.person_id = p_winner and w.edition_id = a.edition_id and w.role = a.role);

  -- Community memberships (P6a): one open membership per community × person.
  for v_id in
    select m.id from public.community_membership m
     where m.person_id = p_loser and m.until is null
       and exists (select 1 from public.community_membership w
                   where w.person_id = p_winner and w.community_id = m.community_id and w.until is null)
  loop
    perform public.merge_note('community_membership', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.community_membership m set person_id = p_winner
   where m.person_id = p_loser
     and not (m.until is null
              and exists (select 1 from public.community_membership w
                          where w.person_id = p_winner and w.community_id = m.community_id and w.until is null));

  -- Blocks (P6b): an active block on the loser moves unless the winner has the same active block.
  for v_id in
    select b.id from public.block_list b
     where b.person_id = p_loser and b.undone_at is null
       and exists (select 1 from public.block_list w
                   where w.person_id = p_winner and w.undone_at is null
                     and w.target_kind = b.target_kind and w.key_norm = b.key_norm)
  loop
    perform public.merge_note('block_list', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.block_list b set person_id = p_winner
   where b.person_id = p_loser
     and not (b.undone_at is null
              and exists (select 1 from public.block_list w
                          where w.person_id = p_winner and w.undone_at is null
                            and w.target_kind = b.target_kind and w.key_norm = b.key_norm));

  -- Research answers (P6d).
  update public.research_answer set person_id = p_winner where person_id = p_loser;

  update public.person set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.person set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('person', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- merge_claim: lock both claims in id order before reading them, so two
-- opposite merges at the same moment wait instead of deadlocking. Everything
-- else is unchanged from 20261029190000.
-- ---------------------------------------------------------------------------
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
  perform 1 from public.claim where id in (p_loser, p_winner) order by id for update;
  select * into v_l from public.claim where id = p_loser;
  select * into v_w from public.claim where id = p_winner;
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

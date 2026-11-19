-- S-local-84, part 2 (19 Nov 2026): merge_account also re-points crm_record_item (S-local-82, added the same day).
-- Found by the new guardrail test tests/db/merge-coverage.test.ts on its first run. Body = part 1 + one line.

create or replace function public.merge_account(p_loser uuid, p_winner uuid, p_reason text)
 RETURNS void
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $$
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

  -- CRM links and warm paths (P6c). A warm path that would clash with one the
  -- winner already has stays on the loser; open suggestions there are marked
  -- gone (the next sync recomputes them); decided rows get an audit line.
  update public.crm_link set account_id = p_winner where account_id = p_loser;
  update public.crm_link set candidate_account_id = p_winner where candidate_account_id = p_loser;
  update public.crm_link set rejected_account_ids = array_replace(rejected_account_ids, p_loser, p_winner) where p_loser = any (rejected_account_ids);
  update public.warm_path w set target_account_id = p_winner
   where w.target_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = p_winner and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  update public.warm_path w set connector_account_id = p_winner
   where w.connector_account_id = p_loser
     and not exists (
       select 1 from public.warm_path x
        where x.target_account_id = w.target_account_id and x.link_type = w.link_type
          and coalesce(x.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.target_person_id, '00000000-0000-0000-0000-000000000000'::uuid)
          and coalesce(x.connector_account_id, '00000000-0000-0000-0000-000000000000'::uuid) = p_winner
          and coalesce(x.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid) = coalesce(w.connector_person_id, '00000000-0000-0000-0000-000000000000'::uuid));
  for v_id in select id from public.warm_path
    where (target_account_id = p_loser or connector_account_id = p_loser) and status in ('used', 'not_useful') loop
    perform public.merge_note('warm_path', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.warm_path set status = 'gone'
   where (target_account_id = p_loser or connector_account_id = p_loser) and status = 'suggested';

  -- Account at an event (P9e, S-local-23c): unique per account × edition × role.
  for v_id in
    select p.id from public.event_presence p
     where p.account_id = p_loser
       and exists (select 1 from public.event_presence w where w.account_id = p_winner and w.edition_id = p.edition_id and w.role = p.role)
  loop
    perform public.merge_note('event_presence', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.event_presence p set account_id = p_winner
   where p.account_id = p_loser
     and not exists (select 1 from public.event_presence w where w.account_id = p_winner and w.edition_id = p.edition_id and w.role = p.role);

  -- ---- S-local-84 (remediation plan Phase 6): tables added after merge v2 ------------------------------------------
  -- History and run rows follow the record.
  update public.account_change set account_id = p_winner where account_id = p_loser;
  update public.ai_run set account_id = p_winner where account_id = p_loser;
  update public.feed_hit set account_hint_id = p_winner where account_hint_id = p_loser;
  update public.campaign set audience_account_id = p_winner where audience_account_id = p_loser;
  update public.event_meeting set account_id = p_winner where account_id = p_loser;
  update public.framework set framework_holder_account_id = p_winner where framework_holder_account_id = p_loser;
  -- The search index is derived; its rows follow the record until the indexer rebuilds them.
  update public.search_chunk set account_id = p_winner where account_id = p_loser;
  -- FlytForce calls and notes saved for the account (S-local-82; caught by tests/db/merge-coverage.test.ts).
  update public.crm_record_item set account_id = p_winner where account_id = p_loser;

  -- Leads: one open lead per account and program. An open lead moves unless the winner has an open one.
  for v_id in
    select l.id from public.lead l
     where l.account_id = p_loser and l.status <> 'disqualified'
       and exists (select 1 from public.lead w where w.account_id = p_winner and w.program = l.program and w.status <> 'disqualified')
  loop
    perform public.merge_note('lead', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.lead l set account_id = p_winner
   where l.account_id = p_loser
     and not (l.status <> 'disqualified'
              and exists (select 1 from public.lead w where w.account_id = p_winner and w.program = l.program and w.status <> 'disqualified'));

  -- Automatic additions waiting for Keep / Undo show on the winner. Unique per account × run.
  for v_id in
    select b.id from public.auto_accept_batch b
     where b.account_id = p_loser and exists (select 1 from public.auto_accept_batch w where w.account_id = p_winner and w.run_ref = b.run_ref)
  loop
    perform public.merge_note('auto_accept_batch', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.auto_accept_batch b set account_id = p_winner
   where b.account_id = p_loser and not exists (select 1 from public.auto_accept_batch w where w.account_id = p_winner and w.run_ref = b.run_ref);

  -- Kundli documents: unique per account × version; a clashing version stays on the merged record.
  for v_id in
    select k.id from public.kundli_doc k
     where k.account_id = p_loser and exists (select 1 from public.kundli_doc w where w.account_id = p_winner and w.version = k.version)
  loop
    perform public.merge_note('kundli_doc', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.kundli_doc k set account_id = p_winner
   where k.account_id = p_loser and not exists (select 1 from public.kundli_doc w where w.account_id = p_winner and w.version = k.version);

  -- Outreach contacts: unique per campaign × person × account.
  for v_id in
    select c.id from public.campaign_contact c
     where c.account_id = p_loser and exists (select 1 from public.campaign_contact w where w.campaign_id = c.campaign_id and w.person_id = c.person_id and w.account_id = p_winner)
  loop
    perform public.merge_note('campaign_contact', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.campaign_contact c set account_id = p_winner
   where c.account_id = p_loser and not exists (select 1 from public.campaign_contact w where w.campaign_id = c.campaign_id and w.person_id = c.person_id and w.account_id = p_winner);

  -- One partner row, one people-follow per user, one news watch and one web watch per account.
  if exists (select 1 from public.partner where account_id = p_loser) then
    if exists (select 1 from public.partner where account_id = p_winner) then
      perform public.merge_note('partner', (select id from public.partner where account_id = p_loser), p_loser, p_winner, p_reason);
    else
      update public.partner set account_id = p_winner where account_id = p_loser;
    end if;
  end if;
  update public.account_watch a set account_id = p_winner
   where a.account_id = p_loser and not exists (select 1 from public.account_watch w where w.account_id = p_winner and w.user_id = a.user_id);
  for v_id in
    select f.id from public.feed f
     where f.account_id = p_loser and f.kind in ('account_watch', 'site')
       and exists (select 1 from public.feed w where w.account_id = p_winner and w.kind = f.kind)
  loop
    -- The radar skips merged accounts, so this watch stops; the winner's own watch searches on.
    perform public.merge_note('feed', v_id, p_loser, p_winner, p_reason);
  end loop;
  update public.feed f set account_id = p_winner
   where f.account_id = p_loser
     and not (f.kind in ('account_watch', 'site') and exists (select 1 from public.feed w where w.account_id = p_winner and w.kind = f.kind));

  -- The AI Account Brief is a cache: the loser's moves only when the winner has none (the job rewrites it).
  if not exists (select 1 from public.account_brief where account_id = p_winner) then
    update public.account_brief set account_id = p_winner where account_id = p_loser;
  end if;
  -- account_derived_snapshot stays on the loser on purpose: it is the last state change detection saw for that record.
  -- ---- end S-local-84

  update public.account set merged_into_id = p_winner where merged_into_id = p_loser;
  update public.account set merged_into_id = p_winner where id = p_loser;

  perform public.write_audit('account', p_loser, 'merged_into_id', null, to_jsonb(p_winner), 'ui', p_reason, null);
end;
$$;

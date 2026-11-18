-- S-local-51 fix (18 Nov 2026): Undo of an email status restores the address's previous verified by / at
-- as well as its status. The status trigger now keeps the previous values in audit_log (field 'status_prev'),
-- like the job check and the contact status; aa_undo_item reads them. Forward-only fix of 20261118100000.

create or replace function public.tg_person_email_status_batch()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_b uuid;
begin
  if new.status is distinct from old.status or new.verified_at is distinct from old.verified_at then
    v_b := public.current_accept_batch();
    if v_b is not null then
      perform public.write_audit('person_email', new.id, 'status_prev',
        jsonb_build_object('status', old.status, 'verified_by', old.verified_by, 'verified_at', old.verified_at),
        null, 'job', 'previous email status (S-local-51)', null);
    end if;
    new.accept_batch_id := v_b;
  end if;
  return new;
end;
$$;
revoke execute on function public.tg_person_email_status_batch() from public, anon, authenticated;

create or replace function public.aa_undo_item(p_batch_id uuid, p_kind text, p_ref_id uuid, p_reason text, p_strict boolean)
returns text
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_uid uuid := (select auth.uid());
  v_note text := coalesce(nullif(trim(p_reason), ''), 'Undone');
  v_why text := 'undone: ' || coalesce(nullif(trim(p_reason), ''), 'Undone');
  v_outcome text := 'undone';
  v_bot uuid;
  r record;
  v_prev jsonb;
  v_field text;
  v_old_status text;
  v_ch public.champion%rowtype;
  v_pe public.person_email%rowtype;
  v_e public.employment%rowtype;
  v_m public.mention%rowtype;
  v_lead public.lead%rowtype;
begin
  if exists (select 1 from public.auto_accept_item_review x
              where x.batch_id = p_batch_id and x.kind = p_kind and x.ref_id = p_ref_id) then
    raise exception 'this item was already kept or undone' using errcode = 'P0001', hint = 'already_reviewed';
  end if;
  select created_by into v_bot from public.auto_accept_batch where id = p_batch_id;

  if p_kind = 'lead' then
    perform public.require_permission('lead.qualify');
    select * into v_lead from public.lead where id = p_ref_id for update;
    if found and v_lead.accept_batch_id = p_batch_id and v_lead.status <> 'disqualified' then
      update public.lead
         set status = 'disqualified', disqualify_reason = 'undone', disqualify_note = v_note,
             disqualified_by = v_uid, disqualified_at = now()
       where id = p_ref_id;
      perform public.write_audit('lead', p_ref_id, 'status', to_jsonb(v_lead.status), to_jsonb('disqualified'::text),
        'ui', v_why, null);
    end if;

  elsif p_kind = 'fact' then
    -- The batch's MQL rests on what it accepted: close it first.
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select status into v_old_status from public.claim where id = p_ref_id for update;
    for r in select e.id, e.claim_id, e.quote, e.stance, e.source_item_id from public.claim_evidence e
              where e.claim_id = p_ref_id and e.accept_batch_id = p_batch_id loop
      delete from public.claim_evidence where id = r.id;
      perform public.write_audit('claim_evidence', r.id, null,
        jsonb_build_object('claim', r.claim_id, 'quote', r.quote, 'stance', r.stance), null, 'ui', v_why, r.source_item_id);
    end loop;
    -- A fact left with no proof is set aside (never deleted); one a person also proved stays.
    if v_old_status is not null and v_old_status <> 'archived'
       and not exists (select 1 from public.claim_evidence e where e.claim_id = p_ref_id) then
      update public.claim set status = 'archived' where id = p_ref_id;
      perform public.write_audit('claim', p_ref_id, 'triage', jsonb_build_object('status', v_old_status),
        jsonb_build_object('status', 'archived'), 'ui', v_why, null);
    end if;
    for r in select ra.id, ra.status from public.research_answer ra
              where ra.accept_batch_id = p_batch_id and ra.claim_id = p_ref_id and ra.field <> 'contact_status'
                and ra.status in ('accepted', 'edited') loop
      update public.research_answer set status = 'undone', reason_note = v_note, decided_by = v_uid, decided_at = now()
       where id = r.id;
      perform public.write_audit('research_answer', r.id, 'status', to_jsonb(r.status), to_jsonb('undone'::text), 'ui', v_note, null);
    end loop;

  elsif p_kind = 'contact_status' then
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select * into v_ch from public.champion where id = p_ref_id for update;
    -- A person changed it since: their value stands.
    if found and v_ch.contact_status_accept_batch_id = p_batch_id then
      select al.old_value into v_prev from public.audit_log al
       where al.accept_batch_id = p_batch_id and al.entity_table = 'champion' and al.entity_id = p_ref_id
         and al.field = 'contact_status_prev'
       order by al.at asc limit 1;
      update public.champion
         set contact_status = v_prev ->> 'contact_status',
             contact_status_origin = v_prev ->> 'contact_status_origin',
             contact_status_research_answer_id = (v_prev ->> 'contact_status_research_answer_id')::uuid,
             contact_status_set_by = (v_prev ->> 'contact_status_set_by')::uuid,
             contact_status_set_at = (v_prev ->> 'contact_status_set_at')::timestamptz,
             evidence_claim_id = case when v_prev is null then evidence_claim_id else (v_prev ->> 'evidence_claim_id')::uuid end
       where id = p_ref_id;
      perform public.write_audit('champion', p_ref_id, 'contact_status', to_jsonb(v_ch.contact_status),
        coalesce(v_prev -> 'contact_status', 'null'::jsonb), 'ui', v_why, null);
    end if;
    for r in select ra.id, ra.status from public.research_answer ra
              where ra.accept_batch_id = p_batch_id and ra.field = 'contact_status' and ra.status in ('accepted', 'edited')
                and ra.person_id = v_ch.person_id and ra.account_id = v_ch.agency_account_id loop
      update public.research_answer set status = 'undone', reason_note = v_note, decided_by = v_uid, decided_at = now()
       where id = r.id;
      perform public.write_audit('research_answer', r.id, 'status', to_jsonb(r.status), to_jsonb('undone'::text), 'ui', v_note, null);
    end loop;

  elsif p_kind = 'email' then
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select * into v_pe from public.person_email where id = p_ref_id for update;
    if found and v_pe.accept_batch_id = p_batch_id then
      if exists (select 1 from public.audit_log al
                  where al.accept_batch_id = p_batch_id and al.entity_table = 'person_email' and al.entity_id = p_ref_id
                    and al.field is null) then
        -- Added by the batch: it no longer counts as a valid address (no hard delete).
        update public.person_email set status = 'risky', verified_by = null, verified_at = null where id = p_ref_id;
        perform public.write_audit('person_email', p_ref_id, 'status', to_jsonb(v_pe.status), to_jsonb('risky'::text), 'ui', v_why, null);
      else
        select al.old_value into v_prev from public.audit_log al
         where al.accept_batch_id = p_batch_id and al.entity_table = 'person_email' and al.entity_id = p_ref_id
           and al.field = 'status_prev'
         order by al.at asc, al.id limit 1;
        if v_prev is not null then
          update public.person_email
             set status = v_prev ->> 'status',
                 verified_by = (v_prev ->> 'verified_by')::uuid,
                 verified_at = (v_prev ->> 'verified_at')::timestamptz
           where id = p_ref_id;
          perform public.write_audit('person_email', p_ref_id, 'status', to_jsonb(v_pe.status), v_prev -> 'status', 'ui', v_why, null);
        end if;
      end if;
    end if;

  elsif p_kind = 'employment' then
    for r in select i.ref_id from public.v_auto_accept_item i
              where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
      perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
    end loop;
    select * into v_e from public.employment where id = p_ref_id for update;
    if found and v_e.accept_batch_id = p_batch_id then
      select al.old_value into v_prev from public.audit_log al
       where al.accept_batch_id = p_batch_id and al.entity_table = 'employment' and al.entity_id = p_ref_id
         and al.field = 'verification_prev'
       order by al.at asc limit 1;
      if v_prev is not null then
        update public.employment
           set last_verified_at = (v_prev ->> 'last_verified_at')::timestamptz,
               verified_by_claim_id = (v_prev ->> 'verified_by_claim_id')::uuid
         where id = p_ref_id;
        perform public.write_audit('employment', p_ref_id, 'last_verified_at', to_jsonb(v_e.last_verified_at),
          v_prev -> 'last_verified_at', 'ui', v_why, null);
      elsif v_e.end_date is null then
        -- A job the batch added: ended, never deleted.
        update public.employment set end_date = current_date, accept_batch_id = null where id = p_ref_id;
        perform public.write_audit('employment', p_ref_id, 'end_date', null, to_jsonb(current_date), 'ui', v_why, null);
      end if;
    end if;

  elsif p_kind = 'name' then
    select * into v_m from public.mention where id = p_ref_id for update;
    if found and v_m.resolution = 'linked' and v_m.resolved_by is not distinct from v_bot then
      -- Suggestions that moved with the link and were accepted by a person (or kept) depend on it.
      if exists (
        select 1 from public.audit_log al
          join public.research_answer ra on ra.id = al.entity_id
         where al.accept_batch_id = p_batch_id and al.entity_table = 'research_answer' and al.field = 'mention_id'
           and al.old_value = to_jsonb(p_ref_id)
           and ra.status in ('accepted', 'edited')
           and (ra.accept_batch_id is distinct from p_batch_id
                or exists (select 1 from public.auto_accept_item_review x
                            where x.batch_id = p_batch_id and x.kind = 'fact' and x.ref_id = ra.claim_id and x.review_state = 'kept')))
      then
        if p_strict then
          raise exception 'suggestions accepted under this name depend on the link' using errcode = 'P0001', hint = 'name_in_use';
        end if;
        v_outcome := 'kept';
      else
        for r in select i.ref_id from public.v_auto_accept_item i
                  where i.batch_id = p_batch_id and i.kind = 'lead' and i.review_state = 'pending' loop
          perform public.aa_undo_item(p_batch_id, 'lead', r.ref_id, p_reason, false);
        end loop;
        -- The batch's facts made from suggestions that came with the name go first.
        for r in select distinct ra.claim_id from public.audit_log al
                   join public.research_answer ra on ra.id = al.entity_id
                  where al.accept_batch_id = p_batch_id and al.entity_table = 'research_answer' and al.field = 'mention_id'
                    and al.old_value = to_jsonb(p_ref_id) and ra.accept_batch_id = p_batch_id
                    and ra.status in ('accepted', 'edited') and ra.claim_id is not null
                    and not exists (select 1 from public.auto_accept_item_review x
                                     where x.batch_id = p_batch_id and x.kind = 'fact' and x.ref_id = ra.claim_id) loop
          perform public.aa_undo_item(p_batch_id, 'fact', r.claim_id, p_reason, false);
        end loop;
        select al.old_value into v_prev from public.audit_log al
         where al.accept_batch_id = p_batch_id and al.entity_table = 'mention' and al.entity_id = p_ref_id and al.field = 'resolution'
         order by al.at asc limit 1;
        update public.mention
           set resolution = coalesce(nullif(v_prev #>> '{}', 'linked'), 'review'), resolved_account_id = null, resolved_by = v_uid
         where id = p_ref_id;
        update public.research_answer ra
           set account_id = null, mention_id = p_ref_id
         where ra.account_id = v_m.resolved_account_id and ra.status in ('proposed', 'undone')
           and ra.id in (select al.entity_id from public.audit_log al
                          where al.accept_batch_id = p_batch_id and al.entity_table = 'research_answer'
                            and al.field = 'mention_id' and al.old_value = to_jsonb(p_ref_id));
        perform public.write_audit('mention', p_ref_id, 'resolution', to_jsonb('linked'::text),
          to_jsonb(coalesce(nullif(v_prev #>> '{}', 'linked'), 'review')), 'ui', v_why, v_m.source_item_id);
      end if;
    end if;
  else
    raise exception 'unknown item kind %', p_kind using errcode = '22023';
  end if;

  insert into public.auto_accept_item_review (batch_id, kind, ref_id, review_state, reviewed_by, reason)
  values (p_batch_id, p_kind, p_ref_id, v_outcome, v_uid,
          case when v_outcome = 'kept' then 'kept: suggestions accepted under this name depend on it' else v_note end)
  on conflict (batch_id, kind, ref_id) do nothing;
  perform public.write_audit('auto_accept_batch', p_batch_id, p_kind || ':' || p_ref_id::text, to_jsonb('pending'::text),
    to_jsonb(v_outcome), 'ui', v_note, null);
  return v_outcome;
end;
$$;

revoke execute on function public.aa_undo_item(uuid, text, uuid, text, boolean) from public, anon, authenticated;

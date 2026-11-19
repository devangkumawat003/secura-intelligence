-- S-local-86 (19 Nov 2026, remediation plan Phase 7, owner-approved "fix the reader go-live test"):
-- set_prompt_live compares like with like. A reader score records the scorer and test set it was made with
-- (`eval_score.scorer`, `goldVersion`, `cases`; a score without them is scorer 1 on test set 1). A candidate made
-- with another scorer or test set than the live version's score is refused (hint scores_not_comparable): re-score
-- the live version first (`npm run eval` re-baselines it). FR-AIC-8. Everything else is unchanged from P11a.
create or replace function public.set_prompt_live(p_id uuid, p_reason text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v public.prompt_version%rowtype;
  v_live public.prompt_version%rowtype;
  num text[] := array['precision', 'recall', 'quotesFound'];
  f text;
begin
  perform public.require_permission('prompt.golive');
  select * into v from public.prompt_version where id = p_id for update;
  if not found then
    raise exception 'prompt version not found' using errcode = 'P0002';
  end if;
  if v.status = 'live' then return; end if;
  if v.eval_score is null then
    raise exception 'run the eval first' using errcode = 'P0001', hint = 'no_eval';
  end if;
  if v.step = 'kundli' then
    if v.owner_reviewed_at is null then
      raise exception 'a person must review a trial Kundli first' using errcode = 'P0001', hint = 'not_reviewed';
    end if;
    if coalesce((v.eval_score ->> 'gatePassed')::boolean, false) is not true then
      raise exception 'the Kundli checks did not pass' using errcode = 'P0001', hint = 'checks_failed';
    end if;
  end if;
  select * into v_live from public.prompt_version where step = v.step and status = 'live' for update;
  if found and v_live.eval_score is not null then
    if v.step = 'reader' and (
         coalesce(v.eval_score ->> 'scorer', '1') <> coalesce(v_live.eval_score ->> 'scorer', '1')
      or coalesce(v.eval_score ->> 'goldVersion', '1') <> coalesce(v_live.eval_score ->> 'goldVersion', '1')
      or coalesce(v.eval_score ->> 'cases', '') <> coalesce(v_live.eval_score ->> 'cases', '')) then
      raise exception 'this score and the live one were made with a different scorer or test set: re-score the live version first'
        using errcode = 'P0001', hint = 'scores_not_comparable';
    end if;
    foreach f in array num loop
      if coalesce((v.eval_score ->> f)::numeric, 0) < coalesce((v_live.eval_score ->> f)::numeric, 0) then
        raise exception 'this version scores lower than the live one (%)', f using errcode = 'P0001', hint = 'scores_lower';
      end if;
    end loop;
    if coalesce((v.eval_score ->> 'overstated')::numeric, 0) > coalesce((v_live.eval_score ->> 'overstated')::numeric, 0)
       or coalesce((v.eval_score ->> 'inventedDates')::numeric, 0) > coalesce((v_live.eval_score ->> 'inventedDates')::numeric, 0) then
      raise exception 'this version scores lower than the live one' using errcode = 'P0001', hint = 'scores_lower';
    end if;
  end if;
  if found then
    update public.prompt_version set status = 'retired' where id = v_live.id;
    perform public.write_audit('prompt_version', v_live.id, 'status', to_jsonb('live'::text), to_jsonb('retired'::text), 'ui', p_reason, null);
  end if;
  update public.prompt_version
     set status = 'live', approved_by = (select auth.uid()), approved_at = now()
   where id = p_id;
  perform public.write_audit('prompt_version', p_id, 'status', to_jsonb(v.status), to_jsonb('live'::text), 'ui', p_reason, null);
end;
$$;

revoke execute on function public.set_prompt_live(uuid, text) from public, anon;
grant execute on function public.set_prompt_live(uuid, text) to authenticated, service_role;

-- S-local-92 (19 Nov 2026, remediation, pre-approved by the owner: "wait for better AI first"): the second reader
-- (step 'verifier') gets its own go-live gate (FR-AIC-8). Its eval score (scripts/dev/eval-verifier.mts --set, on
-- src/modules/extraction/evals/verifier/cases.json) records:
--   flaggedRejected  share of suggestions that must not be accepted that it marks Wrong / Not supported (higher = better)
--   flaggedAccepted  share of suggestions a person accepted that it marks Wrong / Not supported (lower = better)
--   setVersion, cases, scorer  the test set and scorer, so only like is compared with like
-- A verifier draft goes live only when the live verifier has a score on the same test set (same setVersion, cases and
-- scorer; else hint scores_not_comparable / live_not_scored), it flags MORE rejected suggestions, and it flags no more
-- accepted ones than the live version plus 0.02 (two points: run-to-run spread; TS twin VERIFIER_GATE_TOLERANCE in
-- evals/verifier-score.ts, test in tests/db/s-local-92-verifier-gate.test.ts). The reader's precision / recall checks no
-- longer apply to the verifier (its score has neither, so they passed every draft). Everything else is S-local-86.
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
  -- Keep equal to VERIFIER_GATE_TOLERANCE (src/modules/extraction/evals/verifier-score.ts).
  verifier_tolerance constant numeric := 0.02;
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
  if v.step = 'verifier' then
    if v.eval_score ->> 'flaggedRejected' is null or v.eval_score ->> 'flaggedAccepted' is null then
      raise exception 'score this version on the second reader test set first' using errcode = 'P0001', hint = 'no_eval';
    end if;
    if found then
      if v_live.eval_score is null or v_live.eval_score ->> 'flaggedRejected' is null then
        raise exception 'the live second reader has no score on the test set: score it first' using errcode = 'P0001', hint = 'live_not_scored';
      end if;
      if coalesce(v.eval_score ->> 'setVersion', '') <> coalesce(v_live.eval_score ->> 'setVersion', '')
        or coalesce(v.eval_score ->> 'cases', '') <> coalesce(v_live.eval_score ->> 'cases', '')
        or coalesce(v.eval_score ->> 'scorer', '1') <> coalesce(v_live.eval_score ->> 'scorer', '1') then
        raise exception 'this score and the live one were made on a different test set: re-score the live version first'
          using errcode = 'P0001', hint = 'scores_not_comparable';
      end if;
      if (v.eval_score ->> 'flaggedRejected')::numeric <= (v_live.eval_score ->> 'flaggedRejected')::numeric then
        raise exception 'this version does not flag more of the rejected suggestions than the live one' using errcode = 'P0001', hint = 'scores_lower';
      end if;
      if (v.eval_score ->> 'flaggedAccepted')::numeric > (v_live.eval_score ->> 'flaggedAccepted')::numeric + verifier_tolerance then
        raise exception 'this version flags more of the accepted suggestions than the live one' using errcode = 'P0001', hint = 'scores_lower';
      end if;
    end if;
  elsif found and v_live.eval_score is not null then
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
  if v_live.id is not null then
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

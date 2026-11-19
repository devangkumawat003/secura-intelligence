-- S-local-87 (remediation plan Phase 6, pre-approved 19 Nov 2026): lead_dock_problem without the per-phrase regex.
--
-- Why: lead_dock_problem took ~14–36 ms per Verified DJI dock fact (265 ms for 18 facts on dev; the Priority accounts
-- page about 2.6 s). has_future_intent_words built and ran one regular expression per future-intent phrase per quote
-- (~100 phrases), more distinct patterns than Postgres's compiled-regex cache holds, so every pattern was recompiled
-- on every call.
--
-- What (same answers, same signatures):
--   * future_intent_text(text): the folded text the check reads (NFKC, lower case, whitespace collapsed, unaccented).
--   * future_intent_pattern(text[]): ONE regex for the whole list: (^|[^[:alnum:]])(p1|p2|…)([^[:alnum:]]|$), each
--     phrase folded the same way and regex-escaped; null for an empty list. Alternation = "any phrase matches", the
--     same as the old EXISTS over the phrases.
--   * has_future_intent_words v2 = folded text ~ pattern (one compiled regex, cached).
--   * lead_dock_problem v2 builds the pattern once per call and folds each quote once. Logic unchanged (S-local-64).
-- Parity: tests/db/s-local-64-lead-dock-age.test.ts (unchanged) and tests/db/s-local-87-lead-dock-speed.test.ts
-- (old per-phrase form = new form on every supporting quote of every dock fact).

create or replace function public.future_intent_text(p_text text)
returns text
language sql
immutable
parallel safe
set search_path = ''
as $fn$
  select public.f_unaccent(lower(regexp_replace(normalize(coalesce(p_text, ''), NFKC), '\s+', ' ', 'g')));
$fn$;

create or replace function public.future_intent_pattern(p_phrases text[])
returns text
language sql
immutable
parallel safe
set search_path = ''
as $fn$
  select '(^|[^[:alnum:]])('
         || string_agg(regexp_replace(public.future_intent_text(ph), '([.*+?^${}()|\[\]\\])', '\\\1', 'g'), '|')
         || ')([^[:alnum:]]|$)'
    from unnest(coalesce(p_phrases, '{}'::text[])) as ph
   where length(trim(ph)) > 0;
$fn$;

create or replace function public.has_future_intent_words(p_text text, p_phrases text[])
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $fn$
  select coalesce(public.future_intent_text(p_text) ~ public.future_intent_pattern(p_phrases), false);
$fn$;

create or replace function public.lead_dock_problem(p_claim_id uuid)
returns text
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_params jsonb;
  v_months integer;
  v_stages text[];
  v_pattern text;
  v_account uuid;
  v_event date;
  v_stage text;
  v_planned boolean;
  v_date date;
begin
  select rv.params into v_params
    from public.rule_version rv
   where rv.rule = 'lead' and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
   order by rv.version desc
   limit 1;
  v_months := coalesce((v_params ->> 'dockMaxMonths')::integer, 24);
  v_stages := coalesce((select array_agg(x) from jsonb_array_elements_text(v_params -> 'dockStages') as x), array['pilot', 'deployed', 'expanded']);
  -- S-local-87: the phrase list as one pattern, built once per call.
  v_pattern := public.future_intent_pattern(coalesce((select array_agg(x) from jsonb_array_elements_text(v_params -> 'futureIntentPhrases') as x), '{}'::text[]));

  select c.subject_account_id, c.event_date into v_account, v_event from public.claim c where c.id = p_claim_id;
  if not found then
    return null;
  end if;

  -- Only planned: every supporting quote has future-intent words.
  select bool_and(coalesce(public.future_intent_text(ce.quote) ~ v_pattern, false)) into v_planned
    from public.claim_evidence ce
   where ce.claim_id = p_claim_id and ce.stance = 'supports';
  if coalesce(v_planned, false) then
    return 'dji_dock_not_live';
  end if;

  select m.dock_stage into v_stage from private.mv_dfr_account_profile m where m.account_id = v_account;
  if v_stage is not null and not (v_stage = any (v_stages)) then
    return 'dji_dock_not_live';
  end if;

  select max(si.publish_date) into v_date
    from public.claim_evidence ce
    join public.source_item si on si.id = ce.source_item_id
   where ce.claim_id = p_claim_id and ce.stance = 'supports';
  v_date := coalesce(v_date, v_event);
  if v_date is null or v_date < now() - make_interval(months => v_months) then
    return 'dji_dock_too_old';
  end if;
  return null;
end;
$fn$;

-- The old per-phrase form, kept only for the parity test (service role).
create or replace function public.has_future_intent_words_v1(p_text text, p_phrases text[])
returns boolean
language sql
immutable
parallel safe
set search_path = ''
as $fn$
  with h as (select public.f_unaccent(lower(regexp_replace(normalize(coalesce(p_text, ''), NFKC), '\s+', ' ', 'g'))) as t)
  select exists (
    select 1
      from unnest(coalesce(p_phrases, '{}'::text[])) as ph, h
     where length(trim(ph)) > 0
       and h.t ~ ('(^|[^[:alnum:]])'
                  || regexp_replace(public.f_unaccent(lower(regexp_replace(normalize(ph, NFKC), '\s+', ' ', 'g'))), '([.*+?^${}()|\[\]\\])', '\\\1', 'g')
                  || '([^[:alnum:]]|$)')
  );
$fn$;

-- Parity rows: every supporting quote of a live dock fact, old vs new answer (service role only).
create or replace function public.future_intent_parity()
returns table (evidence_id uuid, old_answer boolean, new_answer boolean)
language plpgsql
stable
security definer
set search_path = ''
as $fn$
declare
  v_phrases text[];
begin
  if not public.is_service_role() then
    raise exception 'future_intent_parity is for the service role' using errcode = '42501';
  end if;
  select coalesce((select array_agg(x) from jsonb_array_elements_text(rv.params -> 'futureIntentPhrases') as x), '{}'::text[]) into v_phrases
    from public.rule_version rv
   where rv.rule = 'lead' and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
   order by rv.version desc limit 1;
  return query
  select ce.id, public.has_future_intent_words_v1(ce.quote, v_phrases), public.has_future_intent_words(ce.quote, v_phrases)
    from public.claim_evidence ce join public.claim c on c.id = ce.claim_id
   where c.claim_type in ('dock_deployment', 'stage') and c.status <> 'archived' and ce.stance = 'supports';
end;
$fn$;

revoke execute on function public.future_intent_text(text) from public, anon;
grant execute on function public.future_intent_text(text) to authenticated, service_role;
revoke execute on function public.future_intent_pattern(text[]) from public, anon;
grant execute on function public.future_intent_pattern(text[]) to authenticated, service_role;
revoke execute on function public.has_future_intent_words_v1(text, text[]) from public, anon, authenticated;
grant execute on function public.has_future_intent_words_v1(text, text[]) to service_role;
revoke execute on function public.future_intent_parity() from public, anon, authenticated;
grant execute on function public.future_intent_parity() to service_role;

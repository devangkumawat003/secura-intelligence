-- S-local-68: what a proof quote may be (remediation plan Phase 3 items 2 and 4, pre-approved with the Phase 3 plan).
-- Rule fixes only: no existing fact, proof or suggestion is changed.
--
-- * rule_version 'proof_quote' v1 (claims/rules/proof-quote.ts):
--   - boilerplate: tender form labels that pass the quote check but prove nothing. Moved here from
--     rule_version 'data_checks' (S-local-65) so there is ONE list: the AI quote check (extraction checkAnswerSet),
--     a person's fact form and Accept (claims write path) and the nightly data check boilerplate_quote all read it.
--   - dockMakerWindowChars: a sentence naming a dock's maker away from the dock's own words counts only within this
--     many characters of them, in the same paragraph, unless it names the dock product or the agency / site
--     (claims/rules/dock-vendor.ts dockMakerSentence).
-- * rule_version 'data_checks' v2 = v1 without 'boilerplate'; data_check_params() adds the live 'proof_quote' list,
--   so the SQL check (data_check_sql 'boilerplate_quote', $2 -> 'boilerplate') is unchanged.

-- ===========================================================================
-- 1. rule name 'proof_quote' (the S-local-61 / S-local-65 / S-local-67 pattern)
-- ===========================================================================
do $$
declare
  v_def text;
  v_vals text[];
begin
  select pg_get_constraintdef(oid) into v_def from pg_constraint where conname = 'rule_version_rule_check' and conrelid = 'public.rule_version'::regclass;
  if v_def like '%{%' then
    v_vals := string_to_array(substring(v_def from '\{([^}]*)\}'), ',');
  else
    select array_agg(m[1]) into v_vals from regexp_matches(v_def, '''([a-z_]+)''', 'g') as m;
  end if;
  if v_vals is null or array_length(v_vals, 1) < 10 then
    raise exception 'could not read rule_version_rule_check: %', v_def;
  end if;
  if not ('proof_quote' = any (v_vals)) then
    v_vals := array_append(v_vals, 'proof_quote'::text);
    execute 'alter table public.rule_version drop constraint rule_version_rule_check';
    execute format('alter table public.rule_version add constraint rule_version_rule_check check (rule = any (%L::text[]))', v_vals);
  end if;
end;
$$;

-- ===========================================================================
-- 2. proof_quote v1 (the list copied from the live data_checks row, so nothing changes in meaning)
-- ===========================================================================
insert into public.rule_version (rule, program, version, params, reason)
select 'proof_quote', 'dfr', 1,
       jsonb_build_object(
         'boilerplate', coalesce(
           (select rv.params -> 'boilerplate' from public.rule_version rv
             where rv.rule = 'data_checks' and rv.program = 'dfr' and rv.valid_to is null
             order by rv.version desc limit 1),
           jsonb_build_array(
             '^\s*address for submission',
             '^\s*kunngjøringstype\s*:',
             '^\s*a contract/lot is awarded',
             '^\s*awarded contract - this means')),
         'dockMakerWindowChars', 300),
       'S-local-68: one list of tender form labels that are never proof (quote check, fact form, Accept, data check), and how near the dock''s words its maker''s sentence must be.';

-- ===========================================================================
-- 3. data_checks v2 without the list; data_check_params() reads it from proof_quote
-- ===========================================================================
update public.rule_version set valid_to = now()
 where rule = 'data_checks' and program = 'dfr' and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'data_checks', 'dfr', coalesce(max(version), 0) + 1,
       (select params from public.rule_version where rule = 'data_checks' and program = 'dfr' order by version desc limit 1) - 'boilerplate',
       'S-local-68: the tender form labels moved to rule_version proof_quote (one list for every proof path).'
  from public.rule_version where rule = 'data_checks' and program = 'dfr';

create or replace function public.data_check_params()
returns table (rule_version_id uuid, params jsonb)
language sql
stable
security definer
set search_path = ''
as $$
  select rv.id,
         rv.params || jsonb_build_object('boilerplate', coalesce((
           select pq.params -> 'boilerplate' from public.rule_version pq
            where pq.rule = 'proof_quote' and pq.program = 'dfr' and pq.valid_from <= now() and (pq.valid_to is null or pq.valid_to > now())
            order by pq.version desc limit 1), '[]'::jsonb))
  from public.rule_version rv
  where rv.rule = 'data_checks' and rv.program = 'dfr' and rv.valid_from <= now() and (rv.valid_to is null or rv.valid_to > now())
  order by rv.version desc limit 1;
$$;
comment on function public.data_check_params() is 'S-local-65 / S-local-68: the live data_checks params, plus the boilerplate list from the live proof_quote rule.';
revoke all on function public.data_check_params() from public, anon;

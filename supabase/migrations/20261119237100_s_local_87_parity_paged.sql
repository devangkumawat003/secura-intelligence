-- S-local-87, part 2: the parity check reads the proofs a page at a time (the whole set ran past the 8 s statement
-- timeout on dev, because the old per-phrase form is the slow one being compared).
drop function if exists public.future_intent_parity();

create function public.future_intent_parity(p_offset integer default 0, p_limit integer default 300)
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
  select p.id, public.has_future_intent_words_v1(p.quote, v_phrases), public.has_future_intent_words(p.quote, v_phrases)
    from (
      select ce.id, ce.quote
        from public.claim_evidence ce join public.claim c on c.id = ce.claim_id
       where c.claim_type in ('dock_deployment', 'stage') and c.status <> 'archived' and ce.stance = 'supports'
       order by ce.id
      offset greatest(p_offset, 0) limit least(greatest(p_limit, 1), 1000)
    ) p;
end;
$fn$;
revoke execute on function public.future_intent_parity(integer, integer) from public, anon, authenticated;
grant execute on function public.future_intent_parity(integer, integer) to service_role;

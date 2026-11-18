-- S-local-59 (approved by the owner 18 Nov 2026): the second reader's reason and run.
-- Second reader v2 (prompts/verifier/v2.md) gives each Wrong / Not supported one of the FR-SIG-8 reject reasons it can
-- judge from one page. The run id says which prompt version gave the verdict, so v2 can recheck what v1 checked.
-- The reason is a hint like the verdict: it never rejects a suggestion, sets confidence or changes a status (FR-SIG-9).

alter table public.research_answer
  add column verifier_reason text
    check (verifier_reason in ('wrong_entity', 'not_in_text', 'overstated', 'irrelevant')),
  add column verifier_run_id uuid references public.ai_run(id);

comment on column public.research_answer.verifier_reason is
  'S-local-59: the second reader''s reason for wrong / not_supported (FR-SIG-8 codes it can judge from one page; never duplicate or outdated, which code decides). Null for ok and for v1 verdicts.';
comment on column public.research_answer.verifier_run_id is
  'S-local-59: the second reader''s ai_run that gave verifier_verdict (its prompt version). Null for verdicts before 18 Nov 2026.';

-- The old 3-argument function is replaced by one with two optional arguments, so every existing call
-- (verdict, note) behaves as before.
drop function if exists public.set_answer_verdict(uuid, text, text);

create or replace function public.set_answer_verdict(
  p_answer_id uuid,
  p_verdict text,
  p_note text default null,
  p_reason text default null,
  p_run_id uuid default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_verdict not in ('ok', 'wrong', 'not_supported', 'missed') then
    raise exception 'unknown verdict %', p_verdict using errcode = '22023';
  end if;
  if p_reason is not null and p_verdict not in ('wrong', 'not_supported') then
    raise exception 'a reason goes only with wrong or not_supported, not %', p_verdict using errcode = '22023';
  end if;
  if p_reason is not null and p_reason not in ('wrong_entity', 'not_in_text', 'overstated', 'irrelevant') then
    raise exception 'unknown reason %', p_reason using errcode = '22023';
  end if;
  -- A new verdict replaces the old one whole: an old reason or run never survives it.
  update public.research_answer
     set verifier_verdict = p_verdict,
         verifier_note = left(p_note, 500),
         verifier_reason = p_reason,
         verifier_run_id = p_run_id
   where id = p_answer_id and status = 'proposed';
end;
$$;

revoke all on function public.set_answer_verdict(uuid, text, text, text, uuid) from public, anon;
grant execute on function public.set_answer_verdict(uuid, text, text, text, uuid) to authenticated, service_role;

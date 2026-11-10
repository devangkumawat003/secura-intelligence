-- English for every non-English source (owner, 1 Nov 2026): the reader returns an
-- English rendering of each quoted passage (stored on the suggestion, carried to the
-- proof as quote_translation on accept), and a whole page can be translated once on
-- request and cached. The original words stay the proof; the English is a reading aid.

alter table public.research_answer add column words_en text;
comment on column public.research_answer.words_en is 'English rendering of `words` by the reader when the page is not in English; a reading aid, never the proof.';

create or replace function public.propose_answer(
  p_account_id uuid,
  p_question text,
  p_field text,
  p_value jsonb,
  p_words text,
  p_source_item_id uuid,
  p_quote_start integer,
  p_quote_end integer,
  p_origin text,
  p_person_id uuid default null,
  p_group_key text default null,
  p_ai_run_id uuid default null,
  p_verifier_verdict text default null,
  p_verifier_note text default null,
  p_mention_id uuid default null,
  p_words_en text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_account_id is null and p_mention_id is null then
    raise exception 'a suggestion needs an account or a pending name' using errcode = '22023';
  end if;
  if exists (select 1 from public.research_answer r
             where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
               and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
               and r.source_item_id = p_source_item_id and r.status = 'rejected') then
    return null;
  end if;
  select r.id into v_id from public.research_answer r
   where r.account_id is not distinct from p_account_id and r.mention_id is not distinct from p_mention_id
     and r.field = p_field and r.value = coalesce(p_value, '{}'::jsonb)
     and r.source_item_id = p_source_item_id and r.status = 'proposed'
     and r.person_id is not distinct from p_person_id;
  if v_id is not null then
    if p_words_en is not null then
      update public.research_answer set words_en = coalesce(words_en, p_words_en) where id = v_id;
    end if;
    return v_id;
  end if;
  insert into public.research_answer (account_id, mention_id, person_id, question, field, value, words, words_en, source_item_id,
    quote_start, quote_end, group_key, origin, ai_run_id, verifier_verdict, verifier_note)
  values (p_account_id, p_mention_id, p_person_id, p_question, trim(p_field), coalesce(p_value, '{}'::jsonb), trim(p_words), nullif(trim(coalesce(p_words_en, '')), ''),
    p_source_item_id, p_quote_start, p_quote_end, p_group_key, p_origin, p_ai_run_id, p_verifier_verdict, p_verifier_note)
  returning id into v_id;
  perform public.write_audit('research_answer', v_id, null, null,
    jsonb_build_object('account', p_account_id, 'mention', p_mention_id, 'question', p_question, 'field', p_field, 'origin', p_origin),
    case when p_origin = 'ai' then 'ai_agent' when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;
drop function if exists public.propose_answer(uuid, text, text, jsonb, text, uuid, integer, integer, text, uuid, text, uuid, text, text, uuid);

-- A whole page in English, once, cached. The saved text is never changed.
create table public.source_item_translation (
  source_item_id uuid primary key references public.source_item (id),
  language text not null default 'en',
  text text not null,
  model text,
  ai_run_id uuid references public.ai_run (id),
  cost_usd numeric(10, 4),
  created_at timestamptz not null default now(),
  created_by uuid references public.app_user (id)
);
alter table public.source_item_translation enable row level security;
revoke all on public.source_item_translation from anon;
revoke insert, update, delete, truncate on public.source_item_translation from authenticated;
grant select on public.source_item_translation to authenticated;
create policy source_item_translation_read on public.source_item_translation for select to authenticated using ((select public.authorize('evidence.write')));

create or replace function public.save_page_translation(p_source_item_id uuid, p_text text, p_model text default null, p_ai_run_id uuid default null, p_cost_usd numeric default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  insert into public.source_item_translation (source_item_id, text, model, ai_run_id, cost_usd, created_by)
  values (p_source_item_id, p_text, p_model, p_ai_run_id, p_cost_usd, (select auth.uid()))
  on conflict (source_item_id) do update set text = excluded.text, model = excluded.model, ai_run_id = excluded.ai_run_id, cost_usd = excluded.cost_usd, created_at = now(), created_by = excluded.created_by;
end;
$$;
revoke execute on function public.save_page_translation(uuid, text, text, uuid, numeric) from public, anon;
grant execute on function public.save_page_translation(uuid, text, text, uuid, numeric) to authenticated, service_role;

alter table public.ai_run drop constraint if exists ai_run_step_check;
alter table public.ai_run add constraint ai_run_step_check check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate'));
alter table public.prompt_version drop constraint if exists prompt_version_step_check;
alter table public.prompt_version add constraint prompt_version_step_check check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate'));
insert into public.ai_switch (scope, key) values ('step', 'translate') on conflict do nothing;

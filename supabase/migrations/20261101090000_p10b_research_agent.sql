-- P10b: the research agent and the Kundli (S-local-13d, owner decision 3 and 10).
-- The agent saves pages (through the feeds' open_and_save) and leaves a
-- step-by-step trace (ai_run + ai_run_step, P10a). It never proposes facts:
-- the page reader does that on the saved pages. The Kundli is a dated
-- research document per agency, written by AI from the pages it read, citing
-- page ids; it is never a fact and never a prerequisite for anything.

create table public.kundli_doc (
  id uuid primary key default gen_random_uuid(),
  account_id uuid not null references public.account (id),
  ai_run_id uuid references public.ai_run (id),
  version integer not null,
  body_md text not null check (length(trim(body_md)) > 0),
  -- The saved pages the document cites (every citation must be one of them).
  source_item_ids uuid[] not null default '{}',
  playbook text not null default 'kundli',
  model text,
  prompt_version text,
  created_at timestamptz not null default now(),
  created_by uuid references public.app_user (id),
  unique (account_id, version)
);
create index kundli_doc_account_idx on public.kundli_doc (account_id, version desc);
comment on table public.kundli_doc is 'The per-agency research dossier (owner decision 3): AI-written on a manual click, dated, citing saved page ids. Never a fact.';

alter table public.kundli_doc enable row level security;
revoke all on public.kundli_doc from anon;
revoke insert, update, delete, truncate on public.kundli_doc from authenticated;
grant select on public.kundli_doc to authenticated;
create policy kundli_doc_read on public.kundli_doc for select to authenticated using ((select public.authorize('evidence.write')));

-- Written by the agent (service role) or a person pasting a document (evidence.write). Audited.
create or replace function public.save_kundli_doc(
  p_account_id uuid,
  p_body_md text,
  p_source_item_ids uuid[] default '{}',
  p_ai_run_id uuid default null,
  p_playbook text default 'kundli',
  p_model text default null,
  p_prompt_version text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_version integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if not exists (select 1 from public.account where id = p_account_id and merged_into_id is null) then
    raise exception 'agency not found' using errcode = 'P0002';
  end if;
  if exists (select 1 from unnest(coalesce(p_source_item_ids, '{}')) s(id) where not exists (select 1 from public.source_item si where si.id = s.id)) then
    raise exception 'a cited page does not exist' using errcode = '22023', hint = 'unknown_page';
  end if;
  select coalesce(max(version), 0) + 1 into v_version from public.kundli_doc where account_id = p_account_id;
  insert into public.kundli_doc (account_id, ai_run_id, version, body_md, source_item_ids, playbook, model, prompt_version, created_by)
  values (p_account_id, p_ai_run_id, v_version, p_body_md, coalesce(p_source_item_ids, '{}'), coalesce(p_playbook, 'kundli'), p_model, p_prompt_version, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('kundli_doc', v_id, null, null,
    jsonb_build_object('account_id', p_account_id, 'version', v_version, 'pages', coalesce(array_length(p_source_item_ids, 1), 0), 'ai_run_id', p_ai_run_id),
    case when public.is_service_role() then 'ai_agent' else 'ui' end, null, null);
  return v_id;
end;
$$;
revoke execute on function public.save_kundli_doc(uuid, text, uuid[], uuid, text, text, text) from public, anon;
grant execute on function public.save_kundli_doc(uuid, text, uuid[], uuid, text, text, text) to authenticated, service_role;

-- Research runs per agency: the latest and the count, for the account page.
create view public.v_account_research
with (security_invoker = true) as
select a.id as account_id,
       (select max(r.started_at) from public.ai_run r where r.account_id = a.id and r.step = 'research') as last_research_at,
       (select count(*) from public.ai_run r where r.account_id = a.id and r.step = 'research') as research_runs,
       (select max(k.version) from public.kundli_doc k where k.account_id = a.id) as kundli_version
from public.account a
where a.merged_into_id is null;
revoke all on public.v_account_research from anon;
grant select on public.v_account_research to authenticated;

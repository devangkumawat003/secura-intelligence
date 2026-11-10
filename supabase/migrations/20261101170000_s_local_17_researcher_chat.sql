-- S-local-17: the Researcher chat (owner, 1 Nov 2026: "the researcher does not even look
-- like an AI agent; take a premade chat SDK and connect it to these tools").
-- A conversation is a chat_thread with its chat_message rows (UI message parts as sent
-- to the browser). Each turn of the agent is an ai_run with step 'chat' and one
-- ai_run_step per tool call, like the research agent. The chat never writes records
-- itself: every change goes through the same RPCs, behind an approval card.

create table public.chat_thread (
  id uuid primary key default gen_random_uuid(),
  created_by uuid not null references public.app_user (id),
  title text not null check (length(btrim(title)) > 0),
  -- Where the person was when the thread started: { route, accountId?, itemId? }.
  context jsonb not null default '{}'::jsonb,
  cost_usd numeric(10, 4) not null default 0,
  tool_calls integer not null default 0,
  turns integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);
comment on table public.chat_thread is 'A Researcher conversation (S-local-17). Owned by the person who started it.';
create index chat_thread_owner_idx on public.chat_thread (created_by, last_message_at desc);
create trigger chat_thread_set_updated_at before update on public.chat_thread
  for each row execute function public.set_updated_at();

create table public.chat_message (
  thread_id uuid not null references public.chat_thread (id),
  -- The UI message id from the chat SDK.
  id text not null check (length(id) between 1 and 200),
  position integer not null check (position >= 0),
  role text not null check (role in ('user', 'assistant', 'system')),
  parts jsonb not null default '[]'::jsonb check (jsonb_typeof(parts) = 'array'),
  metadata jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  primary key (thread_id, id)
);
comment on table public.chat_message is 'One message of a Researcher conversation: text, tool calls and their results as UI parts (S-local-17).';
create index chat_message_order_idx on public.chat_message (thread_id, position);

alter table public.chat_thread enable row level security;
alter table public.chat_message enable row level security;
revoke all on public.chat_thread, public.chat_message from anon;
revoke insert, update, delete, truncate on public.chat_thread, public.chat_message from authenticated;
grant select on public.chat_thread, public.chat_message to authenticated;
-- A person reads their own conversations; approvers and admins (audit.read) read all.
create policy chat_thread_read on public.chat_thread for select to authenticated
  using (created_by = (select auth.uid()) or (select public.authorize('audit.read')));
create policy chat_message_read on public.chat_message for select to authenticated
  using (exists (select 1 from public.chat_thread t where t.id = thread_id
                 and (t.created_by = (select auth.uid()) or (select public.authorize('audit.read')))));

-- chat_save: create the thread on its first turn, then upsert the messages the SDK
-- returns (it only appends, or extends its last assistant message). Only the owner
-- writes to a thread.
create or replace function public.chat_save(
  p_thread_id uuid,
  p_title text,
  p_context jsonb,
  p_messages jsonb,
  p_cost_usd numeric default 0,
  p_tool_calls integer default 0
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_owner uuid;
  v_uid uuid := (select auth.uid());
  m jsonb;
  i integer := 0;
begin
  perform public.require_permission('evidence.write');
  if jsonb_typeof(coalesce(p_messages, '[]'::jsonb)) <> 'array' then
    raise exception 'messages must be a list' using errcode = '22023';
  end if;
  select created_by into v_owner from public.chat_thread where id = p_thread_id for update;
  if v_owner is null then
    insert into public.chat_thread (id, created_by, title, context)
    values (p_thread_id, v_uid, left(coalesce(nullif(btrim(p_title), ''), 'Conversation'), 200), coalesce(p_context, '{}'::jsonb));
    perform public.write_audit('chat_thread', p_thread_id, 'created', null, to_jsonb(left(coalesce(p_title, ''), 200)), 'ui', null, null);
  elsif v_owner <> v_uid then
    raise exception 'only the person who started this conversation can continue it' using errcode = '42501';
  end if;
  for m in select * from jsonb_array_elements(coalesce(p_messages, '[]'::jsonb)) loop
    insert into public.chat_message (thread_id, id, position, role, parts, metadata)
    values (p_thread_id, m ->> 'id', i, m ->> 'role', coalesce(m -> 'parts', '[]'::jsonb), m -> 'metadata')
    on conflict (thread_id, id) do update
      set parts = excluded.parts, metadata = excluded.metadata, position = excluded.position, updated_at = now();
    i := i + 1;
  end loop;
  update public.chat_thread
     set cost_usd = cost_usd + greatest(coalesce(p_cost_usd, 0), 0),
         tool_calls = tool_calls + greatest(coalesce(p_tool_calls, 0), 0),
         turns = turns + 1,
         last_message_at = now()
   where id = p_thread_id;
end;
$$;
revoke execute on function public.chat_save(uuid, text, jsonb, jsonb, numeric, integer) from public, anon;
grant execute on function public.chat_save(uuid, text, jsonb, jsonb, numeric, integer) to authenticated;

-- Each turn is an ai_run with step 'chat'; the prompt is versioned like the others.
alter table public.ai_run drop constraint if exists ai_run_step_check;
alter table public.ai_run add constraint ai_run_step_check check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate', 'chat'));
alter table public.prompt_version drop constraint if exists prompt_version_step_check;
alter table public.prompt_version add constraint prompt_version_step_check check (step in ('reader', 'verifier', 'relevance', 'research', 'kundli', 'account_brief', 'discovery', 'ask', 'translate', 'chat'));
insert into public.ai_switch (scope, key) values ('step', 'chat') on conflict do nothing;

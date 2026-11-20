-- S-local-70 (owner-approved 18 Nov 2026): English for every text that is not English.
-- A shared, derived cache keyed by the original text (never by the record), so the original stays the proof and
-- nothing that is proof is rewritten. A reading aid like source_item_translation: deleting it loses nothing.

create table public.text_translation (
  text_hash text primary key check (length(text_hash) = 64),
  original text not null,
  english text,
  is_english boolean not null default false,
  model text,
  ai_run_id uuid references public.ai_run (id),
  created_at timestamptz not null default now(),
  check (is_english or english is not null)
);
comment on table public.text_translation is 'S-local-70: English for a text that is not English (contact titles, quotes, facts, snippets). Keyed by sha256 of the normalised original. A reading aid, never proof.';
comment on column public.text_translation.is_english is 'The model judged the text already English; screens then show it as is.';

alter table public.text_translation enable row level security;
revoke all on public.text_translation from anon;
revoke insert, update, delete, truncate on public.text_translation from authenticated;
grant select on public.text_translation to authenticated;
create policy text_translation_read on public.text_translation for select to authenticated using ((select public.authorize('evidence.write')));

-- Batch save: [{ "hash": "<64 hex>", "original": "...", "english": "..." | null, "is_english": bool }, ...].
-- One audit row per batch (not per line), so a backfill of thousands of short texts does not flood the log.
create or replace function public.save_text_translations(p_rows jsonb, p_model text default null, p_ai_run_id uuid default null)
returns integer
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_count integer := 0;
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  if p_rows is null or jsonb_typeof(p_rows) <> 'array' then
    raise exception 'rows must be a JSON array' using errcode = '22023';
  end if;
  insert into public.text_translation (text_hash, original, english, is_english, model, ai_run_id)
  select r->>'hash', r->>'original', nullif(trim(coalesce(r->>'english', '')), ''), coalesce((r->>'is_english')::boolean, false), p_model, p_ai_run_id
    from jsonb_array_elements(p_rows) r
   where length(coalesce(r->>'hash', '')) = 64
     and coalesce(r->>'original', '') <> ''
     and (coalesce((r->>'is_english')::boolean, false) or nullif(trim(coalesce(r->>'english', '')), '') is not null)
  on conflict (text_hash) do update
    set english = excluded.english, is_english = excluded.is_english, model = excluded.model, ai_run_id = excluded.ai_run_id, created_at = now();
  get diagnostics v_count = row_count;
  if v_count > 0 then
    -- audit_log.entity_id is required: the batch is identified by its AI run (or a fresh id when saved by hand).
    perform public.write_audit('text_translation', coalesce(p_ai_run_id, gen_random_uuid()), null, null,
      jsonb_build_object('saved', v_count, 'model', p_model, 'ai_run', p_ai_run_id),
      case when public.is_service_role() then 'job' else 'ui' end, null, null);
  end if;
  return v_count;
end;
$$;
revoke execute on function public.save_text_translations(jsonb, text, uuid) from public, anon;
grant execute on function public.save_text_translations(jsonb, text, uuid) to authenticated, service_role;

-- The radar lane's job switch (on; the 'translate' AI switch and the monthly budget still apply).
insert into public.job_switch (job, enabled, note)
values ('text_translate', true, 'S-local-70: English for contact titles, country facts, proofs and suggestions with no English yet')
on conflict (job) do nothing;

-- S-local-20 (register feeds and records) + S-local-21 (bids), owner decision 13,
-- approved 1 Nov 2026. P9c: the Tenders page.
--
-- * A register is a `feed` (kind register) with an adapter, so one switch and
--   the existing schedule, budgets and back-off run it. A person adds one in
--   Settings; it cannot be switched on before its terms are checked (NFR-6).
-- * `register_record` indexes a register's `source_item` with the fields the
--   register itself publishes, parsed by code (no AI). It is not a fact: facts
--   still come only from accepted suggestions (FR-AIC-4). The buyer's account
--   comes from the name a person matched on the same page (mentions before
--   records, FR-SRC-9); collectors never write a mention.
-- * `bid` / `bid_document`: Secura's own bid on a tender. People set every
--   stage; nothing is written to Argus or FlytForce (owner, 1 Nov 2026).

-- ---------------------------------------------------------------------------
-- Permissions
-- ---------------------------------------------------------------------------
insert into public.role_permission (role, permission) values
  ('member', 'bid.write'), ('approver', 'bid.write'), ('admin', 'bid.write'),  -- start a bid, decide, prepare, submit, documents
  ('approver', 'bid.close'), ('admin', 'bid.close')                             -- Won / Lost / Withdrawn
on conflict do nothing;

-- ---------------------------------------------------------------------------
-- Register feeds (S-local-20)
-- ---------------------------------------------------------------------------
alter table public.feed
  add column register_kind text check (register_kind in ('tender', 'waiver')),
  add column adapter text check (adapter in ('ted', 'ocds', 'rss_atom', 'list_page', 'faa_part107')),
  add column authority text,
  add column config jsonb not null default '{}'::jsonb,
  add column terms_checked_by uuid references public.app_user (id),
  add column terms_checked_at timestamptz,
  add column terms_note text;

-- The TED register feeds that already run: the TED search API is EU open data (no key, no login).
update public.feed
   set register_kind = 'tender', adapter = 'ted', authority = 'TED (Tenders Electronic Daily)',
       terms_checked_at = now(), terms_note = 'TED API v3 is open data under the EU reuse licence (checked 31 Oct 2026, P9b).'
 where kind = 'register';

alter table public.feed
  add constraint feed_register_shape check (
    (adapter is null) = (register_kind is null) and (adapter is null or kind = 'register')),
  add constraint feed_register_terms check (adapter is null or not enabled or terms_checked_at is not null);

-- ---------------------------------------------------------------------------
-- register_record (S-local-20)
-- ---------------------------------------------------------------------------
create table public.register_record (
  id uuid primary key default gen_random_uuid(),
  source_item_id uuid not null unique references public.source_item (id),
  feed_id uuid references public.feed (id),
  kind text not null check (kind in ('tender', 'waiver')),
  register text not null check (length(trim(register)) > 0),     -- ted / find_a_tender / … (the adapter's register name)
  reference text,
  notice_type text,                                                -- the register's own code, e.g. cn-standard
  title text,
  party_name text not null check (length(trim(party_name)) > 0),  -- buyer (tender) or operator (waiver)
  country text check (country ~ '^[A-Z]{2}$'),
  lifecycle text check (lifecycle in ('early', 'open', 'closed', 'awarded', 'cancelled')),
  published_on date,
  deadline_at timestamptz,
  awarded_on date,
  contract_end date,
  issued_on date,
  expires_on date,
  amount numeric check (amount is null or amount >= 0),
  currency text check (currency ~ '^[A-Z]{3}$'),
  cpv_codes text[] not null default '{}',
  supplier_names text[] not null default '{}',
  waiver_sections text[] not null default '{}',
  dock_words jsonb not null default '[]'::jsonb,                   -- [{vendor, words}] found by code, each with the words
  parsed_by text not null default 'code' check (parsed_by in ('code', 'ai_suggestion')),
  created_at timestamptz not null default now(),
  check (kind = 'tender' or lifecycle is null),
  check (jsonb_typeof(dock_words) = 'array')
);
create index register_record_kind_idx on public.register_record (kind, lifecycle, deadline_at);
create index register_record_published_idx on public.register_record (published_on desc);

alter table public.register_record enable row level security;
revoke all on public.register_record from anon;
revoke insert, update, delete, truncate on public.register_record from authenticated;
grant select on public.register_record to authenticated;
create policy register_record_read on public.register_record for select to authenticated using ((select public.authorize('evidence.write')));

-- Code-parsed fields for a saved register page. Idempotent on the page: the
-- page is immutable, so its record is written once (a changed notice is a new
-- page that supersedes the old one, with its own record).
create or replace function public.record_register_item(
  p_source_item_id uuid,
  p_feed_id uuid,
  p_kind text,
  p_register text,
  p_fields jsonb,
  p_parsed_by text default 'code'
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  f jsonb := coalesce(p_fields, '{}'::jsonb);
begin
  if not public.is_service_role() then
    perform public.require_permission('evidence.write');
  end if;
  select id into v_id from public.register_record where source_item_id = p_source_item_id;
  if v_id is not null then return v_id; end if;
  insert into public.register_record (
    source_item_id, feed_id, kind, register, reference, notice_type, title, party_name, country, lifecycle,
    published_on, deadline_at, awarded_on, contract_end, issued_on, expires_on, amount, currency,
    cpv_codes, supplier_names, waiver_sections, dock_words, parsed_by)
  values (
    p_source_item_id, p_feed_id, p_kind, p_register, f ->> 'reference', f ->> 'noticeType', f ->> 'title', f ->> 'partyName',
    upper(nullif(f ->> 'country', '')), f ->> 'lifecycle',
    (f ->> 'publishedOn')::date, (f ->> 'deadlineAt')::timestamptz, (f ->> 'awardedOn')::date, (f ->> 'contractEnd')::date,
    (f ->> 'issuedOn')::date, (f ->> 'expiresOn')::date, (f ->> 'amount')::numeric, upper(nullif(f ->> 'currency', '')),
    coalesce(array(select jsonb_array_elements_text(f -> 'cpvCodes')), '{}'),
    coalesce(array(select jsonb_array_elements_text(f -> 'supplierNames')), '{}'),
    coalesce(array(select jsonb_array_elements_text(f -> 'waiverSections')), '{}'),
    coalesce(f -> 'dockWords', '[]'::jsonb), coalesce(p_parsed_by, 'code'))
  returning id into v_id;
  perform public.write_audit('register_record', v_id, null, null,
    jsonb_build_object('kind', p_kind, 'register', p_register, 'reference', f ->> 'reference', 'lifecycle', f ->> 'lifecycle'),
    case when public.is_service_role() then 'job' else 'ui' end, null, p_source_item_id);
  return v_id;
end;
$$;

-- Add or change a register a person set up in Settings (owner decision 13).
create or replace function public.set_register_feed(
  p_feed_id uuid,
  p_name text,
  p_register_kind text,
  p_adapter text,
  p_authority text,
  p_country text,
  p_source_url text,
  p_config jsonb default '{}'::jsonb,
  p_cadence_days integer default 1,
  p_reason text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid := p_feed_id;
  v_old jsonb;
begin
  perform public.require_permission('collector.manage');
  if p_country is null or upper(p_country) !~ '^[A-Z]{2}$' then
    raise exception 'country must be a two-letter code' using errcode = '22023', hint = 'country';
  end if;
  if v_id is null then
    insert into public.feed (kind, lane, name, country, cadence_days, budget_run, budget_month, enabled, source_url,
                             register_kind, adapter, authority, config, created_by)
    values ('register', 'register', p_name, upper(p_country), coalesce(p_cadence_days, 1), 50, 1000, false, p_source_url,
            p_register_kind, p_adapter, p_authority, coalesce(p_config, '{}'::jsonb), (select auth.uid()))
    returning id into v_id;
    perform public.write_audit('feed', v_id, null, null,
      jsonb_build_object('register_kind', p_register_kind, 'adapter', p_adapter, 'authority', p_authority, 'country', upper(p_country), 'url', p_source_url),
      'ui', p_reason, null);
  else
    select jsonb_build_object('name', name, 'register_kind', register_kind, 'adapter', adapter, 'authority', authority, 'country', country,
                              'url', source_url, 'config', config, 'cadence_days', cadence_days)
      into v_old from public.feed where id = v_id and kind = 'register' for update;
    if not found then
      raise exception 'register not found' using errcode = 'P0002';
    end if;
    update public.feed
       set name = p_name, register_kind = p_register_kind, adapter = p_adapter, authority = p_authority, country = upper(p_country),
           source_url = p_source_url, config = coalesce(p_config, '{}'::jsonb), cadence_days = coalesce(p_cadence_days, cadence_days)
     where id = v_id;
    perform public.write_audit('feed', v_id, 'register', v_old,
      jsonb_build_object('name', p_name, 'register_kind', p_register_kind, 'adapter', p_adapter, 'authority', p_authority, 'country', upper(p_country),
                         'url', p_source_url, 'config', p_config, 'cadence_days', p_cadence_days),
      'ui', p_reason, null);
  end if;
  return v_id;
end;
$$;

-- A person confirms the register's terms allow this use (NFR-6); only then can it be switched on.
create or replace function public.confirm_register_terms(p_feed_id uuid, p_note text)
returns void
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.require_permission('collector.manage');
  if p_note is null or length(trim(p_note)) < 10 then
    raise exception 'say what you checked (at least 10 characters)' using errcode = '22023', hint = 'terms_note';
  end if;
  update public.feed set terms_checked_by = (select auth.uid()), terms_checked_at = now(), terms_note = trim(p_note)
   where id = p_feed_id and adapter is not null;
  if not found then
    raise exception 'register not found' using errcode = 'P0002';
  end if;
  perform public.write_audit('feed', p_feed_id, 'terms_checked', null, to_jsonb(trim(p_note)), 'ui', null, null);
end;
$$;

-- ---------------------------------------------------------------------------
-- Bids (S-local-21)
-- ---------------------------------------------------------------------------
create table public.bid (
  id uuid primary key default gen_random_uuid(),
  register_record_id uuid not null references public.register_record (id),
  program text not null default 'dfr' check (program in ('dfr')),
  stage text not null default 'undecided' check (stage in ('undecided', 'no_bid', 'bid', 'preparing', 'submitted', 'won', 'lost', 'withdrawn')),
  bidder text check (bidder in ('secura', 'partner')),
  partner_name text,
  owner_id uuid references public.app_user (id),
  qa_deadline timestamptz,
  submission_deadline timestamptz,
  submitted_at timestamptz,
  result_at timestamptz,
  bid_amount numeric check (bid_amount is null or bid_amount >= 0),
  bid_currency text check (bid_currency ~ '^[A-Z]{3}$'),
  reason text check (reason in ('not_a_fit', 'no_dji_option', 'too_short', 'price', 'partner_declined', 'other')),
  note text,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  unique (register_record_id, program),
  check (stage not in ('no_bid', 'lost', 'withdrawn') or reason is not null),
  check (reason is distinct from 'other' or length(trim(coalesce(note, ''))) >= 3),
  check (bidder is distinct from 'partner' or length(trim(coalesce(partner_name, ''))) > 0)
);
create trigger bid_set_updated_at before update on public.bid for each row execute function public.set_updated_at();

create table public.bid_document (
  id uuid primary key default gen_random_uuid(),
  bid_id uuid not null references public.bid (id),
  file_path text not null unique,
  file_name text not null check (length(trim(file_name)) > 0),
  file_type text not null,
  size_bytes bigint not null check (size_bytes > 0),
  uploaded_by uuid default auth.uid(),
  uploaded_at timestamptz not null default now()
);
create index bid_document_bid_idx on public.bid_document (bid_id);

alter table public.bid enable row level security;
alter table public.bid_document enable row level security;
revoke all on public.bid, public.bid_document from anon;
revoke insert, update, delete, truncate on public.bid, public.bid_document from authenticated;
grant select on public.bid, public.bid_document to authenticated;
create policy bid_read on public.bid for select to authenticated using ((select public.authorize('bid.write')));
create policy bid_document_read on public.bid_document for select to authenticated using ((select public.authorize('bid.write')));

-- Bid documents: our own work, never evidence. Private bucket, members read and add, nobody overwrites.
insert into storage.buckets (id, name, public) values ('bid_documents', 'bid_documents', false) on conflict (id) do nothing;
create policy bid_documents_read on storage.objects
  for select to authenticated
  using (bucket_id = 'bid_documents' and (select public.authorize('bid.write')));
create policy bid_documents_insert on storage.objects
  for insert to authenticated
  with check (bucket_id = 'bid_documents' and (select public.authorize('bid.write')));

-- Allowed moves; mirrors src/modules/bids/rules/stage.ts (parity test).
create or replace function public.bid_can_move(p_from text, p_to text)
returns boolean
language sql
immutable
set search_path = ''
as $$
  select (p_from, p_to) in (
    ('undecided', 'no_bid'), ('undecided', 'bid'),
    ('bid', 'preparing'), ('bid', 'submitted'), ('bid', 'withdrawn'),
    ('preparing', 'submitted'), ('preparing', 'withdrawn'),
    ('submitted', 'won'), ('submitted', 'lost'), ('submitted', 'withdrawn'))
$$;

create or replace function public.create_bid(p_register_record_id uuid, p_note text default null)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
  v_kind text;
  v_deadline timestamptz;
begin
  perform public.require_permission('bid.write');
  select kind, deadline_at into v_kind, v_deadline from public.register_record where id = p_register_record_id;
  if not found then
    raise exception 'tender not found' using errcode = 'P0002';
  end if;
  if v_kind <> 'tender' then
    raise exception 'only a tender can have a bid' using errcode = '22023', hint = 'not_tender';
  end if;
  select id into v_id from public.bid where register_record_id = p_register_record_id and program = 'dfr';
  if v_id is not null then return v_id; end if;
  insert into public.bid (register_record_id, submission_deadline, owner_id, note, created_by)
  values (p_register_record_id, v_deadline, (select auth.uid()), nullif(trim(p_note), ''), (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('bid', v_id, null, null, jsonb_build_object('register_record_id', p_register_record_id, 'stage', 'undecided'), 'ui', p_note, null);
  return v_id;
end;
$$;

create or replace function public.advance_bid(p_bid_id uuid, p_stage text, p_reason text default null, p_note text default null)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old text;
begin
  perform public.require_permission('bid.write');
  if p_stage in ('won', 'lost', 'withdrawn') then
    perform public.require_permission('bid.close');
  end if;
  select stage into v_old from public.bid where id = p_bid_id for update;
  if not found then
    raise exception 'bid not found' using errcode = 'P0002';
  end if;
  if not public.bid_can_move(v_old, p_stage) then
    raise exception 'a bid cannot move from % to %', v_old, p_stage using errcode = '22023', hint = 'stage_move';
  end if;
  if p_stage in ('no_bid', 'lost', 'withdrawn') and p_reason is null then
    raise exception 'a reason is needed' using errcode = '22023', hint = 'reason';
  end if;
  update public.bid
     set stage = p_stage,
         reason = case when p_stage in ('no_bid', 'lost', 'withdrawn') then p_reason else reason end,
         note = coalesce(nullif(trim(p_note), ''), note),
         submitted_at = case when p_stage = 'submitted' then now() else submitted_at end,
         result_at = case when p_stage in ('won', 'lost', 'withdrawn') then now() else result_at end
   where id = p_bid_id;
  perform public.write_audit('bid', p_bid_id, 'stage', to_jsonb(v_old), to_jsonb(p_stage), 'ui', coalesce(p_reason, p_note), null);
end;
$$;

create or replace function public.set_bid_details(
  p_bid_id uuid,
  p_owner_id uuid,
  p_bidder text,
  p_partner_name text,
  p_qa_deadline timestamptz,
  p_submission_deadline timestamptz,
  p_bid_amount numeric,
  p_bid_currency text,
  p_note text
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
begin
  perform public.require_permission('bid.write');
  select jsonb_build_object('owner_id', owner_id, 'bidder', bidder, 'partner_name', partner_name, 'qa_deadline', qa_deadline,
                            'submission_deadline', submission_deadline, 'bid_amount', bid_amount, 'bid_currency', bid_currency, 'note', note)
    into v_old from public.bid where id = p_bid_id for update;
  if not found then
    raise exception 'bid not found' using errcode = 'P0002';
  end if;
  update public.bid
     set owner_id = p_owner_id, bidder = p_bidder, partner_name = nullif(trim(p_partner_name), ''), qa_deadline = p_qa_deadline,
         submission_deadline = p_submission_deadline, bid_amount = p_bid_amount, bid_currency = upper(nullif(p_bid_currency, '')),
         note = nullif(trim(p_note), '')
   where id = p_bid_id;
  v_new := jsonb_build_object('owner_id', p_owner_id, 'bidder', p_bidder, 'partner_name', p_partner_name, 'qa_deadline', p_qa_deadline,
                              'submission_deadline', p_submission_deadline, 'bid_amount', p_bid_amount, 'bid_currency', p_bid_currency, 'note', p_note);
  if v_old is distinct from v_new then
    perform public.write_audit('bid', p_bid_id, 'details', v_old, v_new, 'ui', null, null);
  end if;
end;
$$;

create or replace function public.attach_bid_document(p_bid_id uuid, p_file_path text, p_file_name text, p_file_type text, p_size_bytes bigint)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_id uuid;
begin
  perform public.require_permission('bid.write');
  if not exists (select 1 from public.bid where id = p_bid_id) then
    raise exception 'bid not found' using errcode = 'P0002';
  end if;
  insert into public.bid_document (bid_id, file_path, file_name, file_type, size_bytes, uploaded_by)
  values (p_bid_id, p_file_path, p_file_name, p_file_type, p_size_bytes, (select auth.uid()))
  returning id into v_id;
  perform public.write_audit('bid_document', v_id, null, null, jsonb_build_object('bid_id', p_bid_id, 'file_name', p_file_name), 'ui', null, null);
  return v_id;
end;
$$;

-- ---------------------------------------------------------------------------
-- Views
-- ---------------------------------------------------------------------------
-- Every register tender (newest version of each notice), its buyer's account
-- when a person has matched the buyer's name on that page, and its bid.
create or replace view public.v_tender_list
with (security_invoker = true) as
select r.id,
       r.source_item_id,
       r.feed_id,
       r.register,
       r.reference,
       r.notice_type,
       coalesce(r.title, si.title) as title,
       r.party_name as buyer_name,
       r.country,
       r.lifecycle,
       r.published_on,
       r.deadline_at,
       r.awarded_on,
       r.contract_end,
       r.amount,
       r.currency,
       r.cpv_codes,
       r.supplier_names,
       r.dock_words,
       r.parsed_by,
       r.created_at as first_seen_at,
       si.url,
       si.language,
       mm.mention_id,
       mm.resolution as name_status,
       prof.account_id,
       prof.canonical_name as account_name,
       prof.tier,
       prof.crm_systems,
       b.id as bid_id,
       b.stage as bid_stage,
       b.submission_deadline as bid_deadline,
       b.owner_id as bid_owner_id
from public.register_record r
join public.source_item si on si.id = r.source_item_id
left join lateral (
  -- The buyer's name on this page: the same spelling (accents and case aside) or a close one.
  select m.id as mention_id, m.resolution, coalesce(a.merged_into_id, a.id) as account_id
  from public.mention m
  left join public.account a on a.id = m.resolved_account_id
  where m.source_item_id = r.source_item_id
    and m.entity_kind = 'account'
    and (public.f_unaccent(lower(m.raw_text)) = public.f_unaccent(lower(r.party_name))
         or extensions.similarity(public.f_unaccent(lower(m.raw_text)), public.f_unaccent(lower(r.party_name))) >= 0.6)
  order by (m.resolved_account_id is not null) desc, m.created_at
  limit 1
) mm on true
left join public.v_dfr_account_profile prof on prof.account_id = mm.account_id
left join public.bid b on b.register_record_id = r.id and b.program = 'dfr'
where r.kind = 'tender'
  and not exists (select 1 from public.source_item n where n.supersedes_item_id = r.source_item_id);

-- The bid board: every bid with its tender.
create or replace view public.v_bid_board
with (security_invoker = true) as
select b.*, t.title, t.buyer_name, t.country, t.register, t.reference, t.lifecycle, t.deadline_at as notice_deadline,
       t.amount as notice_amount, t.currency as notice_currency, t.account_id, t.account_name, t.supplier_names, t.url, t.source_item_id,
       (select count(*) from public.bid_document d where d.bid_id = b.id) as document_count
from public.bid b
join public.v_tender_list t on t.id = b.register_record_id;

revoke all on public.v_tender_list, public.v_bid_board from anon;
grant select on public.v_tender_list, public.v_bid_board to authenticated;

-- ---------------------------------------------------------------------------
-- nav_counts: + tenders = open tenders closing within 14 days that still need
-- a bid decision, plus bids in work whose deadline is within 14 days.
-- ---------------------------------------------------------------------------
create or replace function public.nav_counts()
returns jsonb
language sql
stable
security invoker
set search_path = ''
as $$
  select jsonb_build_object(
    'resolve', (select count(*) from public.v_resolve_queue),
    'signals', (select count(*) from public.v_signal_queue),
    'unread', (select count(*) from public.v_unread_pages),
    'came_back', (select count(*) from public.v_came_back),
    'review', (select coalesce(sum(open_answers), 0) from public.v_review_queue),
    'inbox', (select count(*) from public.v_review_queue)
             + (select count(*) from public.v_pending_names)
             + (select count(*) from public.page_triage t where not t.readable and t.status = 'to_read'),
    'tenders', (select count(*) from public.v_tender_list t
                 where t.lifecycle = 'open'
                   and t.deadline_at between now() and now() + interval '14 days'
                   and coalesce(t.bid_stage, 'undecided') in ('undecided', 'bid', 'preparing'))
  );
$$;

-- ---------------------------------------------------------------------------
-- Grants
-- ---------------------------------------------------------------------------
do $$
declare
  f text;
begin
  foreach f in array array[
    'public.record_register_item(uuid, uuid, text, text, jsonb, text)',
    'public.set_register_feed(uuid, text, text, text, text, text, text, jsonb, integer, text)',
    'public.confirm_register_terms(uuid, text)',
    'public.create_bid(uuid, text)',
    'public.advance_bid(uuid, text, text, text)',
    'public.set_bid_details(uuid, uuid, text, text, timestamptz, timestamptz, numeric, text, text)',
    'public.attach_bid_document(uuid, text, text, text, bigint)'
  ] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated, service_role', f);
  end loop;
end;
$$;

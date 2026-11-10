-- P3 data spine 4/6: claims, quoted evidence and computed confidence.
-- PRD refs: FR-SIG-1..5, 9.1, 9.2 (v0.3: equal-or-higher-tier contradiction,
-- disputed = S-14 approved 29 Oct 2026), 9.4 (claim key), 10.5, G.2, G.4.
-- recompute_confidence() mirrors src/modules/claims/rules/confidence.ts;
-- a parity test keeps them in step.

create table public.claim (
  id uuid primary key default gen_random_uuid(),
  claim_type text not null check (claim_type in (
    'stage', 'tender', 'grant', 'initiative', 'dock_deployment', 'person_role',
    'appearance', 'membership',
    'kundali.statement', 'kundali.past_work', 'kundali.team', 'kundali.network_path')),
  program text not null default 'dfr' check (program in ('dfr')),
  subject_account_id uuid references public.account (id),
  subject_person_id uuid references public.person (id),
  value jsonb not null default '{}'::jsonb,
  stage text check (stage in ('ended', 'expanded', 'deployed', 'procurement', 'pilot', 'intent')),
  event_date date,
  date_precision text check (date_precision in ('day', 'month', 'year')),
  claim_key text,
  confidence text not null default 'unverified'
    check (confidence in ('confirmed', 'likely', 'unverified', 'contradicted')),
  disputed boolean not null default false, -- S-14
  confidence_override text check (confidence_override in ('confirmed', 'likely', 'unverified', 'contradicted')),
  confidence_rule_version uuid references public.rule_version (id),
  -- [PROPOSED] new = no confidence decision yet (signal queue); reviewed; archived.
  status text not null default 'new' check (status in ('new', 'reviewed', 'archived')),
  owner_user_id uuid references public.app_user (id),
  next_action text,
  due_date date,
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  updated_at timestamptz not null default now(),
  check (subject_account_id is not null or subject_person_id is not null),
  check ((claim_type = 'stage') = (stage is not null)),
  check (event_date is null or date_precision is not null)
);
create index claim_key_idx on public.claim (claim_key);
create index claim_subject_type_idx on public.claim (subject_account_id, claim_type);
create index claim_person_idx on public.claim (subject_person_id);
create index claim_status_idx on public.claim (status, created_at);

-- Rule 9.4: key = account + program + claim type + event month (year when
-- only the year is known). Mirrors claimKey() in claims/rules/claim-key.ts.
create or replace function public.claim_set_key()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.claim_key := case
    when new.subject_account_id is null or new.event_date is null then null
    else concat_ws('|', new.subject_account_id::text, new.program, new.claim_type,
      case when new.date_precision = 'year' then to_char(new.event_date, 'YYYY')
           else to_char(new.event_date, 'YYYY-MM') end)
  end;
  new.updated_at := now();
  return new;
end;
$$;
create trigger claim_set_key before insert or update on public.claim
  for each row execute function public.claim_set_key();

-- ---------------------------------------------------------------------------
-- claim_evidence: the quote on a claim × page pair. Insert and delete only.
-- ---------------------------------------------------------------------------
create table public.claim_evidence (
  id uuid primary key default gen_random_uuid(),
  claim_id uuid not null references public.claim (id),
  source_item_id uuid not null references public.source_item (id),
  quote text not null check (length(trim(quote)) > 0),
  quote_prefix text,
  quote_suffix text,
  quote_hash text not null,
  quote_translation text,
  stance text not null check (stance in ('supports', 'contradicts')),
  captured_by uuid default auth.uid(),
  captured_via text not null default 'manual' check (captured_via in ('manual', 'ai_extract')),
  created_at timestamptz not null default now(),
  created_by uuid default auth.uid(),
  unique (claim_id, source_item_id, quote_hash)
);
create index claim_evidence_item_idx on public.claim_evidence (source_item_id);

create or replace function public.claim_evidence_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    raise exception 'claim_evidence is insert/delete only' using errcode = 'P0001';
  end if;
  new.quote_hash := encode(sha256(convert_to(new.quote, 'UTF8')), 'hex');
  return new;
end;
$$;
create trigger claim_evidence_guard before insert or update on public.claim_evidence
  for each row execute function public.claim_evidence_guard();

-- ---------------------------------------------------------------------------
-- recompute_confidence (9.1 + 9.2 v0.3). The only writer of
-- claim.confidence, claim.disputed and claim.confidence_rule_version.
-- ---------------------------------------------------------------------------
create or replace function public.recompute_confidence(p_claim_id uuid)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_program text;
  v_rule_id uuid;
  v_strong_needed integer;
  v_sup_primary integer;
  v_sup_strong integer;
  v_best_sup integer;
  v_best_con integer;
  v_label text;
  v_disputed boolean;
  v_old_label text;
begin
  select c.program, c.confidence into v_program, v_old_label from public.claim c where c.id = p_claim_id;
  if v_program is null then
    return;
  end if;

  select rv.id, coalesce((rv.params ->> 'strongOriginsToConfirm')::integer, 2)
    into v_rule_id, v_strong_needed
  from public.rule_version rv
  where rv.rule = 'confidence' and rv.program = v_program and rv.valid_to is null;
  v_strong_needed := coalesce(v_strong_needed, 2);

  -- One row per (stance, origin) at the best tier among that origin's items.
  with per_origin as (
    select e.stance,
           coalesce(si.origin_item_id, si.id) as origin,
           max(case si.tier when 'primary' then 3 when 'strong' then 2 else 1 end) as rank
    from public.claim_evidence e
    join public.source_item si on si.id = e.source_item_id
    where e.claim_id = p_claim_id and length(trim(e.quote)) > 0
    group by e.stance, coalesce(si.origin_item_id, si.id)
  )
  select
    count(*) filter (where stance = 'supports' and rank = 3),
    count(*) filter (where stance = 'supports' and rank = 2),
    max(rank) filter (where stance = 'supports'),
    max(rank) filter (where stance = 'contradicts')
  into v_sup_primary, v_sup_strong, v_best_sup, v_best_con
  from per_origin;

  if v_best_con is not null and (v_best_sup is null or v_best_con >= v_best_sup) then
    v_label := 'contradicted';
  elsif v_sup_primary > 0 then
    v_label := 'confirmed';
  elsif v_sup_strong >= v_strong_needed then
    v_label := 'confirmed';
  elsif v_sup_strong >= 1 then
    v_label := 'likely';
  else
    v_label := 'unverified';
  end if;
  v_disputed := v_best_con is not null and v_label <> 'contradicted';

  update public.claim c
     set confidence = v_label,
         disputed = v_disputed,
         confidence_rule_version = v_rule_id
   where c.id = p_claim_id
     and (c.confidence, c.disputed, c.confidence_rule_version)
         is distinct from (v_label, v_disputed, v_rule_id);

  if v_old_label is distinct from v_label then
    perform public.write_audit('claim', p_claim_id, 'confidence',
      to_jsonb(v_old_label), to_jsonb(v_label), 'ui', 'recomputed from evidence (rule 9.1/9.2)');
  end if;
end;
$$;
revoke execute on function public.recompute_confidence(uuid) from public, anon, authenticated;

create or replace function public.claim_evidence_recompute()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  perform public.recompute_confidence(coalesce(new.claim_id, old.claim_id));
  return null;
end;
$$;
create trigger claim_evidence_recompute after insert or delete on public.claim_evidence
  for each row execute function public.claim_evidence_recompute();

-- Marking a page as a copy changes origins, so claims citing it recompute.
create or replace function public.source_item_origin_recompute()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_claim uuid;
begin
  for v_claim in
    select distinct e.claim_id from public.claim_evidence e where e.source_item_id = new.id
  loop
    perform public.recompute_confidence(v_claim);
  end loop;
  return null;
end;
$$;
create trigger source_item_origin_recompute
  after update of origin_item_id on public.source_item
  for each row when (old.origin_item_id is distinct from new.origin_item_id)
  execute function public.source_item_origin_recompute();

-- Late foreign keys to claim.
alter table public.account_relationship
  add constraint account_relationship_evidence_claim_fk
  foreign key (evidence_claim_id) references public.claim (id);
alter table public.employment
  add constraint employment_verified_by_claim_fk
  foreign key (verified_by_claim_id) references public.claim (id);
alter table public.audit_log
  add constraint audit_log_source_item_fk
  foreign key (source_item_id) references public.source_item (id);

-- Country-scoped name blocks (owner, 1 Nov 2026: "can't there be other Politiet?").
-- The same spelling is a different agency in another country (Politiet = Norway's and
-- Denmark's police). A name-spelling block now carries the country of the name it was
-- made from, and an account's block matches its names and aliases only in that
-- account's country. A block with no country still matches everywhere; a mention with
-- no country is still caught (a person's block wins when in doubt).

alter table public.block_list add column country_code text check (country_code ~ '^[A-Z]{2}$');
comment on column public.block_list.country_code is 'Names and aliases match this block only in this country (null = everywhere). Accounts: the account''s country.';
update public.block_list b set country_code = a.country_code
  from public.account a where b.target_kind = 'account' and a.id = b.account_id and a.country_code ~ '^[A-Z]{2}$';

drop index if exists public.block_list_active_uq;
create unique index block_list_active_uq
  on public.block_list (target_kind, coalesce(person_id, account_id), coalesce(entity_kind, ''), key_norm, coalesce(country_code, ''))
  where undone_at is null;

drop function if exists public.find_mention_block(text, text, uuid);
create or replace function public.find_mention_block(p_entity_kind text, p_raw_text text, p_target uuid, p_country text default null)
returns table (block_id uuid, strength text)
language sql
stable
security definer
set search_path = ''
as $$
  select b.id, b.strength
  from public.block_list b
  where b.undone_at is null
    and (
      (b.target_kind = 'name_spelling' and b.entity_kind = p_entity_kind and b.key_norm = public.f_block_norm(p_raw_text)
       and (b.country_code is null or p_country is null or b.country_code = upper(p_country)))
      or (p_entity_kind = 'person' and b.target_kind = 'person'
          and (b.person_id = p_target or b.key_norm = public.f_block_norm(p_raw_text)))
      or (p_entity_kind = 'account' and b.target_kind = 'account'
          and (b.account_id = p_target
               or ((b.country_code is null or p_country is null or b.country_code = upper(p_country))
                   and (b.key_norm = public.f_block_norm(p_raw_text)
                        or exists (select 1 from public.account_alias al
                                   where al.account_id = b.account_id and public.f_block_norm(al.alias) = public.f_block_norm(p_raw_text))))))
    )
  order by (b.strength = 'never') desc, b.blocked_at
  limit 1;
$$;
revoke execute on function public.find_mention_block(text, text, uuid, text) from public, anon;
grant execute on function public.find_mention_block(text, text, uuid, text) to authenticated, service_role;

drop function if exists public.block_thing(text, text, text, text, uuid, uuid, text, text);
create or replace function public.block_thing(
  p_target_kind text,
  p_strength text,
  p_reason text,
  p_note text default null,
  p_person_id uuid default null,
  p_account_id uuid default null,
  p_entity_kind text default null,
  p_text text default null,
  p_country text default null
)
returns uuid
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_key text;
  v_label text;
  v_id uuid;
  v_old text;
  v_country text := nullif(upper(btrim(coalesce(p_country, ''))), '');
begin
  perform public.require_permission('evidence.write');
  if p_strength not in ('block', 'never') then
    raise exception 'unknown block strength %', p_strength using errcode = '22023';
  end if;
  if p_target_kind = 'person' then
    v_country := null;
    select public.f_block_norm(full_name), full_name into v_key, v_label from public.person where id = p_person_id;
  elsif p_target_kind = 'account' then
    -- An account's block matches its names and aliases only in its own country.
    select public.f_block_norm(canonical_name), canonical_name, country_code into v_key, v_label, v_country from public.account where id = p_account_id;
  elsif p_target_kind = 'name_spelling' then
    if p_entity_kind not in ('account', 'person', 'event') then
      raise exception 'say what kind of name this is' using errcode = '22023';
    end if;
    v_key := public.f_block_norm(p_text);
    v_label := btrim(p_text);
  elsif p_target_kind = 'website' then
    v_country := null;
    v_key := public.f_block_domain(p_text);
    v_label := v_key;
  else
    raise exception 'unknown block target %', p_target_kind using errcode = '22023';
  end if;
  if v_key is null then
    raise exception 'nothing to block' using errcode = 'P0002';
  end if;

  select id, strength into v_id, v_old from public.block_list
   where undone_at is null and target_kind = p_target_kind
     and coalesce(person_id, account_id) is not distinct from coalesce(p_person_id, p_account_id)
     and coalesce(entity_kind, '') = case when p_target_kind = 'name_spelling' then p_entity_kind else '' end
     and key_norm = v_key
     and coalesce(country_code, '') = coalesce(v_country, '')
   for update;
  if v_id is not null then
    update public.block_list set strength = p_strength, reason = p_reason, note = coalesce(nullif(trim(p_note), ''), note)
     where id = v_id;
    perform public.write_audit('block_list', v_id, 'strength', to_jsonb(v_old), to_jsonb(p_strength), 'ui', p_note, null);
    return v_id;
  end if;

  insert into public.block_list (target_kind, strength, person_id, account_id, entity_kind, key_norm, label, reason, note, blocked_by, country_code)
  values (p_target_kind, p_strength,
    case when p_target_kind = 'person' then p_person_id end,
    case when p_target_kind = 'account' then p_account_id end,
    case when p_target_kind = 'name_spelling' then p_entity_kind end,
    v_key, v_label, p_reason, nullif(trim(p_note), ''), (select auth.uid()), v_country)
  returning id into v_id;
  perform public.write_audit('block_list', v_id, 'strength', null, to_jsonb(p_strength), 'ui', p_note, null);
  return v_id;
end;
$$;
revoke execute on function public.block_thing(text, text, text, text, uuid, uuid, text, text, text) from public, anon;
grant execute on function public.block_thing(text, text, text, text, uuid, uuid, text, text, text) to authenticated, service_role;

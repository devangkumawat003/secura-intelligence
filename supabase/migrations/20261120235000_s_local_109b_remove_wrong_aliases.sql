-- S-local-109b (20 Nov 2026): a data correction. The SSP load (scripts/research/load-ssp-accounts.mts) matched brand
-- spellings regardless of capitals and took two ordinary words from a page as a company's brand. Those two aliases
-- would link every later "security" (US) or "effective" (GB) mention to that account, so they are removed, each with an
-- audit row (old value kept there). The loader now accepts only a spelling that starts with a capital letter.
do $$
declare r record;
begin
  for r in
    select al.id, al.account_id, al.alias
      from public.account_alias al
      join public.account a on a.id = al.account_id
     where a.segment = 'ssp'
       and ((a.canonical_name = 'Security Services Holdings, LLC' and al.alias = 'security')
         or (a.canonical_name = 'Effective Security Holdings Limited' and al.alias = 'effective'))
  loop
    delete from public.account_alias where id = r.id;
    perform public.write_audit('account_alias', r.account_id, 'alias', to_jsonb(r.alias), null, 'job',
      'S-local-109b: an ordinary word taken as the brand by the SSP load, removed', null);
    raise notice 'S-local-109b: removed alias "%" from %', r.alias, r.account_id;
  end loop;
end $$;

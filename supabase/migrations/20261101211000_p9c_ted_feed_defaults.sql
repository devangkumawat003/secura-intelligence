-- S-local-20 follow-up: TED register feeds made by "Create watches" (create_feed
-- with source_url 'ted') get the TED adapter, so every register shows in
-- Settings › Registers with one switch. TED's API is EU open data.
create or replace function public.feed_register_defaults()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.kind = 'register' and new.adapter is null and coalesce(new.source_url, 'ted') = 'ted' then
    new.adapter := 'ted';
    new.register_kind := 'tender';
    new.authority := coalesce(new.authority, 'TED (Tenders Electronic Daily)');
    new.terms_checked_at := coalesce(new.terms_checked_at, now());
    new.terms_note := coalesce(new.terms_note, 'TED API v3 is open data under the EU reuse licence (checked 31 Oct 2026, P9b).');
  end if;
  return new;
end;
$$;

create trigger feed_register_defaults before insert on public.feed
  for each row execute function public.feed_register_defaults();

update public.feed
   set register_kind = 'tender', adapter = 'ted', authority = 'TED (Tenders Electronic Daily)',
       terms_checked_at = coalesce(terms_checked_at, now()),
       terms_note = coalesce(terms_note, 'TED API v3 is open data under the EU reuse licence (checked 31 Oct 2026, P9b).')
 where kind = 'register' and adapter is null and coalesce(source_url, 'ted') = 'ted';

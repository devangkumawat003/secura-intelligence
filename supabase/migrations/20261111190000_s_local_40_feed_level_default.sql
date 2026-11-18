-- S-local-40 follow-up (V7-11 gate, 11 Nov 2026): feed.level is NOT NULL but had no default, so
-- RPCs that insert feeds without it (set_register_feed, P9c) failed. Derive it on insert the same
-- way the S-local-40 backfill and create_feed do: account → account, country → country, else europe.
create or replace function public.feed_default_level()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if new.level is null then
    new.level := case when new.account_id is not null then 'account' when new.country is not null then 'country' else 'europe' end;
  end if;
  return new;
end;
$$;

drop trigger if exists feed_default_level on public.feed;
create trigger feed_default_level
  before insert on public.feed
  for each row execute function public.feed_default_level();

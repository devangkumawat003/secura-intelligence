-- Performance only (owner decision 25 follow-up, 18 Nov 2026): with a news and a web watch per account the radar
-- saves far more hits, and v_account_coverage (Research page) scanned every feed_hit and mention once per account
-- until the statement timeout. Two indexes on the columns it looks up; no data or behaviour changes.
create index if not exists feed_hit_account_hint_idx on public.feed_hit (account_hint_id, found_at desc) where account_hint_id is not null;
create index if not exists mention_resolved_account_idx on public.mention (resolved_account_id) where resolved_account_id is not null;

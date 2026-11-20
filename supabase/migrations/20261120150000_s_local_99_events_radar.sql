-- S-local-99 (owner, 19 Nov 2026: "build radars for events … each week it does the research automatically for each
-- priority event (high and medium) … finds the data that is missing, or check if a new edition is about to come";
-- next editions: "create them as expected but should be fetched from the event's official website").
-- The weekly events radar (job events_radar, radar worker lane "events", cadence rule_version 'radar'
-- jobCadenceHours.eventsRadar, default 168 h in code). Its switch, on; a person can switch it off in Settings.
-- Owner exception to "AI never creates an edition": not AI but code, from the official website's own words, through
-- add_mention → create_edition (Expected) as the Auto-accept job user, audited; dates only when that sentence states them.
insert into public.job_switch (job, enabled, note) values
  ('events_radar', true, 'Events radar (weekly): High and Medium events: missing data searched and saved; next editions created as Expected from the event''s official website')
on conflict do nothing;

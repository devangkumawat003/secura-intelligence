-- S-local-91 follow-up (owner, 19 Nov 2026: "the priority should also include scale of an event"; chose "10,000+ High,
-- 1,000+ Medium" and "count pending figures"): event_priority v3. Attendees from the size figure shown on screen
-- (S-local-90 v_edition_size: this edition's, else the series' latest earlier one) raise priority:
-- >= 10,000 → High, >= 1,000 → at least Medium. Partners and accounts are named first. Pending review figures count.
update public.rule_version set valid_to = now()
 where rule = 'event_priority' and program = 'dfr' and valid_to is null;

insert into public.rule_version (rule, program, version, params, reason)
select 'event_priority', 'dfr', v.version + 1,
       v.params || jsonb_build_object('highAttendees', 10000, 'mediumAttendees', 1000, 'countPendingFigures', true),
       'Owner, 19 Nov 2026: priority includes the event''s scale (10,000+ attendees High, 1,000+ Medium; pending figures count).'
  from public.rule_version v
 where v.rule = 'event_priority' and v.program = 'dfr'
 order by v.version desc
 limit 1;

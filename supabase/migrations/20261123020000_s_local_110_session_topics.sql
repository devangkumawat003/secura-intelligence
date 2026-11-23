-- S-local-110 (owner, 23 Nov 2026: "check their agenda and get drone and other things we find"; topics chosen by the
-- owner: remote monitoring / RSOC, AI video analytics, perimeter / critical infrastructure). event_session.topics gains
-- three non-drone topics; the seven drone topics (S-local-105) and "at least one topic" stay. add_event_session passes
-- p_topics through this CHECK and needs no change.
do $$
declare r record;
begin
  for r in select conname from pg_constraint
            where conrelid = 'public.event_session'::regclass and contype = 'c' and pg_get_constraintdef(oid) like '%topics%'
  loop
    execute format('alter table public.event_session drop constraint %I', r.conname);
  end loop;
end $$;

alter table public.event_session add constraint event_session_topics_check check (
  cardinality(topics) >= 1
  and topics <@ array[
    'drones', 'dfr', 'docked_drones', 'drone_autonomy', 'public_safety_drones', 'security_drones', 'counter_drone',
    'remote_monitoring', 'ai_video_analytics', 'perimeter_critical_infrastructure'
  ]::text[]
);
comment on column public.event_session.topics is
  'S-local-105 drone topics + S-local-110 (remote_monitoring, ai_video_analytics, perimeter_critical_infrastructure). At least one.';

-- S-local-45: notifications name the Dock stage and the Drone stage (account_change fields dock_stage / stage).
CREATE OR REPLACE FUNCTION public.write_notifications(p_since timestamp with time zone)
 RETURNS integer
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare
  v_total integer := 0;
  v_n integer;
  v_backlog integer;
begin
  if not public.is_service_role() then
    perform public.require_permission('collector.manage');
  end if;

  -- Watched accounts: every change of a derived value since the last run.
  insert into public.notification (user_id, kind, ref, title, dedupe_key)
  select w.user_id, 'account_change', '/accounts/' || c.account_id::text,
         left(case c.field
                when 'dock_stage' then 'Dock stage moved: '
                when 'stage' then 'Drone stage moved: '
                when 'tier' then 'SCUBA tier changed: '
                when 'dock_evidence' then 'DJI dock evidence changed: '
                else 'Priority changed: '
              end || a.canonical_name, 300),
         'change:' || c.id::text
    from public.account_change c
    join public.account_watch w on w.account_id = c.account_id
    join public.account a on a.id = c.account_id
    join public.app_user u on u.id = w.user_id and u.active
   where c.at > coalesce(p_since, '-infinity'::timestamptz)
  on conflict (user_id, dedupe_key) do nothing;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  -- New Verified DJI docks and opened dock tenders (Priority signals, rule 9.15): everyone.
  insert into public.notification (user_id, kind, ref, title, dedupe_key)
  select u.id,
         case s.priority_rule when 'new_verified_dji_dock' then 'new_dock' else 'tender_opened' end,
         '/signals?signal=' || s.signal_key,
         left(case s.priority_rule when 'new_verified_dji_dock' then 'New dock: ' else 'Tender opened: ' end
              || coalesce(s.account_name, s.party_name, ''), 300),
         s.signal_key
    from public.v_signal s
    cross join public.app_user u
   where u.active and s.priority and s.priority_rule in ('new_verified_dji_dock', 'dock_tender_open')
  on conflict (user_id, dedupe_key) do nothing;
  get diagnostics v_n = row_count;
  v_total := v_total + v_n;

  -- One review-backlog line a day.
  select count(*) into v_backlog from public.research_answer where status = 'proposed';
  if v_backlog > 0 then
    insert into public.notification (user_id, kind, ref, title, dedupe_key)
    select u.id, 'review_backlog', '/review',
           to_char(v_backlog, 'FM999,999,999') || ' AI suggestions to review',
           'review_backlog:' || current_date::text
      from public.app_user u
     where u.active
    on conflict (user_id, dedupe_key) do nothing;
    get diagnostics v_n = row_count;
    v_total := v_total + v_n;
  end if;
  return v_total;
end;
$function$;

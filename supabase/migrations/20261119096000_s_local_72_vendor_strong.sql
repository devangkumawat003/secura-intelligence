-- S-local-72 part 7 (owner decision 19 Nov 2026): rule_version 'source_tiers' v3 = v2 with vendorTier 'strong'.
-- A vendor or reseller page counts like news (rules.md 9.1: "a DJI partner case study naming the agency" = Strong):
-- alone it is Likely, with one more independent origin Verified. The vendor host list stays: it keeps such pages from
-- ever being Primary (and a page saved as Weak on a vendor host is Strong).
update public.rule_version set valid_to = now()
 where rule = 'source_tiers' and program = 'dfr' and version = 2 and valid_to is null;
insert into public.rule_version (rule, program, version, params, reason)
select 'source_tiers', 'dfr', 3, rv.params || jsonb_build_object('vendorTier', 'strong'),
  'S-local-72 v3, owner 19 Nov 2026: vendor and reseller pages are Strong (count like news), never Primary.'
from public.rule_version rv
where rv.rule = 'source_tiers' and rv.program = 'dfr' and rv.version = 2;

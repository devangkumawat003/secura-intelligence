-- S-local-27 (owner decision 17, 3 Nov 2026): every public-safety segment is an account, in every country.
-- Widens the agency type list (FR-UNIV-2, FR-ACCT-3) on account_dfr_profile and rank_ladder.
-- Existing values are unchanged; no row is rewritten.

alter table public.account_dfr_profile drop constraint if exists account_dfr_profile_agency_type_check;
alter table public.account_dfr_profile add constraint account_dfr_profile_agency_type_check check (agency_type in (
  'police_local', 'police_national', 'ministry_of_interior', 'fire', 'ministry_of_defence',
  'emergency_management', 'search_and_rescue', 'corrections', 'campus_public_safety', 'ems',
  'border_guard', 'coast_guard', 'customs', 'military_police', 'port_authority', 'airport_operator',
  'municipality', 'regional_government', 'environment_agency', 'forestry'));

alter table public.rank_ladder drop constraint if exists rank_ladder_agency_type_check;
alter table public.rank_ladder add constraint rank_ladder_agency_type_check check (agency_type in (
  'police_local', 'police_national', 'ministry_of_interior', 'fire', 'ministry_of_defence',
  'emergency_management', 'search_and_rescue', 'corrections', 'campus_public_safety', 'ems',
  'border_guard', 'coast_guard', 'customs', 'military_police', 'port_authority', 'airport_operator',
  'municipality', 'regional_government', 'environment_agency', 'forestry'));

-- S-local-44 fix: 20261111210000 read the CHECK values with a regex that finds
-- nothing once Postgres stores the list as one array literal ('{a,b}'::text[]),
-- so program_member was never added (nothing else changed). Set the full list
-- explicitly: every value that exists today plus program_member.
alter table public.account_relationship drop constraint account_relationship_rel_type_check;
alter table public.account_relationship add constraint account_relationship_rel_type_check
  check (rel_type in ('integrator_for', 'dsp_for', 'uses_vendor', 'partner_case_study', 'resells_in', 'resells_for', 'program_member'));

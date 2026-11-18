-- S-local-71 follow-up (19 Nov 2026): research_answer.person_mention_id without a foreign key.
-- A second research_answer → mention key made every plain `mention(...)` embed from research_answer ambiguous for
-- PostgREST ("more than one relationship"), which breaks the saved page's suggestions and the account's page
-- findings. The column stays; propose_answer already checks it is a person mention, and mentions are never deleted.
alter table public.research_answer drop constraint if exists research_answer_person_mention_id_fkey;
comment on column public.research_answer.person_mention_id is
  'S-local-71: the person''s name (a person mention on the page) this people suggestion waits under until a person links or creates the person. No foreign key on purpose (keeps mention embeds unambiguous); propose_answer checks it.';

-- The P6d propose_answer (14 arguments) was left beside the current one (16 arguments,
-- S-local-16 + translations). A call that passes neither p_mention_id nor p_words_en
-- could not choose between them ("Could not choose the best candidate function").
-- The current one takes the same arguments with defaults, so callers are unchanged.
drop function if exists public.propose_answer(uuid, text, text, jsonb, text, uuid, integer, integer, text, uuid, text, uuid, text, text);

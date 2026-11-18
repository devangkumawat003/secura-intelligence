-- S-local-72 part 4 (performance only, no behaviour change): indexes on the columns that point at source_item and
-- had none, so deleting a source item (DB test clean-up, db:remove-test-data, erase paths) no longer scans
-- audit_log (240k rows) and search_chunk (117k rows) once per deleted row. Found while running the S-local-72 DB test:
-- every DB test's clean-up hit "canceling statement due to statement timeout" on `delete from source_item`.
create index if not exists audit_log_source_item_idx on public.audit_log (source_item_id) where source_item_id is not null;
create index if not exists search_chunk_source_item_idx on public.search_chunk (source_item_id) where source_item_id is not null;
create index if not exists source_item_supersedes_idx on public.source_item (supersedes_item_id) where supersedes_item_id is not null;
create index if not exists account_alias_source_item_idx on public.account_alias (source_item_id) where source_item_id is not null;
create index if not exists account_created_from_item_idx on public.account (created_from_item_id) where created_from_item_id is not null;
create index if not exists event_appearance_source_item_idx on public.event_appearance (source_item_id) where source_item_id is not null;
create index if not exists claim_date_source_item_idx on public.claim (date_source_item_id) where date_source_item_id is not null;

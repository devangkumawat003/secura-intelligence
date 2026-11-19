-- S-local-100 (19 Nov 2026, remediation, pre-approved): page dates a page states only in its text.
--
-- Why: 65 saved TED notice pages (ted.europa.eu/…/notice/…, saved through open-and-save / Firecrawl, not the TED
-- API) and every saved gov.pl article (296 pages) have publish_date null: their HTML head carries no date, the date
-- is in the text ("Data publikacji: 01/09/2026", "24.02.2026"). A dock fact proven only by them reads as too old
-- (lead_dock_problem 'dji_dock_too_old', S-local-64) and a job check from them is refused (S-local-61, undated).
-- Code fix: evidence/rules/page-date.ts › statedPageDate, used by saveWebSource / saveRenderedWebSource for new
-- pages. This migration is the audited path for pages saved before:
--
-- 1. set_page_date(p_item_id, p_date, p_words, p_reason): confidence.override (approver/admin) or the service role.
--    Only an undated page (publish_date null) gets a date; the words must contain the date as the page writes it
--    (dd/mm/yyyy, dd.mm.yyyy or yyyy-mm-dd) and code checks the words are on the saved snapshot (quote check) before
--    calling. Never in the future. Audited (write_audit: source_item.publish_date, null → date, reason + words).
-- 2. source_item_guard: publish_date may go from null to a date only inside set_page_date (setting
--    secura.page_date = on, transaction-local). Every other column stays immutable, as before (G.4, S-local-72).
--
-- Derived values (Dock stage order, lead_dock_problem, job checks) read publish_date live or from the read model;
-- the caller refreshes the read model afterwards (refresh_account_profile()).

-- 2 ----------------------------------------------------------------------------------------------------------
create or replace function public.source_item_guard()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  if tg_op = 'UPDATE' then
    if (new.url, new.normalized_url, new.content_hash, new.snapshot_path,
        new.source_id, new.supersedes_item_id, new.fetched_at, new.title, new.publisher, new.language,
        new.capture_kind, new.captured_from, new.file_path, new.file_type, new.written_by, new.parent_item_id)
       is distinct from
       (old.url, old.normalized_url, old.content_hash, old.snapshot_path,
        old.source_id, old.supersedes_item_id, old.fetched_at, old.title, old.publisher, old.language,
        old.capture_kind, old.captured_from, old.file_path, old.file_type, old.written_by, old.parent_item_id)
       or (new.tier is distinct from old.tier
           and coalesce(current_setting('secura.source_correction', true), '') <> 'on')
       -- S-local-100: an undated page may get its stated date, only inside set_page_date.
       or (new.publish_date is distinct from old.publish_date
           and not (old.publish_date is null and new.publish_date is not null
                    and coalesce(current_setting('secura.page_date', true), '') = 'on')) then
      raise exception 'source_item is immutable; a changed page is a new item (supersedes_item_id)'
        using errcode = 'P0001';
    end if;
  end if;

  if new.origin_item_id is not null then
    if exists (select 1 from public.source_item t where t.id = new.origin_item_id and t.origin_item_id is not null) then
      raise exception 'origin must be the root original, not a copy of another page'
        using errcode = 'P0001';
    end if;
    if exists (select 1 from public.source_item c where c.origin_item_id = new.id) then
      raise exception 'other pages copy this item; mark them against the root instead'
        using errcode = 'P0001';
    end if;
  end if;

  new.updated_at := now();
  return new;
end;
$$;

-- 1 ----------------------------------------------------------------------------------------------------------
create or replace function public.set_page_date(p_item_id uuid, p_date date, p_words text, p_reason text)
returns date
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old date;
  v_words text := nullif(trim(coalesce(p_words, '')), '');
  v_reason text := nullif(trim(coalesce(p_reason, '')), '');
begin
  if not public.is_service_role() then
    perform public.require_permission('confidence.override');
  end if;
  if p_date is null or v_words is null or v_reason is null then
    raise exception 'give the date, the words that state it and a reason' using errcode = '22023', hint = 'page_date_input';
  end if;
  if p_date > current_date or p_date < date '1990-01-01' then
    raise exception 'that date cannot be a page date' using errcode = 'P0001', hint = 'page_date_range';
  end if;
  if length(v_words) > 500 then
    raise exception 'the words are too long' using errcode = '22023', hint = 'page_date_input';
  end if;
  if position(to_char(p_date, 'DD/MM/YYYY') in v_words) = 0
     and position(to_char(p_date, 'DD.MM.YYYY') in v_words) = 0
     and position(to_char(p_date, 'YYYY-MM-DD') in v_words) = 0 then
    raise exception 'the words do not state that date' using errcode = 'P0001', hint = 'page_date_words';
  end if;

  select si.publish_date into v_old from public.source_item si where si.id = p_item_id for update;
  if not found then
    raise exception 'page not found' using errcode = 'P0002';
  end if;
  if v_old is not null then
    if v_old = p_date then
      return v_old;  -- already that date
    end if;
    raise exception 'this page already has a date' using errcode = 'P0001', hint = 'page_date_set';
  end if;

  perform set_config('secura.page_date', 'on', true);
  update public.source_item set publish_date = p_date where id = p_item_id;
  perform set_config('secura.page_date', 'off', true);

  perform public.write_audit('source_item', p_item_id, 'publish_date', null, to_jsonb(p_date),
    case when public.is_service_role() then 'job' else 'ui' end,
    v_reason || ' (the page states: "' || v_words || '")', p_item_id);
  return p_date;
end;
$$;
revoke execute on function public.set_page_date(uuid, date, text, text) from public, anon;
grant execute on function public.set_page_date(uuid, date, text, text) to authenticated, service_role;
comment on function public.set_page_date(uuid, date, text, text) is
  'S-local-100: an undated page gets the date its own text states (TED "Publication date", gov.pl date line). Words checked against the date here and against the snapshot by the caller; audited.';

-- S-local-21 follow-up: set_bid_details sets every field; a field left out is cleared
-- (the form always sends the whole bid). Defaults let the app send "empty" as a
-- missing argument instead of a typed null.
create or replace function public.set_bid_details(
  p_bid_id uuid,
  p_owner_id uuid default null,
  p_bidder text default null,
  p_partner_name text default null,
  p_qa_deadline timestamptz default null,
  p_submission_deadline timestamptz default null,
  p_bid_amount numeric default null,
  p_bid_currency text default null,
  p_note text default null
)
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_old jsonb;
  v_new jsonb;
begin
  perform public.require_permission('bid.write');
  select jsonb_build_object('owner_id', owner_id, 'bidder', bidder, 'partner_name', partner_name, 'qa_deadline', qa_deadline,
                            'submission_deadline', submission_deadline, 'bid_amount', bid_amount, 'bid_currency', bid_currency, 'note', note)
    into v_old from public.bid where id = p_bid_id for update;
  if not found then
    raise exception 'bid not found' using errcode = 'P0002';
  end if;
  update public.bid
     set owner_id = p_owner_id, bidder = p_bidder, partner_name = nullif(trim(p_partner_name), ''), qa_deadline = p_qa_deadline,
         submission_deadline = p_submission_deadline, bid_amount = p_bid_amount, bid_currency = upper(nullif(p_bid_currency, '')),
         note = nullif(trim(p_note), '')
   where id = p_bid_id;
  v_new := jsonb_build_object('owner_id', p_owner_id, 'bidder', p_bidder, 'partner_name', p_partner_name, 'qa_deadline', p_qa_deadline,
                              'submission_deadline', p_submission_deadline, 'bid_amount', p_bid_amount, 'bid_currency', p_bid_currency, 'note', p_note);
  if v_old is distinct from v_new then
    perform public.write_audit('bid', p_bid_id, 'details', v_old, v_new, 'ui', null, null);
  end if;
end;
$$;

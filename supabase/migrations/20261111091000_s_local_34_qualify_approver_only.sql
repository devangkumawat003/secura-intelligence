-- S-local-34 / V7 plan › Permissions (approved 10 Nov 2026): "Member: no Qualify (buttons hidden and RPC refuses)".
-- Rule 9.12 "Qualified by: the owner". qualify_lead and disqualify_lead call require_permission('lead.qualify'),
-- so removing the member row makes the RPCs refuse a member (42501). Approver and admin keep it.
delete from public.role_permission where role = 'member' and permission = 'lead.qualify';

insert into public.audit_log (entity_table, entity_id, field, old_value, new_value, actor_user_id, actor_source, reason)
values ('role_permission', '00000000-0000-0000-0000-000000000000', 'lead.qualify',
        jsonb_build_object('member', true), jsonb_build_object('member', false), null, 'job',
        'S-local-34 / V7 plan: only an approver or admin qualifies or disqualifies an MQL');

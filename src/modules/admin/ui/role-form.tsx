"use client";

import { useActionState } from "react";
import {
  ActionList,
  ActionListItem,
  Box,
  Button,
  Dropdown,
  DropdownOverlay,
  SelectInput,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { ROLES, type Role } from "@/shared/auth/roles";
import { SETTINGS_WORDS } from "@/shared/ui/words";
import { setUserRole, type ActionResult } from "../server/actions";

export function RoleForm({ userId, role, email }: { userId: string; role: Role; email: string }) {
  const [state, formAction, pending] = useActionState<ActionResult | null, FormData>(
    setUserRole,
    null,
  );

  return (
    <form action={formAction}>
      <input type="hidden" name="userId" value={userId} />
      <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
        <Box width="140px">
          <Dropdown selectionType="single">
            <SelectInput
              name="role"
              defaultValue={role}
              size="small"
              accessibilityLabel={`Role for ${email}`}
            />
            <DropdownOverlay>
              <ActionList>
                {ROLES.map((r) => (
                  <ActionListItem key={r} title={SETTINGS_WORDS.roles[r]} value={r} />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
        </Box>
        <Button type="submit" variant="secondary" size="small" icon={ACTION_ICONS.save} isLoading={pending}>
          Save
        </Button>
        {state && (
          <Text
            size="small"
            color={state.ok ? "feedback.text.positive.intense" : "feedback.text.negative.intense"}
          >
            {state.message}
          </Text>
        )}
      </Box>
    </form>
  );
}

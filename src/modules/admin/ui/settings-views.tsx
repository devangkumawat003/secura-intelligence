"use client";

import type { ReactNode } from "react";
import {
  Alert,
  Badge,
  Box,
  Heading,
  Table,
  TableBody,
  TableCell,
  TableHeader,
  TableHeaderCell,
  TableHeaderRow,
  TableRow,
  Text,
} from "@razorpay/blade/components";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";
import type { AppUser } from "../server/users";
import { RoleForm } from "./role-form";

/** Title and one-line description at the top of each settings page (the section's h2; "Settings" is the h1). */
export function SettingsPageTitle({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <Box display="flex" alignItems="flex-start" justifyContent="space-between" gap="spacing.4" flexWrap="wrap" marginBottom="spacing.6">
      <Box display="flex" flexDirection="column" gap="spacing.2" maxWidth="640px">
        <Heading as="h2" size="medium">
          {title}
        </Heading>
        {description && (
          <Text size="small" color="surface.text.gray.muted">
            {description}
          </Text>
        )}
      </Box>
      {actions}
    </Box>
  );
}

function Field({ label, children }: { label: string; children: ReactNode }) {
  return (
    <Box display="flex" flexDirection={{ base: "column", s: "row" }} gap={{ base: "spacing.1", s: "spacing.5" }} paddingY="spacing.4" borderBottomWidth="thin" borderBottomColor="surface.border.gray.muted">
      <Box width={{ base: "100%", s: "160px" }} flexShrink={0}>
        <Text size="small" color="surface.text.gray.muted">
          {label}
        </Text>
      </Box>
      <Box minWidth="0px">{children}</Box>
    </Box>
  );
}

export function CurrentUserView({ user, tokenRole }: { user: AppUser | null; tokenRole: AppUser["role"] | null }) {
  if (!user) {
    return <Alert color="notice" emphasis="subtle" isDismissible={false} title={S.noRecordTitle} description={S.noRecord} />;
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" maxWidth="640px">
      {tokenRole !== user.role && (
        <Alert color="notice" emphasis="subtle" isFullWidth isDismissible={false} description={tokenRole === null ? S.roleMissing : S.roleStale} />
      )}
      <Box>
        <Field label={S.name}>
          {user.display_name ? (
            <Text>{user.display_name}</Text>
          ) : (
            <Text color="surface.text.gray.muted">{S.noName}</Text>
          )}
        </Field>
        <Field label={S.email}>
          <Text>{user.email}</Text>
        </Field>
        <Field label={S.role}>
          <Badge color="primary">{S.roles[user.role]}</Badge>
        </Field>
      </Box>
    </Box>
  );
}

export function TeamView({ users, canManage }: { users: AppUser[]; canManage: boolean }) {
  return (
    <Box overflowX="auto">
      <Table data={{ nodes: users }} rowDensity="normal">
        {(rows) => (
          <>
            <TableHeader>
              <TableHeaderRow>
                <TableHeaderCell>{S.name}</TableHeaderCell>
                <TableHeaderCell>{S.role}</TableHeaderCell>
                <TableHeaderCell>{S.status}</TableHeaderCell>
              </TableHeaderRow>
            </TableHeader>
            <TableBody>
              {rows.map((u) => (
                <TableRow key={u.id} item={u}>
                  <TableCell>
                    <Box display="flex" flexDirection="column" gap="spacing.1" paddingY="spacing.2">
                      <Text size="medium" weight="semibold">
                        {u.display_name ?? u.email}
                      </Text>
                      {u.display_name && (
                        <Text size="small" color="surface.text.gray.muted">
                          {u.email}
                        </Text>
                      )}
                    </Box>
                  </TableCell>
                  <TableCell>
                    {canManage ? <RoleForm userId={u.id} role={u.role} email={u.email} /> : <Badge color="primary">{S.roles[u.role]}</Badge>}
                  </TableCell>
                  <TableCell>
                    <Badge color={u.active ? "positive" : "neutral"}>{u.active ? S.active : S.deactivated}</Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </>
        )}
      </Table>
    </Box>
  );
}

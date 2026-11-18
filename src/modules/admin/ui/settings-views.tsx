import type { ReactNode } from "react";
import { Banner, KeyFields, PageHeader, Stack, Tag } from "@/shared/kit";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";
import type { AppUser } from "../server/users";

/** Title and one-line description at the top of each settings page. */
export function SettingsPageTitle({ title, description, actions }: { title: string; description?: string; actions?: ReactNode }) {
  return (
    <div style={{ marginBottom: "var(--s5)" }}>
      <PageHeader title={title} description={description} actions={actions} />
    </div>
  );
}

export function CurrentUserView({ user, tokenRole }: { user: AppUser | null; tokenRole: AppUser["role"] | null }) {
  if (!user) {
    return <Banner title={S.noRecordTitle}>{S.noRecord}</Banner>;
  }
  return (
    <div style={{ maxWidth: 640 }}>
      <Stack gap={4}>
        {tokenRole !== user.role ? <Banner>{tokenRole === null ? S.roleMissing : S.roleStale}</Banner> : null}
        <KeyFields
          fields={[
            { label: S.name, value: user.display_name ?? <span style={{ color: "var(--muted)" }}>{S.noName}</span> },
            { label: S.email, value: user.email },
            { label: S.role, value: <Tag>{S.roles[user.role]}</Tag> },
          ]}
        />
      </Stack>
    </div>
  );
}

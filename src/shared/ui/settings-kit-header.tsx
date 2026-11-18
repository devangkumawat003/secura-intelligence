import type { ReactNode } from "react";
import { PageHeader, Stack, Tabs } from "@/shared/kit";
import { V7_SETTINGS_WORDS as W } from "./words-v7-admin";

/** The three V7 settings tabs (boards V7_SetSources, V7_Settings, V7_SetMembers) under the "Settings" header. */
export function SettingsKitHeader({ active, description, actions }: { active: "/settings/sources" | "/settings/ai" | "/settings/members"; description: string; actions?: ReactNode }) {
  return (
    <Stack gap={4}>
      <PageHeader title={W.title} description={description} actions={actions} />
      <Tabs
        label={W.title}
        active={active}
        items={[
          { label: W.tabs.sources, href: "/settings/sources" },
          { label: W.tabs.ai, href: "/settings/ai" },
          { label: W.tabs.members, href: "/settings/members" },
        ]}
      />
    </Stack>
  );
}

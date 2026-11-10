"use client";

import { Suspense } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  ActivityIcon,
  BarChartIcon,
  ClockIcon,
  HistoryIcon,
  SlidersIcon,
  Box,
  FileTextIcon,
  LayersIcon,
  LinkIcon,
  ListIcon,
  SparklesIcon,
  TabItem,
  TabList,
  Tabs,
  TrendingUpIcon,
  UploadIcon,
  UserIcon,
  UsersIcon,
  type IconComponent,
} from "@razorpay/blade/components";
import { SelectField } from "@/shared/ui/select-field";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";
import { activeSettingsHref, SETTINGS_NAV, type SettingsIconName } from "./settings-nav-items";

const ICONS: Record<SettingsIconName, IconComponent> = {
  profile: UserIcon,
  members: UsersIcon,
  imports: UploadIcon,
  dataSources: LayersIcon,
  scoring: TrendingUpIcon,
  rankLists: ListIcon,
  ai: SparklesIcon,
  logs: ActivityIcon,
  prompts: FileTextIcon,
  monitoring: BarChartIcon,
  audit: HistoryIcon,
  jobs: ClockIcon,
  rules: SlidersIcon,
  integrations: LinkIcon,
};

const ITEMS = SETTINGS_NAV.flatMap((g) => g.items.map((i) => ({ ...i, group: g.group })));

/** Wide screens: Blade vertical Tabs (bordered), one tab per settings page; choosing one navigates. */
function NavTabs({ active }: { active: string | null }) {
  const router = useRouter();
  return (
    <Box display={{ base: "none", m: "block" }}>
      <Tabs orientation="vertical" variant="bordered" size="medium" value={active ?? ""} onChange={(href) => router.push(href)}>
        <TabList>
          {ITEMS.map((i) => (
            <TabItem key={i.href} value={i.href} leading={ICONS[i.icon]}>
              {i.label}
            </TabItem>
          ))}
        </TabList>
      </Tabs>
    </Box>
  );
}

/** Phones: one select with every settings page. */
function MobileSelect({ active }: { active: string | null }) {
  const router = useRouter();
  return (
    <Box display={{ base: "block", m: "none" }} marginBottom="spacing.5">
      <SelectField label={S.navLabel} value={active ?? ""} items={ITEMS.map((i) => ({ value: i.href, title: i.label }))} onChange={(href) => router.push(href)} />
    </Box>
  );
}

function ActiveNav() {
  const active = activeSettingsHref(usePathname());
  return (
    <>
      <NavTabs active={active} />
      <MobileSelect active={active} />
    </>
  );
}

/** Settings sub-navigation. Reads the path, so it sits in <Suspense>. */
export function SettingsNav() {
  return (
    <Suspense fallback={<NavTabs active={null} />}>
      <ActiveNav />
    </Suspense>
  );
}

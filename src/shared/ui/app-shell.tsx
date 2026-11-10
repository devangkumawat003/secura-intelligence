"use client";

import { Suspense, useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import {
  Box,
  Button,
  Counter,
  SideNav,
  SideNavBody,
  SideNavFooter,
  SideNavLink,
  SideNavSection,
  BookmarkIcon,
  BriefcaseIcon,
  BuildingIcon,
  BarChartIcon,
  CalendarIcon,
  ClipboardIcon,
  CompassIcon,
  FileTextIcon,
  InboxIcon,
  ListTodoIcon,
  MenuIcon,
  SlashIcon,
  SettingsIcon,
  ShieldIcon,
  SparklesIcon,
  UsersIcon,
  type IconComponent,
} from "@razorpay/blade/components";
import { getNavCounts, type NavCounts } from "@/shared/nav-counts";
import { NextNavLink } from "./next-nav-link";
import { NAV_GROUPS, NAV_ITEMS, type NavGroup } from "./nav";
import { BrandLogo, HEADER_BAR_HEIGHT } from "./brand-logo";
import { NAV_COUNTS_REFRESH_EVENT } from "./nav-refresh";
import { AssistantPanelProvider, useAssistantPanel } from "./assistant-panel";

const SECTION_GROUPS = NAV_GROUPS.filter((g) => g !== "Footer");

/** Every menu item has an icon and a label, and no two items share an icon (docs/design.md › "Icons"). */
const ICONS: Record<string, IconComponent> = {
  "/inbox": InboxIcon,
  "/todo": ListTodoIcon,
  "/accounts": BuildingIcon,
  "/champions": UsersIcon,
  "/leads": BriefcaseIcon,
  "/briefs": FileTextIcon,
  "/pages": BookmarkIcon,
  "/blocked": SlashIcon,
  "/research": CompassIcon,
  "/settings": SettingsIcon,
  "/researcher": SparklesIcon,
  "/tenders": ClipboardIcon,
  "/events": CalendarIcon,
  "/waivers": ShieldIcon,
  "/reports": BarChartIcon,
};

function isActive(pathname: string | null, href: string) {
  return pathname !== null && (pathname === href || pathname.startsWith(`${href}/`));
}

/** Menu badges: To do shows everything waiting (unread pages + names to match + facts to check + came back). */
const BADGES: Record<string, (counts: NavCounts) => number> = {
  "/inbox": (c) => c.inbox, // accounts pending review + names in match review + processing errors (nav_counts)
  "/tenders": (c) => c.tenders, // open tenders closing within 14 days that still need a bid decision or are being prepared
};

function NavLinks({ group, pathname, counts }: { group: NavGroup; pathname: string | null; counts: NavCounts | null }) {
  return NAV_ITEMS.filter((item) => item.group === group).map((item) => {
    const badge = BADGES[item.href];
    const count = badge && counts ? badge(counts) : 0;
    return (
      <SideNavLink
        key={item.href}
        as={NextNavLink}
        href={item.href}
        title={item.label}
        icon={ICONS[item.href]}
        isActive={isActive(pathname, item.href)}
        titleSuffix={count > 0 ? <Counter value={count} max={999} size="small" color="neutral" /> : undefined}
      />
    );
  });
}

/**
 * Reads the current path, which is request-time data for dynamic routes such
 * as /accounts/[id]. Rendered inside <Suspense> so pages keep a static shell;
 * the fallback shows the same links without the active highlight.
 */
function ActiveNavLinks({ group, counts }: { group: NavGroup; counts: NavCounts | null }) {
  return <NavLinks group={group} pathname={usePathname()} counts={counts} />;
}

/** Blade types SideNavSection/SideNavFooter children as an element array, so callers wrap this in []. */
function GroupLinks({ group, counts }: { group: NavGroup; counts: NavCounts | null }) {
  return (
    <Suspense fallback={<NavLinks group={group} pathname={null} counts={counts} />}>
      <ActiveNavLinks group={group} counts={counts} />
    </Suspense>
  );
}

/**
 * Loads the menu badges on mount, on every navigation, and whenever a card
 * asks for it (NAV_COUNTS_REFRESH_EVENT, e.g. right after a To do action).
 * Reads the path, so it renders inside <Suspense>; it draws nothing itself.
 */
function NavCountsLoader({ onCounts }: { onCounts: (counts: NavCounts) => void }) {
  const pathname = usePathname();
  useEffect(() => {
    let latest = 0;
    let cancelled = false;
    function load() {
      const request = ++latest;
      getNavCounts()
        .then((counts) => {
          // Only the newest request wins, so a slow older reply can't undo a refresh.
          if (!cancelled && request === latest) onCounts(counts);
        })
        .catch(() => {
          // Badges are decoration; keep the last known counts.
        });
    }
    load();
    window.addEventListener(NAV_COUNTS_REFRESH_EVENT, load);
    return () => {
      cancelled = true;
      window.removeEventListener(NAV_COUNTS_REFRESH_EVENT, load);
    };
  }, [pathname, onCounts]);
  return null;
}

/**
 * Signed-in app frame: Blade SideNav (desktop rail / mobile drawer), a top
 * bar holding `assistant` (the Researcher button and panel) and `userMenu`,
 * and the page content.
 */
export function AppShell(props: { children: ReactNode; userMenu: ReactNode; assistant?: ReactNode }) {
  return (
    <AssistantPanelProvider>
      <Frame {...props} />
    </AssistantPanelProvider>
  );
}

/** Moves the page content over while the assistant panel is docked open, so the panel never covers it. */
function ContentColumn({ children }: { children: ReactNode }) {
  const panel = useAssistantPanel();
  return <Box marginRight={panel.docked && panel.open ? panel.width : "spacing.0"}>{children}</Box>;
}

function Frame({ children, userMenu, assistant }: { children: ReactNode; userMenu: ReactNode; assistant?: ReactNode }) {
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [counts, setCounts] = useState<NavCounts | null>(null);

  return (
    <Box minHeight="100vh">
      <Suspense fallback={null}>
        <NavCountsLoader onCounts={setCounts} />
      </Suspense>
      <SideNav isOpen={isMobileOpen} onDismiss={() => setIsMobileOpen(false)}>
        <SideNavBody>
          {[
            <Box
              key="brand"
              height={HEADER_BAR_HEIGHT}
              display="flex"
              alignItems="center"
              paddingX="spacing.6"
              // SideNavBody pads its content by spacing.3 (8px) on every side; cancel it so
              // this block starts at the very top and its divider runs edge to edge, level
              // with the header bar's divider.
              marginTop="-8px"
              marginX="-8px"
              marginBottom="spacing.3"
              borderBottomWidth="thin"
              borderBottomColor="surface.border.gray.muted"
            >
              <BrandLogo size="medium" />
            </Box>,
            ...SECTION_GROUPS.map((group) => (
              <SideNavSection key={group} title={group}>
                {[<GroupLinks key={group} group={group} counts={counts} />]}
              </SideNavSection>
            )),
          ]}
        </SideNavBody>
        <SideNavFooter>{[<GroupLinks key="footer" group="Footer" counts={counts} />]}</SideNavFooter>
      </SideNav>

      <Box marginLeft={{ base: "spacing.0", m: "240px", xl: "264px" }}>
        <Box
          display="flex"
          alignItems="center"
          justifyContent="space-between"
          gap="spacing.4"
          height={HEADER_BAR_HEIGHT}
          paddingX={{ base: "spacing.5", m: "spacing.8" }}
          borderBottomWidth="thin"
          borderBottomColor="surface.border.gray.muted"
        >
          <Box display="flex" alignItems="center" gap="spacing.3">
            <Box display={{ base: "block", m: "none" }}>
              <Button
                variant="tertiary"
                icon={MenuIcon}
                accessibilityLabel="Open menu"
                onClick={() => setIsMobileOpen(true)}
              />
            </Box>
            <Box display={{ base: "block", m: "none" }}>
              <BrandLogo size="small" />
            </Box>
          </Box>
          <Box display="flex" alignItems="center" gap="spacing.3">
            {assistant}
            {userMenu}
          </Box>
        </Box>
        <ContentColumn>
          <Box as="main" paddingX={{ base: "spacing.5", m: "spacing.8" }} paddingY="spacing.7">
            {children}
          </Box>
        </ContentColumn>
      </Box>
    </Box>
  );
}

/**
 * V1 pages from PRD 7.2, grouped like Dock Radar's rail (docs/design.md §6.1).
 * P5b (owner, 30 Oct 2026): Review, Resolve and Signals are one "To do" inbox;
 * all pages saved so far live under Library → Saved pages.
 * `phase` = when the page gets real content.
 */
export const NAV_GROUPS = ["Today", "Records", "Library", "Discovery", "Footer"] as const;
export type NavGroup = (typeof NAV_GROUPS)[number];

export type NavItem = {
  href: string;
  label: string;
  group: NavGroup;
  description: string;
  phase: string;
};

export const NAV_ITEMS: readonly NavItem[] = [
  {
    href: "/inbox",
    group: "Today",
    label: "Inbox",
    description: "Accounts with AI suggestions pending review, names in match review, processing errors, and what came back.",
    phase: "P10c",
  },
  {
    href: "/todo",
    group: "Library",
    label: "Manual steps",
    description: "Add a source by hand and work page by page: read new pages, match names, check facts.",
    phase: "P5b",
  },
  {
    href: "/accounts",
    group: "Records",
    label: "Accounts",
    description:
      "Every account. Filter to the DFR universe of agencies by region and type, with stage and coverage.",
    phase: "P3",
  },
  {
    href: "/champions",
    group: "Records",
    label: "Champions",
    description: "Every candidate and champion, by role, stage, agency and owner.",
    phase: "P6",
  },
  {
    href: "/leads",
    group: "Records",
    label: "Leads",
    description:
      "Lead candidates (Confirmed DJI Dock + approachable champion) and qualified leads with their outcome.",
    phase: "P7",
  },
  {
    href: "/briefs",
    group: "Records",
    label: "Briefs",
    description: "Champion briefs by status (Draft, Ready, Archived) and outcome.",
    phase: "P7",
  },
  {
    href: "/pages",
    group: "Library",
    label: "Saved pages",
    description: "Every page you have saved, newest first, with how much has been marked on it.",
    phase: "P5b",
  },
  {
    href: "/blocked",
    group: "Library",
    label: "Blocked",
    description: "Everything blocked (Block or Never): people, organisations, name spellings and websites. Anyone can unblock.",
    phase: "P6b",
  },
  {
    href: "/researcher",
    group: "Today",
    label: "Researcher",
    description: "Chat with the Researcher: it searches the web, opens and reads pages and answers from your data; changes wait for your approval.",
    phase: "P10d",
  },
  {
    href: "/research",
    group: "Discovery",
    label: "Research",
    description:
      "Feeds: agency watches in their own language, official registers, agency sites. What each found, what it cost, what it missed. Hidden pages.",
    phase: "P9b",
  },
  {
    href: "/tenders",
    group: "Discovery",
    label: "Tenders",
    description: "Tender notices from your data sources: planning, open, awarded and cancelled notices, with Bid/No-Bid decisions and win/loss.",
    phase: "P9c",
  },
  {
    href: "/waivers",
    group: "Discovery",
    label: "Waivers",
    description: "FAA Certificates of Waiver issued to public-safety operators: cleared to fly beyond sight, at night or over people, and until when.",
    phase: "P9d",
  },
  {
    href: "/events",
    group: "Discovery",
    label: "Events",
    description: "Events and communities where your champions, leads, customers and target accounts appear: choose which to attend.",
    phase: "P9e",
  },
  {
    href: "/reports",
    group: "Footer",
    label: "Reports",
    description: "Weekly output, claim quality, and AI and collectors.",
    phase: "P12",
  },
  {
    href: "/settings",
    group: "Footer",
    label: "Settings",
    description: "Profile, members, imports, data sources, scoring, rank lists, AI features and CRM integrations.",
    phase: "P1",
  },
];

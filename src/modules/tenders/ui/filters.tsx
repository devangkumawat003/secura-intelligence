"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Box,
  Counter,
  Dropdown,
  DropdownOverlay,
  FilterChipGroup,
  FilterChipSelectInput,
  ListView,
  ListViewFilters,
  QuickFilter,
  QuickFilterGroup,
  SearchInput,
} from "@razorpay/blade/components";
import { useMediaQuery } from "@/shared/ui/assistant-panel";
import { TENDER_WORDS } from "@/shared/ui/words";
import { TECH_FILTERS, TENDER_VIEWS, type TechFilter, type TenderFilters, type TendersPage, type TenderView } from "../server/types";

/**
 * The Tenders filter bar, the same Blade pattern as Accounts (ListView +
 * ListViewFilters): quick views with counts, filter chips shown as applied and
 * removable, search in the bar on wide screens and under it on narrow ones.
 * Every filter lives in the URL.
 */
const W = TENDER_WORDS;
type Key = "view" | "country" | "accounts" | "tech" | "source" | "hidden" | "q" | "lane";

export function tendersHref(f: TenderFilters, change: Partial<Record<Key, string | null>>): string {
  const cur: Record<Key, string | null> = {
    view: f.view === "all" ? null : f.view,
    country: f.country,
    accounts: f.accounts === "all" ? null : f.accounts,
    tech: f.tech === "all" ? null : f.tech,
    source: f.source === "all" ? null : f.source,
    hidden: f.showHidden ? "1" : null,
    q: f.q || null,
    lane: null,
  };
  const p = new URLSearchParams();
  for (const [k, v] of Object.entries({ ...cur, ...change })) if (v) p.set(k, v);
  const s = p.toString();
  return s ? `/tenders?${s}` : "/tenders";
}

const techTitle = (t: TechFilter) => (t === "any" ? W.chips.anyDock : t === "none" ? W.chips.none : t);

export function TendersFilters({ page, filters }: { page: TendersPage; filters: TenderFilters }) {
  const router = useRouter();
  const [, start] = useTransition();
  const [q, setQ] = useState(filters.q);
  const isWide = useMediaQuery("(min-width: 1024px)");
  const go = (href: string) => start(() => router.push(href));
  const set = (key: Key, value: string | null) => go(tendersHref(filters, { [key]: value }));

  const chip = (label: string, key: Key, value: string | null, options: readonly { value: string; title: string }[]) => (
    <Dropdown selectionType="single" key={key}>
      <FilterChipSelectInput label={label} value={value ?? undefined} onChange={({ values }) => set(key, values[0] ?? null)} onClearButtonClick={() => set(key, null)} />
      <DropdownOverlay>
        <ActionList>
          {options.map((o) => (
            <ActionListItem key={o.value} title={o.title} value={o.value} />
          ))}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    set("q", q.trim() || null);
  };
  const search = (
    <form onSubmit={onSearch} role="search" style={{ minWidth: 0 }}>
      <Box width={{ base: "100%", l: "280px" }}>
        <SearchInput
          accessibilityLabel={W.filters.search}
          placeholder={W.filters.searchPlaceholder}
          size="medium"
          value={q}
          onChange={({ value }) => setQ(value ?? "")}
          onClearButtonClick={() => {
            setQ("");
            if (filters.q) set("q", null);
          }}
        />
      </Box>
    </form>
  );

  return (
    <ListView>
      <ListViewFilters
        quickFilters={
          <QuickFilterGroup selectionType="single" name="view" value={filters.view} onChange={({ values }) => set("view", !values[0] || values[0] === "all" ? null : values[0])}>
            {TENDER_VIEWS.map((v: TenderView) => (
              <QuickFilter key={v} value={v} title={W.views[v]} trailing={<Counter value={page.viewCounts[v]} size="small" color={v === filters.view ? "primary" : "neutral"} />} />
            ))}
          </QuickFilterGroup>
        }
        actions={isWide ? search : undefined}
      >
        <FilterChipGroup onClearButtonClick={() => go(tendersHref(filters, { country: null, accounts: null, tech: null, source: null, hidden: null, q: null }))}>
          {chip(W.chips.country, "country", filters.country, page.countries.map((c) => ({ value: c.code, title: `${c.name} (${c.count})` })))}
          {chip(W.chips.buyer, "accounts", filters.accounts === "all" ? null : filters.accounts, [
            { value: "in", title: W.chips.matched },
            { value: "out", title: W.chips.unmatched },
          ])}
          {chip(W.chips.technology, "tech", filters.tech === "all" ? null : filters.tech, TECH_FILTERS.filter((t) => t !== "all").map((t) => ({ value: t, title: techTitle(t) })))}
          {chip(W.chips.source, "source", filters.source === "all" ? null : filters.source, [
            { value: "integration", title: W.chips.integration },
            { value: "ai", title: W.chips.ai },
          ])}
          {chip(`${W.chips.hidden} (${page.hiddenCount})`, "hidden", filters.showHidden ? "1" : null, [{ value: "1", title: W.chips.show }])}
        </FilterChipGroup>
      </ListViewFilters>
      {!isWide && (
        <Box paddingX="spacing.4" paddingY="spacing.3">
          {search}
        </Box>
      )}
    </ListView>
  );
}

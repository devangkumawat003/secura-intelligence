"use client";

import { useState, useTransition, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { QuickViews, kitStyles as k } from "@/shared/kit";
import { TENDER_WORDS } from "@/shared/ui/words";
import { TECH_FILTERS, TENDER_VIEWS, type TechFilter, type TenderFilters, type TendersPage, type TenderView } from "../server/types";

/**
 * The Tenders filter bar (V7 kit): quick views with counts, labelled selects
 * and a search box. Every filter lives in the URL.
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
  const [pending, start] = useTransition();
  const [q, setQ] = useState(filters.q);
  const go = (href: string) => start(() => router.push(href));
  const set = (key: Key, value: string | null) => go(tendersHref(filters, { [key]: value }));

  const select = (label: string, key: Key, value: string | null, options: readonly { value: string; title: string }[]) => (
    <label className={k.field} key={key}>
      <span className={k.small}>{label}</span>
      <select className={k.control} value={value ?? ""} onChange={(e) => set(key, e.target.value || null)}>
        <option value="">All</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.title}
          </option>
        ))}
      </select>
    </label>
  );

  const onSearch = (e: FormEvent) => {
    e.preventDefault();
    set("q", q.trim() || null);
  };
  const active = Boolean(filters.country || filters.accounts !== "all" || filters.tech !== "all" || filters.source !== "all" || filters.showHidden || filters.q);

  return (
    <div className={k.stack}>
      <QuickViews
        items={TENDER_VIEWS.map((v: TenderView) => ({
          label: W.views[v],
          href: tendersHref(filters, { view: v === "all" ? null : v }),
          count: page.viewCounts[v],
          active: v === filters.view,
        }))}
      />
      <div className={k.filterBar} aria-busy={pending}>
        {select(W.chips.country, "country", filters.country, page.countries.map((c) => ({ value: c.code, title: `${c.name} (${c.count})` })))}
        {select(W.chips.buyer, "accounts", filters.accounts === "all" ? null : filters.accounts, [
          { value: "in", title: W.chips.matched },
          { value: "out", title: W.chips.unmatched },
        ])}
        {select(W.chips.technology, "tech", filters.tech === "all" ? null : filters.tech, TECH_FILTERS.filter((t) => t !== "all").map((t) => ({ value: t, title: techTitle(t) })))}
        {select(W.chips.source, "source", filters.source === "all" ? null : filters.source, [
          { value: "integration", title: W.chips.integration },
          { value: "ai", title: W.chips.ai },
        ])}
        {select(`${W.chips.hidden} (${page.hiddenCount})`, "hidden", filters.showHidden ? "1" : null, [{ value: "1", title: W.chips.show }])}
        <form onSubmit={onSearch} role="search" className={k.field} style={{ minWidth: 0 }}>
          <label className={k.field}>
            <span className={k.small}>{W.filters.search}</span>
            <input
              className={k.control}
              type="search"
              aria-label={W.filters.search}
              placeholder={W.filters.searchPlaceholder}
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                if (!e.target.value && filters.q) set("q", null);
              }}
            />
          </label>
        </form>
        <button
          type="button"
          className={k.textBtn}
          disabled={!active}
          onClick={() => {
            setQ("");
            go(tendersHref(filters, { country: null, accounts: null, tech: null, source: null, hidden: null, q: null }));
          }}
        >
          Clear
        </button>
      </div>
    </div>
  );
}

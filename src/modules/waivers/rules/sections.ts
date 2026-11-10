/**
 * Waived regulations in plain words (P9d), pure. The words are the section
 * titles of 14 CFR Part 107 as the FAA writes them (shortened), so a person
 * reads "Operation over people" instead of "107.39". Type tags (S-local-22)
 * are derived from the sections, never stored separately.
 */
export const WAIVER_TYPE_TAGS = ["bvlos", "multi_uas", "over_people", "night", "other"] as const;
export type WaiverTypeTag = (typeof WAIVER_TYPE_TAGS)[number];

/** 14 CFR Part 107 section → its title (FAA). */
export const PART_107_SECTIONS: Record<string, { title: string; tag: WaiverTypeTag }> = {
  "107.25": { title: "Operation from a moving vehicle or aircraft", tag: "other" },
  "107.29": { title: "Operation at night", tag: "night" },
  "107.31": { title: "Visual line of sight aircraft operation", tag: "bvlos" },
  "107.33": { title: "Visual observer", tag: "bvlos" },
  "107.35": { title: "Operation of multiple small unmanned aircraft", tag: "multi_uas" },
  "107.37": { title: "Operation near aircraft; right-of-way rules", tag: "other" },
  "107.39": { title: "Operation over human beings", tag: "over_people" },
  "107.41": { title: "Operation in certain airspace", tag: "other" },
  "107.51": { title: "Operating limitations for small unmanned aircraft", tag: "other" },
  "107.145": { title: "Operations over moving vehicles", tag: "over_people" },
};

/** "107.29(a)(2) & (b)" → "107.29"; anything that is not a Part 107 section → null. */
export function baseSection(raw: string): string | null {
  const m = /\b(107\.\d{2,3})\b/.exec(raw);
  return m?.[1] ?? null;
}

/** "107.29, 107.35" or "107.51(b)" → the sections as the list writes them, split and trimmed. */
export function splitSections(raw: string): string[] {
  return raw
    .split(/[,;]|\band\b/)
    .map((s) => s.replace(/\s+/g, " ").trim())
    .filter((s) => /107\.\d/.test(s));
}

export function sectionTitle(section: string): string {
  const base = baseSection(section);
  return (base && PART_107_SECTIONS[base]?.title) ?? section;
}

export function typeTags(sections: readonly string[]): WaiverTypeTag[] {
  const tags = new Set<WaiverTypeTag>();
  for (const s of sections) {
    const base = baseSection(s);
    tags.add((base ? PART_107_SECTIONS[base]?.tag : undefined) ?? "other");
  }
  return WAIVER_TYPE_TAGS.filter((t) => tags.has(t));
}

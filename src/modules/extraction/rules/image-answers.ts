import { dockWordsIn } from "@/modules/claims";
import type { CheckedAnswer } from "./answer-check";

/**
 * What an image may prove (owner decision 18 Nov 2026, S-local-53). An image item's words are its description,
 * written by code from the vision call (`rules/vision.ts`). They may prove a dock's maker and model and nothing
 * else: never a stage, a count, a date, money, a person or a site. Rows taken from an image form their own fact
 * (group), so a page's stage or date never joins an image's proof. Pure.
 */
export const IMAGE_ANSWER_FIELDS: Readonly<Record<string, readonly string[]>> = { dock: ["vendor", "model"] };

export const IMAGE_DROP_REASONS = ["image_field", "image_no_dock"] as const;
export type ImageDropReason = (typeof IMAGE_DROP_REASONS)[number] | "date_without_fact";

export const IMAGE_DROP_WORDS: Record<ImageDropReason, string> = {
  image_field: "an image can show only a dock's maker and model",
  image_no_dock: "the image's words do not name a dock",
  date_without_fact: "a date with no fact in its group",
};

export type ImageLimitResult = {
  ok: CheckedAnswer[];
  dropped: { row: CheckedAnswer; reason: ImageDropReason }[];
};

/** The group an image row moves to: one fact per image and per reader group. */
export const imageGroupKey = (imageIndex: number, group: string | undefined) => `img${imageIndex + 1}:${group ?? "row"}`;

/**
 * Keeps an image row only when it is a dock's vendor or model and its words name a dock; moves it into its image's
 * own group. A page date left alone in its group once the image rows moved out is dropped (a date needs a fact).
 */
export function limitImageAnswers(rows: CheckedAnswer[], imageUrls: readonly string[]): ImageLimitResult {
  const index = new Map(imageUrls.map((u, i) => [u, i]));
  const ok: CheckedAnswer[] = [];
  const dropped: ImageLimitResult["dropped"] = [];
  for (const row of rows) {
    const i = index.get(row.sourceUrl);
    if (i === undefined) {
      ok.push(row);
      continue;
    }
    const allowed = IMAGE_ANSWER_FIELDS[row.question] ?? [];
    if (!allowed.includes(row.field)) {
      dropped.push({ row, reason: "image_field" });
      continue;
    }
    if (dockWordsIn(row.words).length === 0) {
      dropped.push({ row, reason: "image_no_dock" });
      continue;
    }
    ok.push({ ...row, group: imageGroupKey(i, row.group) });
  }
  // A page date whose group lost its facts to an image.
  const pageFactGroups = new Set(ok.filter((r) => !index.has(r.sourceUrl) && r.question !== "date").map((r) => r.group ?? ""));
  const hadImageRows = new Set(rows.filter((r) => index.has(r.sourceUrl)).map((r) => r.group ?? ""));
  const kept: CheckedAnswer[] = [];
  for (const r of ok) {
    if (r.question === "date" && !index.has(r.sourceUrl) && r.group && hadImageRows.has(r.group) && !pageFactGroups.has(r.group)) {
      dropped.push({ row: r, reason: "date_without_fact" });
      continue;
    }
    kept.push(r);
  }
  return { ok: kept, dropped };
}

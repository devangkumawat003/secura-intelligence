import "server-only";
import { casePlanetPage, parseCasePlanet, type CasePlanetPage } from "../rules/case-planet";
import type { Db } from "./db";
import { IndexError } from "./google-news";
import { fetchSourceText } from "./source-fetch";

/**
 * DJI FlightHub Case Planet (rules/case-planet.ts): one fetch of the 15 MB page, every international case as a page.
 * Saving is the caller's (the runner, through `saveRendered`): an unchanged case is recognised as known, a changed one
 * is saved as a new version. China cases are only counted.
 */
export async function casePlanetSearch(db: Db, pageUrl: string): Promise<{ pages: CasePlanetPage[]; chinaCount: number; costUsd: number }> {
  const res = await fetchSourceText(db, pageUrl, { timeoutMs: 120_000 });
  const parsed = parseCasePlanet(res.text);
  if ("error" in parsed) throw new IndexError(0, `DJI Case Planet: ${parsed.error}; check the adapter`);
  const pages = parsed.cases.filter((c) => !c.china).map((c) => casePlanetPage(c, pageUrl));
  return { pages, chinaCount: parsed.chinaCount, costUsd: res.costUsd };
}

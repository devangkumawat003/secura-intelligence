/**
 * Real seed data (owner request, 30 Oct 2026; rebuilt truthfully 31 Oct 2026,
 * P6d 1.6): 18 public-safety agencies from the Secura strategy dashboard,
 * each with its pages and **proposals** for the agency review screen. Every
 * value sits inside exact words copied from a full read of one saved page
 * (scripts/seed/real/check-drafts.ts checks them again before loading; the
 * seed checks them once more against the saved text). Dates only where the
 * page states them with a year. Public, professional information only
 * (NFR-4); no LinkedIn (NFR-6). The data lives in real-data.json; this file
 * validates it with the seed's own schema.
 */
import fs from "node:fs";
import path from "node:path";
import { z } from "zod";
import { agencySeedSchema, type AgencySeed } from "./seed-schema";

export type { AgencySeed, SeedAnswer, SeedPage } from "./seed-schema";

const file = path.join(import.meta.dirname, "real-data.json");
export const AGENCIES: AgencySeed[] = z.array(agencySeedSchema).parse(JSON.parse(fs.readFileSync(file, "utf8")));

/**
 * Read-only (owner, 19 Nov 2026: "take the list of top 100 events we have and then research them thoroughly"):
 * plain counts per event series, no weights (owner decision 15): our accounts at any edition (people or presence,
 * not undone), partners found, speakers from our accounts, the largest attendee figure, the next edition from today.
 * Writes a TSV for the owner to choose the cut.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/top-events-rank.mts <out.tsv>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";
const [out = "top-events.tsv"] = process.argv.slice(2);
const db = jobDb();
const page = async (t: string, cols: string) => { const all: any[] = []; for (let f = 0; ; f += 1000) { const { data, error } = await db.from(t as never).select(cols).range(f, f + 999); if (error) throw new Error(`${t}: ${error.message}`); all.push(...(data ?? [])); if ((data ?? []).length < 1000) break; } return all; };
const [series, eds, acc, par, size] = await Promise.all([
  page("event_series", "id, name, usual_country_code"),
  page("event_edition", "id, series_id, year, start_date, status"),
  page("v_event_accounts", "edition_id, account_id, role"),
  page("v_event_partners", "edition_id, account_id, is_priority"),
  page("v_edition_size", "edition_id, metric, value"),
]);
const edSeries = new Map(eds.map((e) => [e.id, e.series_id]));
const today = new Date().toISOString().slice(0, 10);
const S = new Map(series.map((s) => [s.id, { ...s, accounts: new Set<string>(), speakerAccounts: new Set<string>(), partners: new Set<string>(), priority: new Set<string>(), attendees: 0, exhibitors: 0, next: "" as string, editions: 0 }]));
for (const e of eds) { const s = S.get(e.series_id); if (!s) continue; s.editions++; const d = e.start_date ?? (e.year ? `${e.year}` : ""); if ((e.start_date ? e.start_date >= today : (e.year ?? 0) >= 2026) && (!s.next || d < s.next)) s.next = d; }
for (const a of acc) { const s = S.get(edSeries.get(a.edition_id)); if (!s) continue; s.accounts.add(a.account_id); if (a.role === "speaker" || a.role === "panellist") s.speakerAccounts.add(a.account_id); }
for (const p of par) { const s = S.get(edSeries.get(p.edition_id)); if (!s) continue; s.partners.add(p.account_id); if (p.is_priority) s.priority.add(p.account_id); }
for (const f of size) { const s = S.get(edSeries.get(f.edition_id)); if (!s) continue; if (f.metric === "attendees") s.attendees = Math.max(s.attendees, f.value); if (f.metric === "exhibitors") s.exhibitors = Math.max(s.exhibitors, f.value); }
const rows = [...S.values()].sort((a, b) => b.accounts.size - a.accounts.size || b.attendees - a.attendees || b.partners.size - a.partners.size || a.name.localeCompare(b.name));
fs.writeFileSync(out, ["rank\tseries\tname\tcountry\taccounts\tspeaker_accounts\tpartners\tpriority_partners\tattendees\texhibitors\tnext_edition"].concat(rows.map((r, i) => [i + 1, r.id, r.name, r.usual_country_code ?? "", r.accounts.size, r.speakerAccounts.size, r.partners.size, r.priority.size, r.attendees || "", r.exhibitors || "", r.next].join("\t"))).join("\n"));
const big = [...S.values()].filter((s) => s.attendees >= 5000 || s.exhibitors >= 100).length;
console.log({ series: rows.length, withAccounts: rows.filter((r) => r.accounts.size).length, accounts3plus: rows.filter((r) => r.accounts.size >= 3).length, bigBySize: big, withNextEdition: rows.filter((r) => r.next).length });
process.exit(0);

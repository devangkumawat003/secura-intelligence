// Uploads the built Europe brief as a new Ready version of the market report (S-local-40, V7-5):
// the file goes to the private bucket market-reports and record_market_report() adds the dated row.
//   npx tsx --env-file=.env.local scripts/research/report-eu/upload.mts <file.html> ["What changed" text]
// Service role (a job); nothing else in the app changes.
import fs from "node:fs";
import path from "node:path";
import { createClient } from "@supabase/supabase-js";

const [file, changes = ""] = process.argv.slice(2);
if (!file || !fs.existsSync(file)) throw new Error("usage: upload.mts <file.html> [changes]");
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const NAME = "Europe DJI Dock Leads";
const stamp = new Date().toISOString().replace(/[:.]/g, "-");
const key = `europe-dji-dock-leads/${stamp}${path.extname(file) || ".html"}`;
const { error: up } = await db.storage.from("market-reports").upload(key, fs.readFileSync(file), { contentType: "text/html; charset=utf-8", upsert: false });
if (up) throw up;
const { data, error } = await db.rpc("record_market_report", { p_name: NAME, p_covers: "Europe", p_status: "ready", p_storage_path: key, p_changes_md: changes });
if (error) throw error;
console.log(`Uploaded ${key} as a new version of "${NAME}" (${String(data)}).`);

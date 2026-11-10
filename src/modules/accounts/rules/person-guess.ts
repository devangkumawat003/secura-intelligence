/**
 * Review › Who leads: a first guess at the person's name for a people
 * suggestion that has no person yet (the reader parked it before the agency
 * was matched and kept only the role). Only a pre-fill: a person confirms or
 * types the name, and the server checks it is on the page.
 *
 * 1. A person name already marked on the page that sits inside the words wins.
 * 2. Else the capitalised words right after the role in the words
 *    ("zegt adjunct-korpschef Christiaan De Ridder" → "Christiaan De Ridder"),
 *    allowing name particles (de, van, der, von, la, …) between them.
 */
const PARTICLES = new Set(["de", "van", "der", "den", "von", "la", "le", "du", "da", "di", "del", "della", "dos", "das", "ten", "ter", "op", "'t", "zu", "af", "y"]);
const isCapitalised = (w: string) => /^\p{Lu}[\p{L}'’-]*$/u.test(w);
const clean = (w: string) => w.replace(/^[“”"'‘’(«»]+|[“”"'‘’),.;:!?«»]+$/gu, "");

export function guessPersonName(input: { words: string[]; role: string | null; markedNames: string[] }): string | null {
  const all = input.words.join(" \n ");
  const lower = all.toLowerCase();
  const marked = input.markedNames.map((n) => n.trim()).filter((n) => n.length > 2 && lower.includes(n.toLowerCase()));
  if (marked.length > 0) return marked.sort((a, b) => b.length - a.length)[0] ?? null;

  const role = input.role?.trim().toLowerCase();
  if (!role) return null;
  const roleTokens: string[] = role.split(/\s+/);
  for (const words of input.words) {
    const tokens = words.split(/\s+/);
    for (let i = 0; i < tokens.length; i++) {
      const here: string = tokens.slice(i, i + roleTokens.length).map((t) => clean(t).toLowerCase()).join(" ");
      if (here !== role) continue;
      const name: string[] = [];
      for (const raw of tokens.slice(i + roleTokens.length)) {
        const t = clean(raw);
        if (isCapitalised(t)) name.push(t);
        else if (name.length > 0 && PARTICLES.has(t.toLowerCase())) name.push(t);
        else break;
        if (raw !== t && /[,.;:!?)"”]$/.test(raw)) break; // punctuation ends the name
      }
      while (name.length > 0 && PARTICLES.has((name[name.length - 1] ?? "").toLowerCase())) name.pop();
      if (name.length >= 2) return name.join(" ");
    }
  }
  return null;
}

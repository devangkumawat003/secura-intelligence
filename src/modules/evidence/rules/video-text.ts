import { z } from "zod";

/**
 * A video's saved text (owner decision 18 Nov 2026; S-local-53): its title, description and transcript, so the
 * page reader reads a video like any page and every quote is checked against these words. Pure. The transcript is
 * the video's own captions (yt-dlp `--write-subs --write-auto-subs`, VTT), turned into plain text: cue timings,
 * cue settings, inline timestamps and tags dropped, and the repeated lines of rolling auto-captions merged.
 */

const ENTITIES: Record<string, string> = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'", nbsp: " " };
const decodeEntities = (s: string) =>
  s.replace(/&(#x?[0-9a-f]+|[a-z]+);/gi, (m, e: string) => {
    if (e[0] === "#") {
      const n = e[1]?.toLowerCase() === "x" ? Number.parseInt(e.slice(2), 16) : Number.parseInt(e.slice(1), 10);
      return Number.isFinite(n) && n > 0 && n < 0x110000 ? String.fromCodePoint(n) : m;
    }
    return ENTITIES[e.toLowerCase()] ?? m;
  });

const TIMING = /^(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})\s+-->\s+(?:(\d{1,2}):)?(\d{2}):(\d{2})[.,](\d{3})/;
const secondsOf = (h: string | undefined, m: string, s: string, ms: string) => Number(h ?? 0) * 3600 + Number(m) * 60 + Number(s) + Number(ms) / 1000;

/** A cue line as plain words: tags (`<c>`, `<v Name>`, `<00:00:01.200>`), entities and sound tags ("[Music]") removed. */
function cueLine(raw: string): string {
  return decodeEntities(raw.replace(/<[^>]*>/g, ""))
    .replace(/\[(?:music|applause|laughter|musik|muziek|musique|música|musica)\]/gi, "")
    .replace(/♪+/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

/** Lines that only repeat what was just said (rolling auto-captions show each line twice or three times). */
const REPEAT_WINDOW = 3;

/**
 * VTT → plain text. Paragraphs break where the speech pauses (≥ `pauseSeconds` between cues) or every
 * `maxLinesPerParagraph` lines, so a quote stays inside readable sentences.
 */
export function parseVtt(vtt: string, opts: { pauseSeconds?: number; maxLinesPerParagraph?: number } = {}): string {
  const pause = opts.pauseSeconds ?? 2.5;
  const maxLines = opts.maxLinesPerParagraph ?? 8;
  const blocks = vtt.replace(/\r\n?/g, "\n").split(/\n{2,}/);
  const paragraphs: string[][] = [];
  let current: string[] = [];
  const recent: string[] = [];
  let lastEnd: number | null = null;

  for (const block of blocks) {
    const lines = block.split("\n");
    const t = lines.findIndex((l) => TIMING.test(l.trim()));
    if (t < 0) continue; // header, NOTE, STYLE, REGION
    const m = TIMING.exec(lines[t]?.trim() ?? "");
    if (!m) continue;
    const start = secondsOf(m[1], m[2] ?? "0", m[3] ?? "0", m[4] ?? "0");
    const end = secondsOf(m[5], m[6] ?? "0", m[7] ?? "0", m[8] ?? "0");
    const words = lines.slice(t + 1).map(cueLine).filter(Boolean);
    const fresh = words.filter((w) => !recent.includes(w));
    if (fresh.length && current.length && ((lastEnd !== null && start - lastEnd >= pause) || current.length >= maxLines)) {
      paragraphs.push(current);
      current = [];
    }
    for (const w of fresh) {
      current.push(w);
      recent.push(w);
      if (recent.length > REPEAT_WINDOW) recent.shift();
    }
    if (words.length) lastEnd = end;
  }
  if (current.length) paragraphs.push(current);
  return paragraphs.map((p) => p.join(" ")).join("\n\n");
}

/** `--sub-langs` for yt-dlp: the page's language first (and its original auto-caption track), then English. */
export function subtitleLanguages(pageLanguage: string | null | undefined): string[] {
  const lang = (pageLanguage ?? "").toLowerCase().split(/[-_]/)[0] ?? "";
  const first = /^[a-z]{2,3}$/.test(lang) ? [lang, `${lang}-orig`] : [];
  return [...new Set([...first, "en", "en-orig"])];
}

/** The subtitle file to use from the ones yt-dlp wrote (`<name>.<lang>.vtt`), in `subtitleLanguages` order. */
export function pickSubtitleFile(files: string[], languages: string[]): string | null {
  const vtt = files.filter((f) => f.toLowerCase().endsWith(".vtt"));
  for (const lang of languages) {
    const hit = vtt.find((f) => f.toLowerCase().endsWith(`.${lang.toLowerCase()}.vtt`));
    if (hit) return hit;
  }
  return null;
}

/** The fields of yt-dlp's info JSON we use (everything else is ignored). */
export const videoInfoSchema = z.object({
  id: z.string().optional(),
  title: z.string().nullable().optional(),
  description: z.string().nullable().optional(),
  uploader: z.string().nullable().optional(),
  channel: z.string().nullable().optional(),
  upload_date: z.string().nullable().optional(),
  language: z.string().nullable().optional(),
  duration: z.number().nullable().optional(),
  filesize: z.number().nullable().optional(),
  filesize_approx: z.number().nullable().optional(),
  webpage_url: z.string().nullable().optional(),
  is_live: z.boolean().nullable().optional(),
  live_status: z.string().nullable().optional(),
});
export type VideoInfo = z.infer<typeof videoInfoSchema>;

/** yt-dlp's "20261103" → "2026-11-03". */
export function uploadDateIso(d: string | null | undefined): string | null {
  const m = /^(\d{4})(\d{2})(\d{2})$/.exec(d ?? "");
  return m ? `${m[1]}-${m[2]}-${m[3]}` : null;
}

export const VIDEO_DESCRIPTION_MAX_CHARS = 5000;

/** The saved text of a video: title, description, then the transcript under "Transcript". */
export function videoPageText(info: Pick<VideoInfo, "title" | "description">, transcript: string | null): string {
  const title = (info.title ?? "").trim();
  const description = (info.description ?? "").trim().slice(0, VIDEO_DESCRIPTION_MAX_CHARS);
  const parts = [title, description, transcript?.trim() ? `Transcript\n\n${transcript.trim()}` : ""].filter(Boolean);
  return parts.join("\n\n");
}

export type VideoLimits = { maxSeconds: number; maxBytes: number };

/** Why a video is not read (too long, too large, live), or null. */
export function videoTooBig(info: Pick<VideoInfo, "duration" | "filesize" | "filesize_approx" | "is_live" | "live_status">, limits: VideoLimits): string | null {
  if (info.is_live || info.live_status === "is_live" || info.live_status === "is_upcoming") return "a live or upcoming stream";
  if (info.duration && info.duration > limits.maxSeconds) return `longer than ${Math.round(limits.maxSeconds / 60)} minutes`;
  const size = info.filesize ?? info.filesize_approx ?? null;
  if (size && size > limits.maxBytes) return `larger than ${Math.round(limits.maxBytes / 1_048_576)} MB`;
  return null;
}

/** Evenly spaced frame times (seconds) for `count` frames, away from the very start and end. */
export function frameTimes(durationSeconds: number | null | undefined, count: number): number[] {
  if (count <= 0) return [];
  if (!durationSeconds || durationSeconds <= 0) return [1, 5, 12, 25, 40].slice(0, count);
  return Array.from({ length: count }, (_, i) => Math.round(((i + 0.5) * durationSeconds * 10) / count) / 10);
}

/** "0:42", "12:05", "1:02:09". */
export function clockTime(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds));
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  const ss = String(s % 60).padStart(2, "0");
  return h ? `${h}:${String(m).padStart(2, "0")}:${ss}` : `${m}:${ss}`;
}

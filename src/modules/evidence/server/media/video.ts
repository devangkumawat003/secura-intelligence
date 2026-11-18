import "server-only";
import { execFile } from "node:child_process";
import { constants as fsc } from "node:fs";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { serverEnv } from "@/shared/server-env";
import { canonicalVideoUrl, isVideoPageUrl } from "../../rules/media";
import {
  clockTime,
  frameTimes,
  parseVtt,
  pickSubtitleFile,
  subtitleLanguages,
  videoInfoSchema,
  videoPageText,
  videoTooBig,
  type VideoInfo,
  type VideoLimits,
} from "../../rules/video-text";
import { assertPublicUrl } from "../pages/fetch-page";

/**
 * Reading a video (owner decision 18 Nov 2026, S-local-53; Dock Radar 2.0's video step without speech-to-text):
 * yt-dlp reads its metadata and its own captions (the page's language, then English; `--skip-download`). For key
 * frames it fetches one small low-resolution copy (≥ 240 px, HLS first, within the size cap) into a temp folder and
 * ffmpeg takes a few evenly spaced frames from it. Every temporary file (captions, the copy, frames) lives in that
 * one folder, deleted in `finally`. Frames come back as bytes for the vision step; only frames it keeps are stored
 * (Storage bucket `media`); the video file is never kept.
 */
export const MEDIA_TOOLS = {
  ytDlp: () => serverEnv.YT_DLP_PATH ?? "/opt/homebrew/bin/yt-dlp",
  ffmpeg: () => serverEnv.FFMPEG_PATH ?? path.join(os.homedir(), ".local", "bin", "ffmpeg"),
};

export type VideoFrame = { seconds: number; clock: string; bytes: Buffer };
export type VideoRead = {
  /** The canonical address (YouTube watch page, Vimeo page or the file). */
  url: string;
  info: VideoInfo;
  /** Title + description + transcript: the video item's saved text. */
  text: string;
  transcriptLanguage: string | null;
  frames: VideoFrame[];
  /** What did not work, in plain words (no captions, a frame that failed…). */
  notes: string[];
};
export type VideoReadResult = { ok: true; video: VideoRead } | { ok: false; reason: string };

type Run = { code: number | null; stdout: string; stderr: string };

function run(cmd: string, args: string[], timeoutMs: number, cwd?: string): Promise<Run> {
  return new Promise((resolve) => {
    execFile(cmd, args, { timeout: Math.max(1000, timeoutMs), killSignal: "SIGKILL", maxBuffer: 64 * 1024 * 1024, cwd, encoding: "utf8" }, (err, stdout, stderr) => {
      const errCode = (err as { code?: unknown } | null)?.code;
      const code = err ? (typeof errCode === "number" ? errCode : 1) : 0;
      resolve({ code, stdout: stdout ?? "", stderr: stderr ?? "" });
    });
  });
}

async function executable(file: string): Promise<boolean> {
  try {
    await fs.access(file, fsc.X_OK);
    return true;
  } catch {
    return false;
  }
}

/** A fresh temp folder for one video, always removed afterwards. */
export async function withMediaTempDir<T>(fn: (dir: string) => Promise<T>): Promise<T> {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "secura-media-"));
  try {
    return await fn(dir);
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
}

/**
 * The lowest usable picture for frames: a stream of at least 360 px (else 240 px), HLS first (YouTube's direct stream addresses
 * answer 403 without a client token, its HLS streams do not; checked 18 Nov 2026), within the size cap.
 */
export const FRAME_FORMAT = "wv*[protocol^=m3u8][height>=360]/wv*[protocol^=m3u8][height>=240]/wv*[height>=240]/wv*/w";

export type ReadVideoOptions = {
  /** The page's language (BCP 47), for the captions; null = the video's own language, then English. */
  language?: string | null;
  limits: VideoLimits;
  /** Key frames to pull (0 = captions only). */
  frames: number;
  /** For the whole video: metadata, captions and frames. */
  timeoutMs: number;
};

/** Reads one video's captions and key frames. Never throws: a video that cannot be read gives `{ ok: false, reason }`. */
export async function readVideo(rawUrl: string, opts: ReadVideoOptions): Promise<VideoReadResult> {
  const url = canonicalVideoUrl(rawUrl);
  if (!url) return { ok: false, reason: "not a video address we can read (YouTube, Vimeo or a video file)" };
  const deadline = Date.now() + opts.timeoutMs;
  const left = (cap: number) => Math.max(1000, Math.min(cap, deadline - Date.now()));
  try {
    if (!isVideoPageUrl(url)) await assertPublicUrl(url); // a direct file: the same address checks as a page
  } catch (err) {
    return { ok: false, reason: err instanceof Error ? err.message : "the address is not public" };
  }
  const ytDlp = MEDIA_TOOLS.ytDlp();
  if (!(await executable(ytDlp))) return { ok: false, reason: `yt-dlp is not installed at ${ytDlp}` };

  try {
    return await withMediaTempDir(async (dir) => {
      const notes: string[] = [];
      // 1. Metadata (and stream addresses), printed to stdout: nothing written.
      const meta = await run(ytDlp, ["-J", "--no-playlist", "--no-warnings", "--socket-timeout", "20", url], left(90_000));
      if (meta.code !== 0 || !meta.stdout.trim()) return { ok: false as const, reason: `yt-dlp could not read the video: ${lastLine(meta.stderr)}` };
      const parsed = videoInfoSchema.safeParse(JSON.parse(meta.stdout));
      if (!parsed.success) return { ok: false as const, reason: "yt-dlp returned metadata we could not read" };
      const info = parsed.data;
      const big = videoTooBig(info, opts.limits);
      if (big) return { ok: false as const, reason: `the video is ${big}` };

      // 2. Captions: the page's language (or the video's), then English. A failed caption download is a note, not a failure.
      const langs = subtitleLanguages(opts.language ?? info.language);
      let subtitle = await captions(ytDlp, url, dir, langs, left(90_000));
      if (!subtitle && info.language && !langs.includes(info.language.toLowerCase().split("-")[0] ?? "")) {
        subtitle = await captions(ytDlp, url, dir, subtitleLanguages(info.language), left(60_000));
      }
      let transcript: string | null = null;
      let transcriptLanguage: string | null = null;
      if (subtitle) {
        transcript = parseVtt(await fs.readFile(subtitle.file, "utf8")) || null;
        transcriptLanguage = subtitle.language.replace(/-orig$/, "");
      } else notes.push("no captions could be read");

      // 3. Key frames: a small low-resolution copy into the temp folder (deleted with it), then ffmpeg on that file.
      const frames: VideoFrame[] = [];
      if (opts.frames > 0) {
        const ffmpeg = MEDIA_TOOLS.ffmpeg();
        if (!(await executable(ffmpeg))) notes.push(`ffmpeg is not installed at ${ffmpeg}`);
        else {
          const got = await run(
            ytDlp,
            ["--no-playlist", "--no-warnings", "--no-part", "-f", FRAME_FORMAT, "--max-filesize", String(opts.limits.maxBytes), "--ffmpeg-location", ffmpeg, "--socket-timeout", "20", "-o", path.join(dir, "clip.%(ext)s"), url],
            left(180_000),
          );
          const clip = (await fs.readdir(dir)).find((f) => f.startsWith("clip.") && !f.endsWith(".vtt"));
          if (!clip) notes.push(`the video could not be fetched for frames${got.stderr ? ` (${lastLine(got.stderr)})` : ""}`);
          else {
            for (const [i, t] of frameTimes(info.duration, opts.frames).entries()) {
              if (Date.now() > deadline - 5000) {
                notes.push("stopped taking frames: out of time");
                break;
              }
              const out = path.join(dir, `f${i}.jpg`);
              const r = await run(
                ffmpeg,
                ["-hide_banner", "-loglevel", "error", "-protocol_whitelist", "file", "-ss", String(t), "-i", path.join(dir, clip), "-frames:v", "1", "-vf", "scale='min(960,iw)':-2", "-q:v", "4", "-y", out],
                left(60_000),
              );
              const bytes = await fs.readFile(out).catch(() => null);
              if (r.code === 0 && bytes && bytes.length > 3000) frames.push({ seconds: t, clock: clockTime(t), bytes });
              else notes.push(`no frame at ${clockTime(t)}${r.stderr ? ` (${lastLine(r.stderr)})` : ""}`);
            }
          }
        }
      }
      const text = videoPageText(info, transcript);
      return { ok: true as const, video: { url, info, text, transcriptLanguage, frames, notes } };
    });
  } catch (err) {
    return { ok: false, reason: `the video could not be read: ${err instanceof Error ? err.message : String(err)}` };
  }
}

async function captions(ytDlp: string, url: string, dir: string, langs: string[], timeoutMs: number): Promise<{ file: string; language: string } | null> {
  await run(
    ytDlp,
    ["--skip-download", "--no-playlist", "--no-warnings", "--ignore-errors", "--write-subs", "--write-auto-subs", "--sub-langs", langs.join(","), "--sub-format", "vtt", "--socket-timeout", "20", "-o", path.join(dir, "v.%(ext)s"), url],
    timeoutMs,
  );
  const files = (await fs.readdir(dir)).map((f) => path.join(dir, f));
  const file = pickSubtitleFile(files, langs);
  if (!file) return null;
  const language = langs.find((l) => file.toLowerCase().endsWith(`.${l.toLowerCase()}.vtt`)) ?? langs[0] ?? "en";
  return { file, language };
}

const lastLine = (s: string) => (s.trim().split("\n").pop() ?? "").replace(/^ERROR:\s*/, "").slice(0, 200);

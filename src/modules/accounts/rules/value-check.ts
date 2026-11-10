/**
 * "Is this value inside its words?" for the review screen's Edit (owner
 * decision 10: every value needs words on a saved page). Uses the shared
 * grounding rules from the extraction module: a date (incl. a tender
 * deadline) must be the date the words state (`statedDateMatches`, never
 * finer), a number its digits or number word, text present as whole words
 * after folding (`valueInWords`). Text the folding cannot read (non-Latin
 * scripts) falls back to a whole-word match on the raw text, with letter and
 * digit boundaries, so "Dock 3" is never found inside "Dock 30".
 */
import { statedDateMatches, valueInWords } from "@/modules/extraction";
import { readAnswerDate, type FieldValue } from "./answers";

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** Fields whose value is a date: the review date row and a tender's deadline. */
const isDateField = (field: string) => field === "date" || field.endsWith(".deadline");

/** Whole-word match on NFKC lower-cased text; a letter or digit on either side breaks the match. */
function wholeWordsIn(value: string, words: string): boolean {
  const v = value.normalize("NFKC").toLowerCase().replace(/\s+/g, " ").trim();
  const w = words.normalize("NFKC").toLowerCase().replace(/\s+/g, " ");
  if (v === "") return false;
  return new RegExp(`(?<![\\p{L}\\p{N}])${escapeRe(v)}(?![\\p{L}\\p{N}])`, "u").test(w);
}

export function inWords(field: string, value: FieldValue, words: string): boolean {
  if (isDateField(field)) {
    const d = readAnswerDate(value);
    return d !== null && statedDateMatches(words, d.eventDate, d.datePrecision);
  }
  if (typeof value === "number" || field === "count") return valueInWords("number", value, words);
  const text = value.trim();
  if (!text) return false;
  return valueInWords("text", text, words) || wholeWordsIn(text, words);
}

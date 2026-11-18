import k from "@/shared/kit/kit.module.css";
import s from "./ui.module.css";
import { CONFIDENCE_WORDS, DISPUTED_WORDS, MANUAL_WORDS } from "./words";

/** Confidence labels. Mirrors CONFIDENCE_LABELS in @/modules/claims (shared cannot import modules). */
export type ConfidenceLabel = "verified" | "likely" | "single_weak_source" | "sources_disagree";

/**
 * Status of a fact in plain words (rule 9.2, words.ts): "Verified", "Likely",
 * … plus "Set by hand" and "A weaker source disagrees". V7 kit: plain words,
 * the one-line meaning in the native tooltip.
 */
export function ConfidenceBadge({
  confidence,
  isManual = false,
  computed,
  disputed = false,
}: {
  confidence: ConfidenceLabel;
  /** True when a person set the status by hand. */
  isManual?: boolean;
  /** The status the sources give, shown in the "set by hand" tooltip. */
  computed?: ConfidenceLabel;
  disputed?: boolean;
  /** Kept for callers; the V7 kit has one size. */
  size?: "xsmall" | "small" | "medium";
}) {
  const words = CONFIDENCE_WORDS[confidence];
  return (
    <span className={s.inlineMarks}>
      <span title={words.hint} style={{ fontWeight: 500 }}>
        {words.label}
      </span>
      {isManual ? (
        <span
          className={k.small}
          title={computed ? `${MANUAL_WORDS.hint} The sources say: ${CONFIDENCE_WORDS[computed].label}.` : MANUAL_WORDS.hint}
        >
          {MANUAL_WORDS.label}
        </span>
      ) : null}
      {disputed ? (
        <span className={k.small} title={DISPUTED_WORDS.hint}>
          {DISPUTED_WORDS.label}
        </span>
      ) : null}
    </span>
  );
}

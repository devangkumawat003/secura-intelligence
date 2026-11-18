import k from "@/shared/kit/kit.module.css";
import s from "./ui.module.css";
import { STAGE_WORDS } from "./words";

/** Drone program stage ladder. Mirrors DFR_STAGES in @/modules/claims (shared cannot import modules). */
export type StageLabel = "ended" | "expanded" | "deployed" | "procurement" | "pilot" | "intent";

/** Plain stage words ("Testing (pilot)", "Using it", …). */
export const STAGE_TEXT: Record<StageLabel, string> = {
  ended: STAGE_WORDS.ended.label,
  expanded: STAGE_WORDS.expanded.label,
  deployed: STAGE_WORDS.deployed.label,
  procurement: STAGE_WORDS.procurement.label,
  pilot: STAGE_WORDS.pilot.label,
  intent: STAGE_WORDS.intent.label,
};

/**
 * Where an agency is with drones, in plain words, with a "needs a re-check"
 * note when "Using it" has no proof newer than 12 months. `null` = no proven
 * stage yet. The technical stage name is in the tooltip. V7 kit: plain words.
 */
export function StageChip({
  stage,
  isStale = false,
}: {
  stage: StageLabel | null;
  isStale?: boolean;
  /** Kept for callers; the V7 kit has one size. */
  size?: "xsmall" | "small" | "medium";
}) {
  if (!stage) return <span className={k.muted}>No stage yet</span>;
  return (
    <span className={s.inlineMarks}>
      <span title={`Stage: ${STAGE_WORDS[stage].technical}`}>{STAGE_TEXT[stage]}</span>
      {isStale ? (
        <span className={k.small} title="No proof newer than 12 months. Check that it is still true.">
          Needs a re-check
        </span>
      ) : null}
    </span>
  );
}

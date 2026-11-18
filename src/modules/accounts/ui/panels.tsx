// Server Components for the legacy account panels still in use.
import { RecheckAllScores } from "./recheck-scores";

/** Settings › Scores: re-check every account's Fit + Intent score. */
export function ScoresSettingsPanel() {
  return <RecheckAllScores />;
}

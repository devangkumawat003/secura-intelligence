import { AiMark } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";

export type Origin = "manual" | "ai";

/**
 * Who found this: AI = the AI mark + "Found by AI"; a person = plain words.
 * Colour is never the only signal.
 */
export function OriginMarker({ origin }: { origin: Origin; size?: "xsmall" | "small" }) {
  const isAi = origin === "ai";
  return (
    <span
      className={k.small}
      title={isAi ? "Suggested by AI and accepted by a person (origin: ai)" : "Added by a person (origin: manual)"}
      style={{ display: "inline-flex", alignItems: "center", gap: 4 }}
    >
      {isAi ? <AiMark /> : null}
      {isAi ? "Found by AI" : "Added by a person"}
    </span>
  );
}

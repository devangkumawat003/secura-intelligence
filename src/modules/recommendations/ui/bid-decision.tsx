"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { advanceBidAction, BID_REASONS, createBidAction, type BidReason } from "@/modules/bids";
import { Button, Field, Select, TextArea, useToast } from "@/shared/kit";
import { BID_WORDS, V7_SIGNAL_WORDS as W } from "@/shared/ui/words";

type Choice = "undecided" | "bid" | "no_bid";

/**
 * Signals › tender drawer › Bid (board V7_SignalsTender): the Bid/No-Bid
 * decision on the existing bid RPCs (create_bid, advance_bid). A person sets
 * every stage; nothing is written to a CRM.
 */
export function BidDecision({ tenderId, bidId, stage }: { tenderId: string; bidId: string | null; stage: string | null }) {
  const decided = stage !== null && stage !== "undecided";
  const [choice, setChoice] = useState<Choice>("undecided");
  const [reason, setReason] = useState<BidReason | "">("");
  const [note, setNote] = useState("");
  const [pending, start] = useTransition();
  const toast = useToast();
  const router = useRouter();

  if (decided) return null;

  const save = () =>
    start(async () => {
      let id = bidId;
      if (!id) {
        const r = await createBidAction({ tenderId });
        if (!r.ok || !r.id) {
          toast(r.message ?? "Could not save.", "error");
          return;
        }
        id = r.id;
      }
      if (choice === "undecided") {
        toast(BID_WORDS.stages.undecided);
        router.refresh();
        return;
      }
      if (choice === "no_bid" && !reason) {
        toast("Pick a reason.", "error");
        return;
      }
      const r = await advanceBidAction({ bidId: id, stage: choice, reason: choice === "no_bid" && reason ? reason : undefined, note: note.trim() || undefined });
      if (r.ok) {
        toast(r.message ?? W.saveDecision);
        router.refresh();
      } else toast(r.message ?? "Could not save.", "error");
    });

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--s3)" }}>
      <fieldset style={{ border: 0, padding: 0, margin: 0, display: "flex", gap: "var(--s2)", flexWrap: "wrap" }}>
        <legend style={{ fontSize: "var(--fs-small)", color: "var(--muted)", marginBottom: 6 }}>{W.decision}</legend>
        {(["undecided", "bid", "no_bid"] as const).map((c) => (
          <label key={c} style={{ display: "inline-flex", alignItems: "center", gap: 8, minHeight: 44, padding: "0 12px", border: "1px solid var(--hairline)", borderRadius: "var(--radius)" }}>
            <input type="radio" name="bid-decision" value={c} checked={choice === c} onChange={() => setChoice(c)} />
            {W.decisionChoices[c]}
          </label>
        ))}
      </fieldset>
      {choice === "no_bid" ? (
        <>
          <Field label={W.reason}>
            <Select value={reason} onChange={(e) => setReason(e.target.value as BidReason | "")} options={[{ value: "", label: "" }, ...BID_REASONS.map((r) => ({ value: r, label: BID_WORDS.reasons[r] }))]} />
          </Field>
          <Field label={W.note}>
            <TextArea value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={1000} />
          </Field>
        </>
      ) : null}
      <div>
        <Button variant="primary" disabled={pending} onClick={save}>
          {W.saveDecision}
        </Button>
      </div>
    </div>
  );
}

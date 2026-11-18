"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Button, ControlledModal } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { SelectionActionsProvider, type SelectedText, type SelectionAction } from "@/shared/ui/text-selection-toolbar";
import { CONFIDENCE_WORDS } from "@/shared/ui/words";
import { proofExplanation } from "../../rules/fact-words";
import type { ClaimSaved, PageQuoteContext } from "../../server/write/types";
import { ExistingClaimForm } from "./existing-claim-form";
import { NewClaimForm } from "./new-claim-form";
import { QuoteBlock } from "./parts";

type Step = "new" | "existing";
type Saved = ClaimSaved & { message: string };

/**
 * "A fact" from a highlighted sentence (manual twin of the AI writer). Wraps
 * the saved-page reader: adds "A fact" to its "What is this?" toolbar and
 * opens the guided fact form in a modal.
 */
export function QuoteWorkbench({
  itemId,
  context,
  children,
}: {
  itemId: string;
  context: Pick<PageQuoteContext, "accounts" | "people" | "claims">;
  children: ReactNode;
}) {
  const [quote, setQuote] = useState<SelectedText | null>(null);
  const [step, setStep] = useState<Step>("new");
  const [saved, setSaved] = useState<Saved | null>(null);
  const [round, setRound] = useState(0);

  const open = useCallback((selection: SelectedText) => {
    setQuote(selection);
    setStep("new");
    setSaved(null);
    setRound((r) => r + 1);
  }, []);

  const actions = useMemo<SelectionAction[]>(
    () => [{ id: "claims.fact", label: "A fact", help: "Save what this sentence says, with this page as proof", onSelect: open }],
    [open],
  );

  useEffect(() => {
    if (saved) requestNavCountsRefresh();
  }, [saved]);

  const close = () => {
    setQuote(null);
    setSaved(null);
  };

  return (
    <SelectionActionsProvider actions={actions}>
      {children}
      <ControlledModal
        isOpen={quote !== null}
        onDismiss={close}
        wide
        title={saved ? "Fact saved" : "A fact from this page"}
        footer={
          saved ? (
            <Button variant="secondary" onClick={close}>
              Done
            </Button>
          ) : undefined
        }
      >
        {quote && (
          <div className={k.stack} style={{ gap: "var(--s4)" }}>
            <QuoteBlock quote={quote} />
            {saved ? (
              <SavedResult saved={saved} />
            ) : step === "new" ? (
              <NewClaimForm
                key={`new-${round}`}
                itemId={itemId}
                quote={quote}
                accounts={context.accounts}
                people={context.people}
                onSaved={setSaved}
                onUseExisting={() => setStep("existing")}
              />
            ) : (
              <div className={k.stack} style={{ gap: "var(--s4)" }}>
                <div>
                  <Button variant="text" onClick={() => setStep("new")}>
                    It&apos;s a new fact
                  </Button>
                </div>
                <ExistingClaimForm
                  key={`existing-${round}`}
                  itemId={itemId}
                  quote={quote}
                  claims={context.claims}
                  preselected={null}
                  onSaved={setSaved}
                />
              </div>
            )}
          </div>
        )}
      </ControlledModal>
    </SelectionActionsProvider>
  );
}

/** After a save: the fact in one sentence, its status in words and what would make it proven. */
function SavedResult({ saved }: { saved: Saved }) {
  return (
    <div className={k.stack} style={{ gap: "var(--s3)" }}>
      <b style={{ fontSize: "var(--fs-section)", lineHeight: "var(--lh-section)" }}>{saved.sentence}</b>
      <div style={{ display: "flex", gap: "var(--s3)", alignItems: "center", flexWrap: "wrap" }}>
        <ConfidenceBadge confidence={saved.confidence} isManual={saved.isManual} disputed={saved.disputed} />
        <span className={k.small}>{CONFIDENCE_WORDS[saved.confidence].hint}</span>
      </div>
      <p style={{ margin: 0 }}>{saved.isManual ? `${saved.message} An approver set its status by hand.` : proofExplanation(saved.proof)}</p>
      <div>
        <AppLink href={`/claims/${saved.claimId}`}>Open the fact</AppLink>
      </div>
    </div>
  );
}

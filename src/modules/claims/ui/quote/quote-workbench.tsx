"use client";

import { useCallback, useEffect, useMemo, useState, type ReactNode } from "react";
import { Box, Button, Modal, ModalBody, ModalFooter, ModalHeader, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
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
      <Modal isOpen={quote !== null} onDismiss={close} size="large" accessibilityLabel="A fact from this page">
        <ModalHeader title={saved ? "Fact saved" : "A fact from this page"} />
        <ModalBody>
          {quote && (
            <Box display="flex" flexDirection="column" gap="spacing.5">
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
                <Box display="flex" flexDirection="column" gap="spacing.4">
                  <Box>
                    <Button icon={ACTION_ICONS.back} size="small" variant="tertiary" onClick={() => setStep("new")}>
                      It&apos;s a new fact
                    </Button>
                  </Box>
                  <ExistingClaimForm
                    key={`existing-${round}`}
                    itemId={itemId}
                    quote={quote}
                    claims={context.claims}
                    preselected={null}
                    onSaved={setSaved}
                  />
                </Box>
              )}
            </Box>
          )}
        </ModalBody>
        {saved && (
          <ModalFooter>
            <Box display="flex" justifyContent="flex-end">
              <Button variant="secondary" onClick={close}>
                Done
              </Button>
            </Box>
          </ModalFooter>
        )}
      </Modal>
    </SelectionActionsProvider>
  );
}

/** After a save: the fact in one sentence, its status in words and what would make it proven. */
function SavedResult({ saved }: { saved: Saved }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Text size="large" weight="semibold">
        {saved.sentence}
      </Text>
      <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
        <ConfidenceBadge confidence={saved.confidence} isManual={saved.isManual} disputed={saved.disputed} />
        <Text size="small" color="surface.text.gray.muted">
          {CONFIDENCE_WORDS[saved.confidence].hint}
        </Text>
      </Box>
      <Text>{saved.isManual ? `${saved.message} An approver set its status by hand.` : proofExplanation(saved.proof)}</Text>
      <Box>
        <AppLink href={`/claims/${saved.claimId}`}>Open the fact</AppLink>
      </Box>
    </Box>
  );
}

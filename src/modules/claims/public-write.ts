// Public server exports for writing claims and evidence (P5). Owned by the quote→claim stream.
// Names must not clash with public-read.ts (both are `export *`-ed by server.ts).
export { addQuoteToClaim, createClaimFromQuote, searchQuoteClaims, searchQuoteSubjects } from "./server/write/actions";
export type { AddQuoteToClaimInput, CreateClaimFromQuoteInput } from "./server/write/actions";
export { evidenceHighlights, getPageQuoteContext } from "./server/write/queries";
export type {
  AddQuoteResult,
  CreateClaimResult,
  PageEvidence,
  PageEvidenceHighlight,
  PageQuoteContext,
} from "./server/write/types";
// Client views, rendered by the evidence module's saved-page panel (server) with plain props.
export { QuoteWorkbench } from "./ui/quote/quote-workbench";
export { PageEvidenceCard } from "./ui/quote/page-evidence-card";
export {
  addProofToFact,
  addProofToFactWith,
  createFactFromProof,
  createFactFromProofWith,
  type FactFromProofInput,
  type FactFromProofResult,
  type FactWriteClient,
} from "./server/write/from-proof";
export { editFactAction, type EditFactInput } from "./server/write/edit";
// S-local-68: the live proof-quote params (form labels, dock maker window) for other modules' accept paths.
export { loadProofQuoteParams } from "./server/write/steps";

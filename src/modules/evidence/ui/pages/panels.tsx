// Server Components for the pages routes: fetch with the queries, hand plain props to client views.
import { Suspense, type ReactNode } from "react";
import { notFound } from "next/navigation";
import { PageEvidenceCard, QuoteWorkbench, evidenceHighlights, getPageQuoteContext } from "@/modules/claims/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { getPageMentions, getSavedPage, getSnapshotText, listSavedPages } from "../../server/pages/queries";
import { getPageAi, getPageTranslation, resolveFocus } from "../../server/pages/suggestions";
import { PageWorkspaceWithAi } from "./ai-suggestions-aside";
import type { SavedPage } from "../../server/pages/types";
import { MarkCopyCard } from "./mark-copy-card";
import { PageMasthead, SnapshotMissing } from "./page-view";
import { SavedPagesList } from "./saved-pages-list";
import { TranslationCard } from "./translation-card";

type SearchParams = Record<string, string | string[] | undefined>;

/** English or unknown-but-English pages need no translation; a missing language still offers one. */
const isEnglish = (lang: string | null) => !!lang && /^en\b/i.test(lang);

const firstParam = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);

/** `/pages`: every saved page with search (`?q=`, `?page=`). Render inside <Suspense>. */
export async function SavedPagesPanel({ searchParams }: { searchParams: Promise<SearchParams> }) {
  const sp = await searchParams;
  const n = Number(firstParam(sp.page) ?? "1");
  const page = Number.isInteger(n) && n >= 1 && n <= 10_000 ? n : 1;
  const q = (firstParam(sp.q) ?? "").slice(0, 200);
  return <SavedPagesList result={await listSavedPages(page, q)} />;
}

async function WorkspaceSection({ page, sp }: { page: SavedPage; sp: SearchParams }) {
  const snapshot = await getSnapshotText(page);
  const copyCard = <MarkCopyCard page={page} />;
  if (snapshot.status === "missing") return <SnapshotMissing message={snapshot.message} aside={copyCard} />;
  const [mentions, quote, ai, focus, translation] = await Promise.all([
    getPageMentions(page.id, snapshot.text),
    getPageQuoteContext(page.id, snapshot.text),
    getPageAi(page.id, snapshot.text),
    resolveFocus(page.id, snapshot.text, sp),
    getPageTranslation(page.id),
  ]);
  // Field names in screen words (the review screen's FIELD_LABELS), never the stored key (remediation plan Phase 5 item 6).
  const SUGGESTION_FIELD: Record<string, string> = { vendor: "Maker", model: "Model", count: "How many", site: "Where", stage: "Stage", role: "Role", proofType: "How the page shows it", championRole: "Part in the program", date: "Date", "tender.title": "Tender", "tender.reference": "Tender reference", "tender.deadline": "Tender deadline", "tender.portal": "Tender portal", "tender.estimatedValue": "Tender value", "grant.programme": "Grant", "grant.amount": "Grant amount" };
  // Facts (claims module): "A fact" in the "What is this?" toolbar; proof quotes underlined; AI suggestions tinted (P10c).
  const proof = evidenceHighlights(quote.evidence);
  const proofRanges = new Set(proof.map((q) => `${q.start}:${q.end}`));
  const suggestionRanges = ai.suggestions
    .filter((s) => s.start !== null && s.end !== null && s.status === "proposed" && !proofRanges.has(`${s.start}:${s.end}`))
    .map((s) => ({ id: `s-${s.id}`, start: s.start as number, end: s.end as number, stance: "suggestion" as const, title: `AI suggestion: ${SUGGESTION_FIELD[s.field] ?? "Value"}: ${s.value}` }));
  return (
    <QuoteWorkbench itemId={page.id} context={{ accounts: quote.accounts, people: quote.people, claims: quote.claims }}>
      <PageWorkspaceWithAi
        itemId={page.id}
        text={snapshot.text}
        mentions={mentions}
        quotes={[...proof, ...suggestionRanges]}
        urlFocus={focus}
        ai={ai}
        aside={
          <>
            {(translation || !isEnglish(page.language)) && <TranslationCard itemId={page.id} translation={translation} />}
            <PageEvidenceCard evidence={quote.evidence} />
            {copyCard}
          </>
        }
      />
    </QuoteWorkbench>
  );
}

/**
 * `/pages/[id]`: masthead, the text with highlights, side cards. `?answer=` / `?evidence=` / `?s=&e=` open it at the words.
 * `top` sits under the masthead (the route puts the accounts module's "AI suggestions" card there, plan Part G).
 * Render inside <Suspense>.
 */
export async function SavedPagePanel({ params, searchParams, top }: { params: Promise<{ id: string }>; searchParams?: Promise<SearchParams>; top?: ReactNode }) {
  const [{ id }, sp] = await Promise.all([params, searchParams ?? Promise.resolve({} as SearchParams)]);
  const lookup = await getSavedPage(id);
  if (lookup.status === "not_found") notFound();
  const [mentions, ai, translation] = await Promise.all([getPageMentions(id, null), getPageAi(id, null), getPageTranslation(id)]);
  const about = new Map<string, { id: string; name: string }>();
  for (const m of mentions) if (m.kind === "account" && m.resolved?.href?.startsWith("/accounts/")) about.set(m.resolved.id, { id: m.resolved.id, name: m.resolved.label });
  return (
    <>
      <PageMasthead page={lookup.page} about={[...about.values()]} aiLine={ai.line} offerTranslation={!translation && !isEnglish(lookup.page.language)} />
      {top}
      <SectionErrorBoundary label="the page text, names and facts">
        <Suspense fallback={<LoadingBlock rows={12} />}>
          <WorkspaceSection page={lookup.page} sp={sp} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}

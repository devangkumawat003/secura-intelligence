import "server-only";
// Server Components of the imports module: the /imports/universe page body
// and one import's preview. Blade lives only in the client views.
import { notFound } from "next/navigation";
import { z } from "zod";
import { LoadingBlock } from "@/shared/ui/loading";
import { ImportBatchHeader, ImportBatchView } from "../ui/batch-view";
import { UniverseImportList, UniverseUploadCard } from "../ui/upload-view";
import { getUniverseImport, listImportRows, listUniverseImports, parseImportRowParams } from "./queries";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** `/imports/universe`: upload card + the latest imports. Render inside <Suspense>. */
export async function UniverseImportPanel() {
  const batches = await listUniverseImports(20);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--s6)" }}>
      <UniverseUploadCard />
      <UniverseImportList batches={batches} />
    </div>
  );
}

const doneSchema = z.string().trim().min(1).max(300);

/** `/imports/universe/[batchId]`: counts, filters and the rows. Render inside <Suspense>. */
export async function UniverseBatchPanel({ params, searchParams }: { params: Promise<{ batchId: string }>; searchParams: SearchParams }) {
  const { batchId } = await params;
  const sp = await searchParams;
  const batch = await getUniverseImport(batchId);
  if (!batch) notFound();
  const rowParams = parseImportRowParams(sp);
  const result = await listImportRows(batch.id, rowParams);
  const doneRaw = Array.isArray(sp.done) ? sp.done[0] : sp.done;
  const done = doneSchema.safeParse(doneRaw);
  return (
    <>
      <ImportBatchHeader batch={batch} />
      <ImportBatchView batch={batch} result={result} params={rowParams} doneMessage={done.success ? done.data : null} />
    </>
  );
}

/** Fallback while a list loads. */
export function ImportsSkeleton() {
  return <LoadingBlock rows={6} />;
}

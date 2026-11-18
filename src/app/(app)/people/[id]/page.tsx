import { Suspense } from "react";
import { redirect } from "next/navigation";

/** V7: the person page is now the Contact record (S-local-33). Old links keep working. */
async function Go({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/contacts/${encodeURIComponent(id)}`);
  return null;
}

export default function PersonPage({ params }: PageProps<"/people/[id]">) {
  return (
    <Suspense fallback={null}>
      <Go params={params} />
    </Suspense>
  );
}

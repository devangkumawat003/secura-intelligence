import { Suspense } from "react";
import { redirect } from "next/navigation";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

// Reading new pages is step ① of the To do inbox; the old "All pages" tab is
// now Saved pages. Reads the query, so it redirects inside <Suspense>.
async function ReviewRedirect({ searchParams }: { searchParams: SearchParams }): Promise<null> {
  const { tab } = await searchParams;
  redirect(tab === "all" ? "/pages" : "/todo#read");
  return null;
}

export default function ReviewPage({ searchParams }: { searchParams: SearchParams }) {
  return (
    <Suspense fallback={null}>
      <ReviewRedirect searchParams={searchParams} />
    </Suspense>
  );
}

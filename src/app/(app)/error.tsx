"use client"; // Error boundaries must be Client Components (Next 16 error.js)

import { useEffect } from "react";
import { Banner, Button } from "@/shared/kit";

/** P12: any page that throws shows this instead of a blank screen; Try again re-renders the page. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: "var(--s4)", padding: "var(--s5) 0", maxWidth: 640 }} role="alert">
      <Banner title="This page could not load">Something went wrong on our side. Try again; if it keeps failing, the error is in the server log.</Banner>
      <div>
        <Button onClick={() => retry()}>Try again</Button>
      </div>
    </div>
  );
}

import { Suspense } from "react";
import { LanguageDownloadBar } from "@/modules/extraction";
import { ResearcherDock } from "@/modules/researcher/server";
import { V7Shell } from "@/shared/shell/v7-shell";

/** V7 frame for every signed-in page (owner decision 18). The Researcher keeps its panel and ⌘J. */
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <V7Shell
      assistant={
        <Suspense fallback={null}>
          <ResearcherDock />
        </Suspense>
      }
    >
      {/* Owner decision 29: the one-time Chrome language download, shown only while a language waits for it. */}
      <LanguageDownloadBar />
      {children}
    </V7Shell>
  );
}

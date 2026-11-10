import { Suspense } from "react";
import { ResearcherDock } from "@/modules/researcher/server";
import { AppShell } from "@/shared/ui/app-shell";
import { UserMenu } from "@/shared/ui/user-menu";

export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <AppShell
      assistant={
        <Suspense fallback={null}>
          <ResearcherDock />
        </Suspense>
      }
      userMenu={
        <Suspense fallback={null}>
          <UserMenu />
        </Suspense>
      }
    >
      {children}
    </AppShell>
  );
}

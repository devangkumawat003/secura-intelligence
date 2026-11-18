import { EmptyState } from "@/shared/kit";
import { AppLink } from "@/shared/ui/app-link";
import { LoadingBlock } from "@/shared/ui/loading";
import e from "../evidence.module.css";

/** `/pages` while the list streams in. */
export function SavedPagesSkeleton() {
  return <LoadingBlock rows={8} />;
}

/** `/pages/[id]` while the page streams in. */
export function SavedPageSkeleton() {
  return (
    <div className={e.split} aria-busy="true">
      <LoadingBlock rows={12} />
      <LoadingBlock rows={6} />
    </div>
  );
}

/** `/pages/[id]` for an unknown id. */
export function SavedPageNotFound() {
  return (
    <div className={e.list}>
      <AppLink href="/todo">To do</AppLink>
      <EmptyState title="Page not found">This saved page does not exist, or you can&apos;t open it.</EmptyState>
    </div>
  );
}

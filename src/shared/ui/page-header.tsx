import type { ReactNode } from "react";
import { EmptyState, PageHeader as KitPageHeader } from "@/shared/kit";
import { NAV_ITEMS } from "./nav";

/** Page header (V7 kit). Same props as the old Blade header. */
export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return <KitPageHeader title={title} description={description} actions={actions} />;
}

/** Shell page for a menu item whose content arrives in a later phase. */
export function PlaceholderPage({ href }: { href: string }) {
  const item = NAV_ITEMS.find((i) => i.href === href);
  if (!item) throw new Error(`No nav item for ${href}`);

  return (
    <>
      <PageHeader title={item.label} description={item.description} />
      <EmptyState title="Nothing here yet">{`This page is built in phase ${item.phase}.`}</EmptyState>
    </>
  );
}

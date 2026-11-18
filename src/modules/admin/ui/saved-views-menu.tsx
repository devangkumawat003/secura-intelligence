"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Checkbox, Field, Input, Popover, Small, useToast } from "@/shared/kit";
import { cleanFilters, viewHref, type SavedViewItem, type SavedViewPage } from "../rules/saved-view";
import { deleteViewAction, saveViewAction } from "../server/saved-view-actions";

/**
 * Saved views on a list page (S-local-37): the views as links, and "Save view"
 * for the filters in the current URL. Accounts views are campaign audiences.
 */
export function SavedViewsMenu({ page, basePath, views }: { page: SavedViewPage; basePath: string; views: SavedViewItem[] }) {
  const params = useSearchParams();
  const router = useRouter();
  const toast = useToast();
  const [name, setName] = useState("");
  const [shared, setShared] = useState(true);
  const [pending, start] = useTransition();
  const filters = cleanFilters(Object.fromEntries(params.entries()));
  const current = viewHref(basePath, filters);

  const save = () =>
    start(async () => {
      const r = await saveViewAction({ page, name, filters, shared, basePath });
      if (r.ok) {
        toast(r.message ?? "View saved.");
        setName("");
        router.refresh();
      } else toast(r.error, "error");
    });
  const remove = (id: string) =>
    start(async () => {
      const r = await deleteViewAction({ id, basePath });
      if (r.ok) {
        toast(r.message ?? "View deleted.");
        router.refresh();
      } else toast(r.error, "error");
    });

  return (
    <Popover label="Saved views" button="Saved views">
      <div style={{ display: "grid", gap: "var(--s2)" }}>
        {views.length === 0 ? (
          <Small>No saved views yet. Filter the list, then save the view here.</Small>
        ) : (
          <ul style={{ listStyle: "none", margin: 0, padding: 0, display: "grid", gap: 4 }}>
            {views.map((v) => {
              const href = viewHref(basePath, v.filters);
              return (
                <li key={v.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "var(--s2)", minHeight: 44 }}>
                  <Link href={href} aria-current={href === current ? "true" : undefined} style={{ minWidth: 0, overflowWrap: "anywhere" }}>
                    {v.name}
                  </Link>
                  <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)" }}>
                    {v.shared ? <Small>Shared</Small> : null}
                    {v.mine ? (
                      <Button variant="text" disabled={pending} onClick={() => remove(v.id)} aria-label={`Delete view ${v.name}`}>
                        Delete
                      </Button>
                    ) : null}
                  </span>
                </li>
              );
            })}
          </ul>
        )}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            save();
          }}
          style={{ display: "grid", gap: "var(--s2)", borderTop: "1px solid var(--hairline)", paddingTop: "var(--s2)" }}
        >
          <Field label="View name">
            <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={120} placeholder="e.g. Fire services with a DJI dock" />
          </Field>
          <Checkbox label="All users can see this view" checked={shared} onChange={(e) => setShared(e.target.checked)} />
          <Button type="submit" variant="primary" disabled={pending || name.trim() === ""}>
            Save view
          </Button>
        </form>
      </div>
    </Popover>
  );
}

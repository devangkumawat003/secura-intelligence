import Link from "next/link";
import { HIDDEN_PAGES } from "@/shared/shell/nav-v7";
import { DataTable } from "@/shared/kit";

export const metadata = { title: "Other pages" };

/** Pages not in the V7 sidebar keep working at their addresses (owner decision 18). */
export default function OtherPagesPage() {
  return (
    <DataTable
      caption="Other pages"
      rowKey={(r) => r.href}
      rows={HIDDEN_PAGES}
      columns={[
        { key: "page", header: "Page", cell: (r) => <Link href={r.href}>{r.label}</Link> },
        { key: "what", header: "What it holds", cell: (r) => <span style={{ color: "var(--muted)" }}>{r.description}</span> },
      ]}
      howToRead={[
        { term: "Page", text: "A page that is not in the sidebar. It still works at its own address; click to open it." },
        { term: "What it holds", text: "What you find on that page." },
      ]}
    />
  );
}

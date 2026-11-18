import { notFound } from "next/navigation";
import { listSavedViews } from "@/modules/admin/server";
import { getPlaybook, listResources, previewContacts } from "../server/queries";
import { OutreachTabs } from "./common";
import { PlaybookEditor, type EditorInitial } from "./playbook-editor";

/** V7_Playbook: the editor for one playbook (id) or a new one (null). */
export async function PlaybookEditorPanel({ id, version }: { id: string | null; version: number | null }) {
  const [pb, resources, views, contacts] = await Promise.all([
    id ? getPlaybook(id, version) : Promise.resolve(null),
    listResources(),
    listSavedViews("accounts"),
    previewContacts(id),
  ]);
  if (id && !pb) notFound();
  const initial: EditorInitial = pb
    ? {
        playbookId: pb.id,
        name: pb.name,
        fits: pb.fits ?? "",
        fitsViewId: pb.fitsViewId,
        status: pb.status,
        steps: pb.steps,
        talkingPoints: pb.talkingPoints ?? "",
        latestVersion: pb.version,
        shownVersion: pb.shownVersion,
        versions: pb.versions,
      }
    : { playbookId: null, name: "", fits: "", fitsViewId: null, status: "draft", steps: [], talkingPoints: "", latestVersion: null, shownVersion: null, versions: [] };
  const viewList = views.map((v) => ({ id: v.id, name: v.name }));
  if (pb?.fitsViewId && pb.fitsViewName && !viewList.some((v) => v.id === pb.fitsViewId)) viewList.unshift({ id: pb.fitsViewId, name: pb.fitsViewName });
  return (
    <PlaybookEditor
      key={`${pb?.id ?? "new"}-${pb?.shownVersion ?? 0}-${pb?.version ?? 0}`}
      tabs={<OutreachTabs active="/outreach/playbooks" />}
      initial={initial}
      resources={resources.map((r) => ({ id: r.id, name: r.name, campaignsGet: r.campaignsGet, fileName: r.latest?.fileName ?? null }))}
      views={viewList}
      contacts={contacts}
    />
  );
}

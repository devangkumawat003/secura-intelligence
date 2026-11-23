import "server-only";
import { unstable_rethrow } from "next/navigation";
import { DataTable, Disclosure, EmptyState, Section, Stack, Small, Tag, TextLink } from "@/shared/kit";
import { Icon } from "@/shared/shell/icons";
import { createClient } from "@/shared/supabase/server";
import { SkillEditForm, SkillStatusButton } from "./skills-form";

/**
 * Settings › AI › Skills (owner decision 22, S-local-50): every skill the Researcher can load, its versions, status and
 * where it came from. The Researcher sees only live skills (names and descriptions; the text loads on demand).
 * Render inside <Suspense>.
 */
type SkillRow = { id: string; name: string; version: number; description: string; body_md: string; status: "draft" | "live" | "retired"; origin: string; source_url: string | null; updated_at: string };

const ORIGIN_WORDS: Record<string, string> = { seed: "Built in", created: "Written in the Researcher", installed: "Installed", manual: "Edited by hand" };
const STATUS_WORDS: Record<SkillRow["status"], string> = { live: "Live", draft: "Draft", retired: "Retired" };

export async function SkillsPanel() {
  let rows: SkillRow[] = [];
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.from("agent_skill").select("id, name, version, description, body_md, status, origin, source_url, updated_at").order("name").order("version", { ascending: false }).limit(500);
    if (error) throw new Error(error.message);
    rows = (data ?? []) as SkillRow[];
  } catch (err) {
    unstable_rethrow(err);
    throw err;
  }
  const current = rows.filter((r) => r.status !== "retired");
  const retired = rows.filter((r) => r.status === "retired");
  return (
    <Stack gap={4}>
      <Section title="Skills" icon={<Icon name="ask" size={16} />}>
        <DataTable<SkillRow>
          caption="Researcher skills"
          rowKey={(r) => r.id}
          rows={current}
          empty={<EmptyState title="No skills yet.">Ask the Researcher to write one.</EmptyState>}
          columns={[
            {
              key: "name",
              header: "Name",
              frozen: true,
              cell: (r) => (
                <Stack gap={1}>
                  <b>{r.name}</b>
                  <Small>{r.description}</Small>
                </Stack>
              ),
            },
            { key: "status", header: "Status", cell: (r) => <Tag>{STATUS_WORDS[r.status]}</Tag> },
            { key: "version", header: "Version", align: "right", cell: (r) => `v${r.version}` },
            { key: "origin", header: "Source", cell: (r) => (r.source_url ? <TextLink href={r.source_url} external>{ORIGIN_WORDS[r.origin] ?? r.origin}</TextLink> : (ORIGIN_WORDS[r.origin] ?? r.origin)) },
            { key: "updated", header: "Updated", cell: (r) => new Date(r.updated_at).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" }) },
            {
              key: "actions",
              header: "Actions",
              cell: (r) => (
                <Stack gap={1}>
                  {r.status === "draft" ? <SkillStatusButton id={r.id} status="live" label="Make live" /> : null}
                  {r.status === "live" ? <SkillStatusButton id={r.id} status="draft" label="Keep as draft" /> : null}
                  <SkillStatusButton id={r.id} status="retired" label="Retire" />
                  <Disclosure summary="Edit">
                    <SkillEditForm name={r.name} description={r.description} body={r.body_md} />
                  </Disclosure>
                </Stack>
              ),
            },
          ]}
          howToRead={[
            { term: "Name", text: "The skill's name and its description. The Researcher sees the name and description of each live skill and loads the full text when it needs it." },
            { term: "Status", text: "Live: the version the Researcher uses, one per name. Draft: saved but not used yet." },
            { term: "Version", text: "The version number; each name lists its newest version first." },
            { term: "Source", text: "Built in, Written in the Researcher, Installed or Edited by hand. An installed skill links to the address it came from." },
            { term: "Updated", text: "The day this version last changed." },
            { term: "Actions", text: "Make a draft live (the live version before it is retired), keep a live one as a draft, retire it, or edit its text." },
          ]}
        />
      </Section>
      <Section title="Add a skill">
        <SkillEditForm />
      </Section>
      {retired.length ? (
        <Disclosure summary={`Retired versions (${retired.length})`}>
          <DataTable<SkillRow>
            caption="Retired skill versions"
            rowKey={(r) => r.id}
            rows={retired}
            columns={[
              { key: "name", header: "Name", frozen: true, cell: (r) => r.name },
              { key: "version", header: "Version", align: "right", cell: (r) => `v${r.version}` },
              { key: "origin", header: "Source", cell: (r) => ORIGIN_WORDS[r.origin] ?? r.origin },
              { key: "actions", header: "Actions", cell: (r) => <SkillStatusButton id={r.id} status="live" label="Make live" /> },
            ]}
            howToRead={[
              { term: "Name", text: "The skill's name. Retired versions are no longer used by the Researcher." },
              { term: "Version", text: "The retired version's number." },
              { term: "Source", text: "Built in, Written in the Researcher, Installed or Edited by hand." },
              { term: "Actions", text: "Make live brings this version back; the version live now is retired." },
            ]}
          />
        </Disclosure>
      ) : null}
    </Stack>
  );
}

"use client";

import { useState, useTransition } from "react";
import { Banner, Button, Field, H2, Input, Select, Stack, TextArea, kitStyles as k } from "@/shared/kit";
import { LEVEL_WORDS } from "@/shared/ui/words";
import { SENIORITY_LEVELS, splitList, type SeniorityLevel } from "../../rules";
import { saveLadder } from "../../server/ladders/actions";
import type { LadderView } from "../../server/ladders/types";

const ALL_TYPES = "__all__";

type RowState = { key: number; rankTitle: string; rankTitleEn: string; aliases: string; level: SeniorityLevel | null };

export type EditorStart = { ladder: LadderView | null; countryCode?: string };

let nextKey = 1;
const blankRow = (): RowState => ({ key: nextKey++, rankTitle: "", rankTitleEn: "", aliases: "", level: null });

/**
 * Rank list editor: country, optional agency type, name, sources and ordered
 * ranks. Saving always produces a draft; an approved list is never edited in
 * place (the server saves a new draft instead).
 */
export function LadderEditor({
  start,
  agencyTypes,
  onSaved,
  onCancel,
}: {
  start: EditorStart;
  agencyTypes: { value: string; label: string }[];
  onSaved: (message: string) => void;
  onCancel: () => void;
}) {
  const l = start.ladder;
  const [countryCode, setCountryCode] = useState(l?.countryCode ?? start.countryCode ?? "");
  const [agencyType, setAgencyType] = useState<string | null>(l?.agencyType ?? null);
  const [name, setName] = useState(l?.name ?? "");
  const [sources, setSources] = useState((l?.sources ?? []).join("\n"));
  const [notes, setNotes] = useState(l?.notes ?? "");
  const [rows, setRows] = useState<RowState[]>(() =>
    l && l.steps.length > 0
      ? l.steps.map((s) => ({
          key: nextKey++,
          rankTitle: s.rankTitle,
          rankTitleEn: s.rankTitleEn ?? "",
          aliases: s.aliases.join(", "),
          level: s.level,
        }))
      : [blankRow()],
  );
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [failure, setFailure] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  const updateRow = (key: number, patch: Partial<RowState>) =>
    setRows((rs) => rs.map((r) => (r.key === key ? { ...r, ...patch } : r)));
  const move = (index: number, by: -1 | 1) =>
    setRows((rs) => {
      const to = index + by;
      if (to < 0 || to >= rs.length) return rs;
      const copy = [...rs];
      const [moved] = copy.splice(index, 1);
      if (moved) copy.splice(to, 0, moved);
      return copy;
    });

  function save() {
    setFailure(null);
    const input = {
      id: l?.id ?? null,
      countryCode,
      agencyType,
      name,
      sources: splitList(sources),
      notes,
      steps: rows.map((r) => ({
        rankTitle: r.rankTitle,
        rankTitleEn: r.rankTitleEn,
        aliases: splitList(r.aliases),
        level: r.level ?? "",
      })),
    };
    startTransition(async () => {
      try {
        const result = await saveLadder(input);
        if (result.ok) {
          setErrors({});
          onSaved(result.message);
        } else {
          setErrors(result.fieldErrors ?? {});
          setFailure(result.message);
        }
      } catch {
        setFailure("The rank list could not be saved. Check your connection and try again.");
      }
    });
  }

  const err = (key: string) => errors[key];
  const sourcesError = Object.entries(errors).find(([k]) => k.startsWith("sources"))?.[1];

  const errorLine = (message: string | undefined) =>
    message ? (
      <p role="alert" className={k.errorText}>
        {message}
      </p>
    ) : null;

  return (
    <section className={k.sectionBlock}>
      <Stack gap={4}>
        <H2>{l ? `Edit “${l.name}”` : "New rank list"}</H2>
        {l?.status === "approved" ? <Banner>This rank list is in use. Saving makes a new draft; the current list stays in use until the draft is approved.</Banner> : null}
        {l?.status === "retired" ? <Banner>This rank list is retired. Saving makes a new draft from it.</Banner> : null}

        <div className={k.row} style={{ gap: "var(--s4)", flexWrap: "wrap", alignItems: "flex-start" }}>
          <div style={{ width: 160 }}>
            <Field label="Country code (required)" hint="Two letters, e.g. PT, ES, FR." error={err("countryCode")}>
              <Input placeholder="PT" required value={countryCode} maxLength={2} onChange={(e) => setCountryCode(e.target.value.toUpperCase())} aria-invalid={Boolean(err("countryCode"))} />
            </Field>
          </div>
          <div style={{ width: 260, maxWidth: "100%" }}>
            <Field label="Agency type" hint="Leave as “All agency types” unless this type has its own ranks." error={err("agencyType")}>
              <Select
                value={agencyType ?? ALL_TYPES}
                options={[{ value: ALL_TYPES, label: "All agency types" }, ...agencyTypes]}
                onChange={(e) => {
                  const v = e.target.value;
                  setAgencyType(!v || v === ALL_TYPES ? null : v);
                }}
              />
            </Field>
          </div>
          <div style={{ flex: 1, minWidth: "min(240px, 100%)" }}>
            <Field label="Name (required)" error={err("name")}>
              <Input placeholder="GNR ranks" required value={name} onChange={(e) => setName(e.target.value)} aria-invalid={Boolean(err("name"))} />
            </Field>
          </div>
        </div>

        <Field label="Where these ranks come from" hint="Web pages that list the ranks, one per line." error={sourcesError}>
          <TextArea placeholder="https://…" rows={2} value={sources} onChange={(e) => setSources(e.target.value)} />
        </Field>

        <Stack gap={1}>
          <b>Ranks, highest first</b>
          <p className={k.muted}>
            Type each rank as the agency writes it. Add the English title and other spellings so job titles in either language match. Pick the level that fits the rank.
          </p>
        </Stack>
        {errorLine(err("steps"))}

        <ol className={k.plainList} style={{ listStyle: "none", padding: 0, margin: 0 }}>
          {rows.map((r, i) => (
            <li key={r.key}>
              <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap", alignItems: "flex-start" }}>
                <span className={k.small} style={{ width: 24, paddingTop: 30 }}>{`${i + 1}.`}</span>
                <div style={{ flex: 1, minWidth: "min(180px, 100%)" }}>
                  <Field label="Rank title (required)" error={err(`steps.${i}.rankTitle`)}>
                    <Input placeholder="Tenente-Coronel" required value={r.rankTitle} onChange={(e) => updateRow(r.key, { rankTitle: e.target.value })} />
                  </Field>
                </div>
                <div style={{ flex: 1, minWidth: "min(160px, 100%)" }}>
                  <Field label="English title">
                    <Input placeholder="Lieutenant Colonel" value={r.rankTitleEn} onChange={(e) => updateRow(r.key, { rankTitleEn: e.target.value })} />
                  </Field>
                </div>
                <div style={{ flex: 1, minWidth: "min(160px, 100%)" }}>
                  <Field label="Other spellings" hint="Separate with commas.">
                    <Input placeholder="TCor, Tenente Coronel" value={r.aliases} onChange={(e) => updateRow(r.key, { aliases: e.target.value })} />
                  </Field>
                </div>
                <div style={{ width: 220, maxWidth: "100%" }}>
                  <Field label="Level (required)" hint={r.level ? LEVEL_WORDS[r.level].hint : undefined} error={err(`steps.${i}.level`)}>
                    <Select
                      value={r.level ?? ""}
                      placeholder="Pick a level"
                      options={SENIORITY_LEVELS.map((lv) => ({ value: lv, label: LEVEL_WORDS[lv].label }))}
                      onChange={(e) => {
                        const v = e.target.value;
                        updateRow(r.key, { level: (SENIORITY_LEVELS as readonly string[]).includes(v) ? (v as SeniorityLevel) : null });
                      }}
                    />
                  </Field>
                </div>
                <div className={k.row} style={{ gap: "var(--s1)", paddingTop: 22 }}>
                  <Button variant="text" aria-label={`Move rank ${i + 1} up`} disabled={i === 0} onClick={() => move(i, -1)}>
                    Up
                  </Button>
                  <Button variant="text" aria-label={`Move rank ${i + 1} down`} disabled={i === rows.length - 1} onClick={() => move(i, 1)}>
                    Down
                  </Button>
                  <Button variant="text" aria-label={`Remove rank ${i + 1}`} disabled={rows.length === 1} onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}>
                    Remove
                  </Button>
                </div>
              </div>
            </li>
          ))}
        </ol>
        <div>
          <Button onClick={() => setRows((rs) => [...rs, blankRow()])}>Add rank</Button>
        </div>

        <Field label="Notes">
          <TextArea placeholder="Anything the approver should know" rows={2} value={notes} onChange={(e) => setNotes(e.target.value)} />
        </Field>

        {errorLine(failure ?? undefined)}
        <div className={k.row} style={{ gap: "var(--s3)" }}>
          <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={save}>
            Save as draft
          </Button>
          <Button variant="text" disabled={isPending} onClick={onCancel}>
            Cancel
          </Button>
        </div>
      </Stack>
    </section>
  );
}

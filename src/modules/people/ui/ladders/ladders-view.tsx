"use client";

import { useCallback, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, H2, Stack, kitStyles as k } from "@/shared/kit";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { DoneCard, DoneOr, useDoneItems } from "@/shared/ui/done-card";
import { LEVEL_WORDS } from "@/shared/ui/words";
import type { LadderStatus } from "../../rules";
import { approveLadder, recheckCountryLevels, retireLadder } from "../../server/ladders/actions";
import type { LadderView } from "../../server/ladders/types";
import { LadderEditor, type EditorStart } from "./ladder-editor";

const STATUS_WORDS: Record<LadderStatus, { label: string }> = {
  approved: { label: "In use" },
  draft: { label: "Draft" },
  retired: { label: "Retired" },
};

function ErrorLine({ message }: { message: string }) {
  return (
    <p role="alert" className={k.errorText}>
      {message}
    </p>
  );
}

const ladderId = (l: LadderView) => l.id;

type AgencyTypeOption = { value: string; label: string };

/** Settings › Rank lists: ladders grouped by country, the editor, approve/retire, re-check levels. */
export function LaddersView({
  ladders,
  canApprove,
  agencyTypes,
}: {
  ladders: LadderView[];
  canApprove: boolean;
  agencyTypes: AgencyTypeOption[];
}) {
  const router = useRouter();
  const [editing, setEditing] = useState<EditorStart | null>(null);
  const [editorDone, setEditorDone] = useState<string | null>(null);
  const { rows, markDone, forget } = useDoneItems(ladders, ladderId);
  const typeLabel = useCallback(
    (t: string | null) => (t === null ? "All agency types" : (agencyTypes.find((a) => a.value === t)?.label ?? t)),
    [agencyTypes],
  );

  const countries = new Map<string, { name: string; rows: typeof rows }>();
  for (const r of rows) {
    const c = countries.get(r.item.countryCode) ?? { name: r.item.countryName, rows: [] };
    c.rows.push(r);
    countries.set(r.item.countryCode, c);
  }

  function startEdit(start: EditorStart) {
    setEditorDone(null);
    setEditing(start);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <Stack gap={5}>
      <div className={k.row} style={{ justifyContent: "space-between", gap: "var(--s4)", flexWrap: "wrap" }}>
        <p className={k.muted} style={{ maxWidth: 720 }}>
          Rank lists are typed in by hand for now. Once a list is approved, every job title at agencies in that country gets
          its level from it; titles that match no rank fall back to a guess from the job title.
        </p>
        {!editing ? (
          <Button variant="primary" onClick={() => startEdit({ ladder: null })}>
            New rank list
          </Button>
        ) : null}
      </div>

      {editorDone ? <DoneCard message={editorDone} onGone={() => setEditorDone(null)} /> : null}
      {editing ? (
        <LadderEditor
          key={editing.ladder?.id ?? "new"}
          start={editing}
          agencyTypes={agencyTypes}
          onCancel={() => setEditing(null)}
          onSaved={(message) => {
            setEditing(null);
            setEditorDone(message);
            router.refresh();
          }}
        />
      ) : null}

      {countries.size === 0 && !editing ? (
        <EmptyState title="No rank lists yet">Add the ranks for a country so job titles there get the right level.</EmptyState>
      ) : (
        [...countries.entries()].map(([code, c]) => (
          <CountryCard
            key={code}
            code={code}
            name={c.name}
            rows={c.rows}
            canApprove={canApprove}
            typeLabel={typeLabel}
            onEdit={(l) => startEdit({ ladder: l })}
            onDone={(l, message) => {
              markDone(l, message);
              router.refresh();
            }}
            onGone={forget}
          />
        ))
      )}
    </Stack>
  );
}

function CountryCard({
  code,
  name,
  rows,
  canApprove,
  typeLabel,
  onEdit,
  onDone,
  onGone,
}: {
  code: string;
  name: string;
  rows: { id: string; item: LadderView; done: string | null }[];
  canApprove: boolean;
  typeLabel: (t: string | null) => string;
  onEdit: (l: LadderView) => void;
  onDone: (l: LadderView, message: string) => void;
  onGone: (id: string) => void;
}) {
  const [recheck, setRecheck] = useState<{ ok: boolean; message: string } | null>(null);
  const [isPending, startTransition] = useTransition();
  const hasApproved = rows.some((r) => r.item.status === "approved");

  function runRecheck() {
    setRecheck(null);
    startTransition(async () => {
      try {
        setRecheck(await recheckCountryLevels(code));
      } catch {
        setRecheck({ ok: false, message: "Levels could not be re-checked just now. Try again." });
      }
    });
  }

  return (
    <section className={k.sectionBlock}>
      <Stack gap={3}>
        <div className={k.row} style={{ justifyContent: "space-between", gap: "var(--s4)", flexWrap: "wrap" }}>
          <H2>{name}</H2>
          <Button disabled={isPending} aria-busy={isPending} onClick={runRecheck}>
            Re-check all levels
          </Button>
        </div>
        {!hasApproved ? <p className={k.muted}>No rank list in use here yet, so levels are guessed from job titles.</p> : null}
        {recheck ? recheck.ok ? <DoneCard message={recheck.message} onGone={() => setRecheck(null)} /> : <ErrorLine message={recheck.message} /> : null}
        <ul className={k.plainList}>
          {rows.map((row) => (
            <li key={row.id}>
              <DoneOr row={row} onGone={onGone}>
                <LadderRow ladder={row.item} canApprove={canApprove} typeLabel={typeLabel} onEdit={onEdit} onDone={onDone} />
              </DoneOr>
            </li>
          ))}
        </ul>
      </Stack>
    </section>
  );
}

function LadderRow({
  ladder,
  canApprove,
  typeLabel,
  onEdit,
  onDone,
}: {
  ladder: LadderView;
  canApprove: boolean;
  typeLabel: (t: string | null) => string;
  onEdit: (l: LadderView) => void;
  onDone: (l: LadderView, message: string) => void;
}) {
  const [error, setError] = useState<string | null>(null);
  const [retiring, setRetiring] = useState(false);
  const [showRanks, setShowRanks] = useState(false);
  const [isPending, startTransition] = useTransition();
  const status = STATUS_WORDS[ladder.status];

  function run(action: () => Promise<{ ok: boolean; message: string }>, fallback: string) {
    setError(null);
    startTransition(async () => {
      try {
        const result = await action();
        if (result.ok) {
          setRetiring(false);
          onDone(ladder, result.message);
        } else setError(result.message);
      } catch {
        setError(fallback);
      }
    });
  }

  return (
    <Stack gap={2}>
      <div className={k.row} style={{ justifyContent: "space-between", alignItems: "flex-start", gap: "var(--s4)", flexWrap: "wrap" }}>
        <Stack gap={1}>
          <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
            <b>{ladder.name}</b>
            <span className={k.small}>{status.label}</span>
          </div>
          <span className={k.small}>
            {[
              typeLabel(ladder.agencyType),
              ladder.steps.length === 1 ? "1 rank" : `${ladder.steps.length} ranks`,
              ladder.approvedOn && ladder.status === "approved" ? `approved ${ladder.approvedOn}` : `updated ${ladder.updatedOn}`,
            ].join(" · ")}
          </span>
        </Stack>
        <div className={k.row} style={{ gap: "var(--s2)", flexWrap: "wrap" }}>
          <Button variant="text" aria-expanded={showRanks} onClick={() => setShowRanks((v) => !v)}>
            {showRanks ? "Hide ranks" : "Show ranks"}
          </Button>
          <Button variant="text" disabled={isPending} onClick={() => onEdit(ladder)}>
            {ladder.status === "draft" ? "Edit" : "Edit as new draft"}
          </Button>
          {canApprove && ladder.status === "draft" ? (
            <Button disabled={isPending} onClick={() => run(() => approveLadder(ladder.id), "The rank list could not be approved. Try again.")}>
              Approve
            </Button>
          ) : null}
          {canApprove && ladder.status !== "retired" ? (
            <Button variant="text" disabled={isPending} onClick={() => setRetiring(true)}>
              Retire
            </Button>
          ) : null}
        </div>
      </div>

      {showRanks ? (
        <ol className={k.stack} style={{ gap: "var(--s1)", margin: 0, paddingLeft: "var(--s5)" }}>
          {ladder.steps.map((s) => (
            <li key={s.id}>
              <b>{s.rankTitle}</b>
              {s.rankTitleEn ? <span className={k.muted}>{` ${s.rankTitleEn}`}</span> : null}
              <span className={k.small}>{` · ${LEVEL_WORDS[s.level].label}`}</span>
              {s.aliases.length > 0 ? <span className={k.small}>{` · also: ${s.aliases.join(", ")}`}</span> : null}
            </li>
          ))}
        </ol>
      ) : null}
      {showRanks && ladder.sources.length > 0 ? (
        <p className={k.small}>
          {"Sources: "}
          {ladder.sources.map((u, i) => (
            <span key={u}>
              {i > 0 ? ", " : ""}
              <a href={u} target="_blank" rel="noopener noreferrer">
                {hostOf(u)}
              </a>
            </span>
          ))}
        </p>
      ) : null}

      {error ? <ErrorLine message={error} /> : null}

      <ConfirmWithReasonModal
        isOpen={retiring}
        title={`Retire “${ladder.name}”?`}
        subtitle="Jobs in this country stop getting their level from it. Levels set by hand stay."
        reasonLabel="Why retire it?"
        confirmText="Retire rank list"
        isLoading={isPending}
        onConfirm={(reason) => run(() => retireLadder(ladder.id, reason), "The rank list could not be retired. Try again.")}
        onDismiss={() => setRetiring(false)}
      />
    </Stack>
  );
}

function hostOf(url: string): string {
  try {
    return new URL(url).hostname;
  } catch {
    return url;
  }
}

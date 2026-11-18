"use client";

import { useEffect, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, EmptyState, PageHeader } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { SetByLine } from "@/shared/ui/set-by-line";
import { BRIEF_WORDS } from "@/shared/ui/words";
import { BRIEF_QUESTIONS, PATH_TYPES, type BriefQuestionKey, type PathType } from "../rules/vocab";
import { archiveBriefAction, createBriefAction, setBriefDraftAction, setBriefReadyAction, updateBriefAction } from "../server/actions";
import type { AccountBriefView, BriefActionResult, BriefDetail, BriefListRow } from "../server/types";
import c from "./briefs.module.css";

function useBriefAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<BriefActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<BriefActionResult>, after?: (r: BriefActionResult) => void) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
      after?.(r);
    });
  };
  return { run, isPending, message };
}
const Message = ({ m }: { m: BriefActionResult | null }) =>
  m ? (
    <p className={`${k.small} ${m.ok ? c.ok : c.bad}`} role={m.ok ? "status" : "alert"}>
      {m.message}
    </p>
  ) : null;

/** `/briefs`: the list; `?create=<leadId>` creates one for that lead first. */
export function BriefsListView({ rows, createForLead }: { rows: BriefListRow[]; createForLead: string | null }) {
  const { run, isPending, message } = useBriefAction();
  const router = useRouter();
  const startedFor = useRef<string | null>(null);
  useEffect(() => {
    // Creating the brief is a side effect on the server, started once per lead id from the URL.
    if (!createForLead || startedFor.current === createForLead) return;
    startedFor.current = createForLead;
    run(
      () => createBriefAction({ leadId: createForLead }),
      (r) => {
        if (r.ok && r.briefId) router.replace(`/briefs/${r.briefId}`);
      },
    );
  }, [createForLead, run, router]);
  return (
    <div className={c.stack} style={{ gap: "var(--s4)" }}>
      <PageHeader
        eyebrow="Hand-off"
        title={
          <>
            Champion Briefs
            <span className={k.muted}>{` ${rows.filter((r) => r.status !== "archived").length.toLocaleString("en-GB")}`}</span>
          </>
        }
        description="One per qualified lead: five answers written by a person from the accepted facts, frozen at Ready with the facts it cites. This is the pack sales gets."
      />
      {isPending && <span className={k.small}>Creating the brief from the accepted facts…</span>}
      <Message m={message} />
      {rows.length === 0 ? (
        <EmptyState title="No brief yet">Qualify a lead on the Leads page, then write its Champion Brief.</EmptyState>
      ) : (
        <SectionCard title="Briefs" about="Newest first.">
          <div>
            {rows.map((r) => (
              <div key={r.id} className={c.row}>
                <div className={c.wrap}>
                  <AppLink href={`/briefs/${r.id}`}>{`${r.championName}, ${r.accountName}`}</AppLink>
                  <span className={k.small}>{BRIEF_WORDS.status[r.status]}</span>
                  {r.stale && <span className={`${k.small} ${c.warn}`}>Stale</span>}
                </div>
                <span className={k.small}>
                  {`Owner ${r.ownerName ?? "—"}, next: ${r.nextAction ?? "—"}${r.dueDate ? ` by ${r.dueDate}` : ""}, updated ${r.updatedOn}`}
                </span>
              </div>
            ))}
          </div>
        </SectionCard>
      )}
    </div>
  );
}

/** `/briefs/[id]`: the editor, the readiness checklist and the Appendix A view. */
export function BriefEditorView({ b }: { b: BriefDetail }) {
  const { run, isPending, message } = useBriefAction();
  const [answers, setAnswers] = useState<Record<BriefQuestionKey, string>>(Object.fromEntries(BRIEF_QUESTIONS.map((q) => [q.key, b.answers[q.key] ?? ""])) as Record<BriefQuestionKey, string>);
  const [pathType, setPathType] = useState<PathType | null>(b.pathType);
  const [owner, setOwner] = useState<string | null>(b.ownerUserId);
  const [nextAction, setNextAction] = useState(b.nextAction ?? "");
  const [dueDate, setDueDate] = useState(b.dueDate ?? "");
  const editable = b.status === "draft";
  const save = () => run(() => updateBriefAction({ briefId: b.id, answers, pathType, ownerUserId: owner, nextAction, dueDate: dueDate || null, triggerClaimId: b.triggerClaimId }));
  return (
    <div className={c.stack} style={{ gap: "var(--s4)" }}>
      <div className={c.stack} style={{ gap: "var(--s2)" }}>
        <span className={k.small}>
          <AppLink href="/briefs" size="small">
            All briefs
          </AppLink>
        </span>
        <h1 className={k.headline}>{`${b.champion.name}, ${b.account.name}`}</h1>
        <div className={c.wrap}>
          <span style={{ fontWeight: 500 }}>{BRIEF_WORDS.status[b.status]}</span>
          {b.stale && <span className={c.warn}>Stale: a cited fact changed since Ready</span>}
        </div>
        <div className={c.wrap}>
          <AppLink href={`/accounts/${b.account.id}`} size="small">
            {b.account.name}
          </AppLink>
          <AppLink href={`/people/${b.champion.personId}`} size="small">
            {b.champion.name}
          </AppLink>
          <AppLink href="/leads" size="small">
            The lead
          </AppLink>
        </div>
        {b.status === "ready" && <SetByLine who={b.readyBy} when={b.readyOn} />}
      </div>

      <SectionCard title="Five questions" about="Pre-filled from the accepted facts. Every answer is yours; the facts it cites are frozen when you mark it Ready.">
        <div className={c.stack} style={{ gap: "var(--s4)" }}>
          {BRIEF_QUESTIONS.map((q, i) => (
            <label key={q.key} className={k.field}>
              <span className={k.small}>{`${i + 1}. ${q.label}`}</span>
              <textarea
                className={k.control}
                value={answers[q.key]}
                disabled={!editable}
                onChange={(e) => setAnswers((a) => ({ ...a, [q.key]: e.target.value }))}
                rows={5}
                maxLength={4000}
              />
            </label>
          ))}
          <div className={c.fields}>
            <label className={k.field}>
              <span className={k.small}>Path type</span>
              <select className={k.control} value={pathType ?? ""} disabled={!editable} onChange={(e) => setPathType((e.target.value as PathType) || null)}>
                <option value="">Choose…</option>
                {PATH_TYPES.map((p) => (
                  <option key={p} value={p}>
                    {BRIEF_WORDS.pathType[p]}
                  </option>
                ))}
              </select>
            </label>
            <label className={k.field}>
              <span className={k.small}>Owner</span>
              <select className={k.control} value={owner ?? ""} disabled={!editable} onChange={(e) => setOwner(e.target.value || null)}>
                <option value="">Choose…</option>
                {b.owners.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.title}
                  </option>
                ))}
              </select>
            </label>
            <label className={`${k.field} ${c.wide}`}>
              <span className={k.small}>Next action</span>
              <input className={k.control} value={nextAction} disabled={!editable} onChange={(e) => setNextAction(e.target.value)} maxLength={500} />
            </label>
            <label className={k.field}>
              <span className={k.small}>Due date (YYYY-MM-DD)</span>
              <input className={k.control} value={dueDate} disabled={!editable} onChange={(e) => setDueDate(e.target.value)} placeholder="2026-11-15" />
            </label>
          </div>
          <div className={c.wrap}>
            {editable && (
              <Button variant="primary" disabled={isPending} aria-busy={isPending} onClick={save}>
                Save
              </Button>
            )}
            {editable && b.canReady && (
              <Button
                variant="secondary"
                disabled={isPending || !b.readiness.ready}
                onClick={() => run(() => setBriefReadyAction({ briefId: b.id, citedClaimIds: b.suggestedCitedClaimIds }))}
              >
                Mark Ready
              </Button>
            )}
            {b.status === "ready" && b.canReady && (
              <Button variant="secondary" disabled={isPending} onClick={() => run(() => setBriefDraftAction({ briefId: b.id }))}>
                Back to draft
              </Button>
            )}
            {b.status !== "archived" && (
              <Button variant="text" disabled={isPending} onClick={() => run(() => archiveBriefAction({ briefId: b.id }))}>
                Archive
              </Button>
            )}
          </div>
          <Message m={message} />
        </div>
      </SectionCard>

      <SectionCard title="Ready?" about="Everything a Ready brief needs. The database checks the same things when you mark it.">
        {b.readiness.ready ? (
          <span className={c.ok}>Everything is in place.</span>
        ) : (
          <ul className={c.stack} style={{ gap: 4, margin: 0, paddingLeft: "var(--s5)" }}>
            {b.readiness.problems.map((p) => (
              <li key={p.code}>{p.message}</li>
            ))}
          </ul>
        )}
      </SectionCard>

      <SectionCard title="The pack" about="Appendix A as sales receives it. Copy it out.">
        <div className={c.pack}>
          <pre>{b.markdown}</pre>
        </div>
      </SectionCard>
    </div>
  );
}

/** Account page › Account Brief: cited bullets from accepted facts, never a fact itself. */
export function AccountBriefCard({ brief }: { brief: AccountBriefView }) {
  if (brief.bullets.length === 0) {
    return <span className={k.muted}>Nothing to summarise yet: the brief is built only from accepted facts.</span>;
  }
  return (
    <div className={c.stack} style={{ gap: "var(--s2)" }}>
      {brief.bullets.map((x, i) => (
        <div key={i} style={{ display: "flex", gap: "var(--s2)", minWidth: 0, alignItems: "baseline" }}>
          <span className={x.kind === "warning" ? c.warn : undefined}>{`• ${x.text}`}</span>
          <span className={k.small}>
            <AppLink href={`/claims/${x.claimIds[0] ?? ""}`} size="xsmall">
              {x.claimIds.length === 1 ? "fact" : `${x.claimIds.length} facts`}
            </AppLink>
          </span>
        </div>
      ))}
      <span className={k.small}>{`A suggestion from ${brief.factsUsed} accepted fact${brief.factsUsed === 1 ? "" : "s"}; nothing here is saved as fact.`}</span>
    </div>
  );
}

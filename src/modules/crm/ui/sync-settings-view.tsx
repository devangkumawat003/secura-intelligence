"use client";

import { type ReactNode, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, Disclosure, Field, H3, KeyFields, Select, Stack, kitStyles as k } from "@/shared/kit";
import { SetByLine } from "@/shared/ui/set-by-line";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";
import { SUPPRESS_POLICIES, SUPPRESS_POLICY_WORDS, suppressPolicySchema } from "../rules/suppression-policy";
import { recheckWarmPathsAction, setCrmPolicyAction, setCrmSyncSwitchAction, syncNowAction } from "../server/actions";
import type { CrmActionResult, CrmSyncStatus } from "../server/types";

const RUN_WORDS = { running: "Running", succeeded: "Succeeded", failed: "Failed", skipped: "Skipped" } as const;

function useSettingsAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<CrmActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<CrmActionResult>) => {
    setMessage(null);
    start(async () => {
      const r = await call();
      setMessage(r);
      if (r.ok) router.refresh();
    });
  };
  return { run, isPending, message };
}

function Message({ m }: { m: CrmActionResult | null }) {
  if (!m) return null;
  return (
    <p role={m.ok ? "status" : "alert"} className={m.ok ? k.small : k.errorText}>
      {m.message}
    </p>
  );
}

/** An on/off switch: a native checkbox with role="switch" and its own label. */
function Switch({ label, checked, disabled, onChange, children }: { label: string; checked: boolean; disabled: boolean; onChange: (on: boolean) => void; children?: ReactNode }) {
  return (
    <label className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)", alignItems: "flex-start" }}>
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 18, height: 18, marginTop: 2, accentColor: "var(--ink)", flexShrink: 0 }}
      />
      {children}
    </label>
  );
}

const num = (n: number) => <span className={k.num}>{n.toLocaleString("en-GB")}</span>;

function SystemBlock({ status }: { status: CrmSyncStatus }) {
  const { run, isPending, message } = useSettingsAction();
  const c = status.counts;
  const policyWords = SUPPRESS_POLICY_WORDS[status.policy];
  const configured = status.mode !== "off";
  return (
    <section className={k.sectionBlock}>
      <Stack gap={4}>
        <div className={k.row} style={{ justifyContent: "space-between", alignItems: "flex-start", gap: "var(--s4)", flexWrap: "wrap" }}>
          <Stack gap={1}>
            <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
              <H3>{status.label}</H3>
              <span className={k.small}>{configured ? S.readOnly : S.syncOff}</span>
            </div>
            <span className={k.small}>
              {`${S.lastSynced}: ${status.lastRun ? `${status.lastRun.finishedAt ?? status.lastRun.startedAt} · ${RUN_WORDS[status.lastRun.status]}` : S.never}`}
            </span>
            {status.lastRun?.error ? <span className={k.errorText}>{status.lastRun.error}</span> : null}
          </Stack>
          {configured ? (
            <div className={k.row} style={{ gap: "var(--s4)", flexWrap: "wrap" }}>
              <Switch
                label={`${status.label}: ${S.syncEnabled}`}
                checked={status.enabled}
                disabled={isPending || !status.canManage}
                onChange={(enabled) => run(() => setCrmSyncSwitchAction({ system: status.system, enabled }))}
              >
                <span>{S.syncEnabled}</span>
              </Switch>
              {status.canManage ? (
                <Button disabled={isPending || !status.enabled} onClick={() => run(() => syncNowAction({ system: status.system }))}>
                  {S.syncNow}
                </Button>
              ) : null}
            </div>
          ) : null}
        </div>
        {status.switchChangedBy ? <span className={k.small}>{S.changedBy(status.switchChangedBy, status.switchChangedOn)}</span> : null}

        <Stack gap={2}>
          <b>{S.syncedRecords}</b>
          <KeyFields
            fields={[
              { label: S.customers, value: num(c.customers) },
              { label: S.partners, value: num(c.partners) },
              { label: S.prospects, value: num(c.prospects) },
              { label: S.contacts, value: num(c.contacts) },
            ]}
          />
          <b>{S.matching}</b>
          <KeyFields
            fields={[
              { label: S.matched, value: num(c.matched) },
              { label: S.needsReview, value: num(c.candidates) },
              { label: S.unmatched, value: num(c.unmatched) },
            ]}
          />
        </Stack>

        <Stack gap={2}>
          <b>{S.excludeFromLeads}</b>
          {status.canManage ? (
            <div style={{ maxWidth: 380 }}>
              <Field label={S.excludeLabel} hint={policyWords.hint}>
                <Select
                  value={status.policy}
                  disabled={isPending}
                  options={SUPPRESS_POLICIES.map((p) => ({ value: p, label: SUPPRESS_POLICY_WORDS[p].label }))}
                  onChange={(e) => {
                    const p = suppressPolicySchema.safeParse(e.target.value);
                    if (p.success && p.data !== status.policy) {
                      run(() => setCrmPolicyAction({ system: status.system, policy: p.data, hideByDefault: status.hideByDefault }));
                    }
                  }}
                />
              </Field>
            </div>
          ) : (
            <Stack gap={1}>
              <span>{policyWords.label}</span>
              <span className={k.small}>{policyWords.hint}</span>
            </Stack>
          )}
          <Switch
            label={`${status.label}: ${S.hideFromLists}`}
            checked={status.hideByDefault}
            disabled={isPending || !status.canManage}
            onChange={(hideByDefault) => run(() => setCrmPolicyAction({ system: status.system, policy: status.policy, hideByDefault }))}
          >
            <span className={k.stack} style={{ gap: "var(--s1)" }}>
              <span>{S.hideFromLists}</span>
              <span className={k.small}>{S.hideFromListsHint(status.label)}</span>
            </span>
          </Switch>
          <SetByLine who={status.policyChangedBy} when={status.policyChangedOn} />
        </Stack>
        <Message m={message} />
      </Stack>
    </section>
  );
}

/** Settings › Integrations › CRM: one section per CRM, then Recalculate warm introductions. */
export function CrmSyncSettingsView({ statuses }: { statuses: CrmSyncStatus[] }) {
  const { run, isPending, message } = useSettingsAction();
  return (
    <Stack gap={4}>
      <Disclosure summary={S.howItWorks}>{S.howItWorksBody}</Disclosure>
      {statuses.map((s) => (
        <SystemBlock key={s.system} status={s} />
      ))}
      <div className={k.row} style={{ gap: "var(--s3)", flexWrap: "wrap" }}>
        <Button variant="text" disabled={isPending} onClick={() => run(recheckWarmPathsAction)}>
          {S.recalcWarmIntros}
        </Button>
        <span className={k.small}>{S.recalcWarmIntrosHint}</span>
      </div>
      <Message m={message} />
    </Stack>
  );
}

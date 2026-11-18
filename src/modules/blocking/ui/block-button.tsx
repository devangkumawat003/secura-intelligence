"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, ControlledModal } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { DoneCard } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_REASON_WORDS, BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS } from "@/shared/ui/words";
import { targetLabel, type ActiveBlock, type BlockTarget } from "../rules/target";
import { BLOCK_REASONS, blockedByLine, type BlockReason, type BlockStrength } from "../rules/vocab";
import { blockAction, getActiveBlockAction, unblockAction } from "../server/actions";
import b from "./blocking.module.css";

export type { ActiveBlock, BlockTarget } from "../rules/target";

type Size = "small" | "medium";

/** "Blocked" / "Never" in plain words, with who/when/why on hover. */
export function BlockChip({ block }: { block: NonNullable<ActiveBlock>; size?: Size }) {
  const word = BLOCK_STRENGTH_WORDS[block.strength];
  const line = blockedByLine({ blockedByName: block.blockedByName ?? null, blockedAt: block.blockedAt ?? null, reason: block.reason ?? null });
  return (
    <span
      className={block.strength === "never" ? b.danger : undefined}
      style={{ fontWeight: 500 }}
      title={`${line.charAt(0).toUpperCase()}${line.slice(1)}. ${word.hint}`}
    >
      {word.label}
    </span>
  );
}

/** Small modal: required reason + optional note, then Block / Never. */
function BlockModal({
  isOpen,
  target,
  strength,
  initialReason,
  isLoading,
  error,
  onConfirm,
  onDismiss,
}: {
  isOpen: boolean;
  target: BlockTarget;
  strength: BlockStrength;
  initialReason: BlockReason | null;
  isLoading: boolean;
  error: string | null;
  onConfirm: (reason: BlockReason, note: string) => void;
  onDismiss: () => void;
}) {
  const [reason, setReason] = useState<BlockReason | null>(initialReason);
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const word = BLOCK_STRENGTH_WORDS[strength];
  const label = targetLabel(target);
  const title = strength === "never" ? `Never show “${label}” again?` : `Block “${label}”?`;

  return (
    <ControlledModal
      isOpen={isOpen}
      onDismiss={onDismiss}
      title={title}
      description={`${BLOCK_TARGET_WORDS[target.kind]}: ${word.hint}`}
      footer={
        <>
          <Button variant="text" onClick={onDismiss} disabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            disabled={isLoading}
            aria-busy={isLoading}
            onClick={() => {
              setTouched(true);
              if (reason) onConfirm(reason, note.trim());
            }}
          >
            {word.action}
          </Button>
        </>
      }
    >
      <label className={k.field}>
        <span className={k.small}>Why? (required)</span>
        <select
          className={k.control}
          required
          value={reason ?? ""}
          aria-invalid={touched && !reason ? true : undefined}
          onChange={(e) => {
            const v = BLOCK_REASONS.find((r) => r === e.target.value);
            setReason(v ?? null);
          }}
        >
          <option value="">Pick a reason</option>
          {BLOCK_REASONS.map((r) => (
            <option key={r} value={r}>
              {BLOCK_REASON_WORDS[r]}
            </option>
          ))}
        </select>
        {touched && !reason ? <span className={k.errorText}>Pick a reason.</span> : null}
      </label>
      <label className={k.field}>
        <span className={k.small}>Note (optional)</span>
        <textarea className={k.control} value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={500} />
      </label>
      {error && (
        <p className={k.errorText} role="alert">
          {error}
        </p>
      )}
    </ControlledModal>
  );
}

/**
 * "Block" / "Never" menu for a person, organisation, name spelling or
 * website, plus the current state chip and Unblock (owner decision 6).
 * `current` = the page's own reading of the active block; leave it out
 * (undefined) and the button looks it up itself.
 */
export function BlockButton({ target, current, size = "small" }: { target: BlockTarget; current?: ActiveBlock; size?: Size }) {
  const router = useRouter();
  const [loaded, setLoaded] = useState<ActiveBlock | undefined>(undefined);
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState<BlockStrength | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const [menuOpen, setMenuOpen] = useState(false);
  const selfLoading = current === undefined;
  const targetKey = JSON.stringify(target);

  useEffect(() => {
    if (!selfLoading) return;
    let live = true;
    void getActiveBlockAction(JSON.parse(targetKey) as BlockTarget).then((r) => {
      if (live && r.ok) setLoaded(r.block);
    });
    return () => {
      live = false;
    };
  }, [selfLoading, targetKey, version]);

  const block: ActiveBlock | undefined = selfLoading ? loaded : current;

  function after(message: string) {
    setModal(null);
    setError(null);
    setDone(message);
    setVersion((v) => v + 1);
    requestNavCountsRefresh();
    router.refresh();
  }

  function confirm(strength: BlockStrength, reason: BlockReason, note: string) {
    setError(null);
    startTransition(async () => {
      const r = await blockAction({ target, strength, reason, note: note || undefined });
      if (r.ok) after(r.message);
      else setError(r.message);
    });
  }

  function unblock(blockId: string) {
    setError(null);
    startTransition(async () => {
      const r = await unblockAction({ blockId });
      if (r.ok) after(r.message);
      else setError(r.message);
    });
  }

  if (done) {
    return (
      <div style={{ maxWidth: 480 }}>
        <DoneCard message={done} onGone={() => setDone(null)} />
      </div>
    );
  }
  if (block === undefined) return null; // still looking it up

  const reasonOf = (bl: ActiveBlock) => BLOCK_REASONS.find((r) => r === bl?.reason) ?? null;

  return (
    <div className={b.stack}>
      {block ? (
        <div className={b.wrap}>
          <BlockChip block={block} size={size} />
          <Button variant="text" disabled={isPending} onClick={() => setModal(block.strength === "never" ? "block" : "never")}>
            {block.strength === "never" ? "Change to Block" : "Change to Never"}
          </Button>
          <Button variant="text" disabled={isPending} aria-busy={isPending} onClick={() => unblock(block.blockId)}>
            Unblock
          </Button>
        </div>
      ) : (
        <div
          className={b.menuWrap}
          onKeyDown={(e) => {
            if (e.key === "Escape") setMenuOpen(false);
          }}
          onBlur={(e) => {
            if (!e.currentTarget.contains(e.relatedTarget as Node | null)) setMenuOpen(false);
          }}
        >
          <Button variant="secondary" aria-haspopup="menu" aria-expanded={menuOpen} disabled={isPending} onClick={() => setMenuOpen((v) => !v)}>
            Block
          </Button>
          {menuOpen ? (
            <div className={b.menu} role="menu">
              {(["block", "never"] as const).map((s) => (
                <button
                  key={s}
                  type="button"
                  role="menuitem"
                  className={`${b.menuItem} ${s === "never" ? b.danger : ""}`}
                  onClick={() => {
                    setMenuOpen(false);
                    setModal(s);
                  }}
                >
                  <span>{BLOCK_STRENGTH_WORDS[s].action}</span>
                  <span className={k.small}>{BLOCK_STRENGTH_WORDS[s].hint}</span>
                </button>
              ))}
            </div>
          ) : null}
        </div>
      )}
      {error && !modal && <span className={k.errorText}>{error}</span>}
      {modal && (
        <BlockModal
          key={modal}
          isOpen
          target={target}
          strength={modal}
          initialReason={block ? reasonOf(block) : null}
          isLoading={isPending}
          error={error}
          onConfirm={(reason, note) => confirm(modal, reason, note)}
          onDismiss={() => {
            setModal(null);
            setError(null);
          }}
        />
      )}
    </div>
  );
}

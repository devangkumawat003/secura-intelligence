"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  ClipboardIcon,
  Collapsible,
  CollapsibleBody,
  CollapsibleLink,
  DatePicker,
  Divider,
  EmptyState,
  FileUpload,
  Link,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Radio,
  RadioGroup,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { KeyFigure } from "@/shared/ui/key-figure";
import { SectionCard } from "@/shared/ui/section-card";
import { SelectField } from "@/shared/ui/select-field";
import { LoadingBlock } from "@/shared/ui/loading";
import { BID_WORDS, TENDER_WORDS } from "@/shared/ui/words";
import { BID_DOC_MAX_BYTES } from "../rules/doc-type";
import { BID_MOVES, BID_REASONS, isClosed, needsCloser, needsReason, type BidReason, type BidStage } from "../rules/stage";
import { advanceBidAction, bidDocumentLinkAction, listBidDocumentsAction, saveBidDetailsAction, uploadBidDocumentAction } from "../server/actions";
import type { BidActionResult, BidBoard, BidDocumentView, BidView } from "../server/types";

const W = BID_WORDS;
const STAGE_COLOR: Record<BidStage, "neutral" | "information" | "notice" | "positive" | "negative" | "primary"> = {
  undecided: "notice",
  no_bid: "neutral",
  bid: "information",
  preparing: "information",
  submitted: "primary",
  won: "positive",
  lost: "negative",
  withdrawn: "neutral",
};

const formatDate = (iso: string | null) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;
const formatMoney = (amount: number | null, currency: string | null) => {
  if (amount === null) return null;
  try {
    return new Intl.NumberFormat("en-GB", { style: currency ? "currency" : "decimal", currency: currency ?? undefined, maximumFractionDigits: 0 }).format(amount);
  } catch {
    return `${amount} ${currency ?? ""}`.trim();
  }
};

function useBidAction() {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<BidActionResult | null>(null);
  const router = useRouter();
  const run = (call: () => Promise<BidActionResult>, after?: (r: BidActionResult) => void) => {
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

const Message = ({ m }: { m: BidActionResult | null }) =>
  m ? <Alert color={m.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={m.message} /> : null;

function ReasonModal({ bid, to, onClose }: { bid: BidView; to: BidStage; onClose: () => void }) {
  const { run, isPending, message } = useBidAction();
  const [reason, setReason] = useState<BidReason>("not_a_fit");
  const [note, setNote] = useState("");
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel={W.stages[to]}>
      <ModalHeader title={`${W.stages[to]}: ${bid.title}`} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <SelectField label={W.reasonLabel[to as keyof typeof W.reasonLabel] ?? W.reasonLabel.no_bid} value={reason} onChange={(v) => setReason(v as BidReason)} items={BID_REASONS.map((r) => ({ value: r, title: W.reasons[r] }))} />
          <TextArea label={W.note} necessityIndicator={reason === "other" ? "required" : "optional"} value={note} onChange={({ value }) => setNote(value ?? "")} numberOfLines={2} maxCharacters={1000} />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {W.cancel}
          </Button>
          <Button icon={ACTION_ICONS.save} variant="primary" isLoading={isPending} onClick={() => run(() => advanceBidAction({ bidId: bid.id, stage: to, reason, note: note || undefined }), (r) => r.ok && onClose())}>
            {W.save}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

const dayOf = (iso: string | null) => (iso ? new Date(iso) : null);
const isoDay = (d: Date | null) => (d ? `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}` : "");

function DetailsModal({ bid, users, onClose }: { bid: BidView; users: BidBoard["users"]; onClose: () => void }) {
  const { run, isPending, message } = useBidAction();
  const [ownerId, setOwnerId] = useState(bid.ownerId ?? "");
  const [bidder, setBidder] = useState<"" | "secura" | "partner">(bid.bidder ?? "");
  const [partnerName, setPartnerName] = useState(bid.partnerName ?? "");
  const [qa, setQa] = useState<Date | null>(dayOf(bid.qaDeadline));
  const [due, setDue] = useState<Date | null>(dayOf(bid.submissionDeadline));
  const [amount, setAmount] = useState(bid.bidAmount !== null ? String(bid.bidAmount) : "");
  const [currency, setCurrency] = useState(bid.bidCurrency ?? "");
  const [note, setNote] = useState(bid.note ?? "");
  const amountNumber = amount.trim() === "" ? null : Number(amount.replace(/[\s,]/g, ""));
  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={W.editTitle(bid.title)}>
      <ModalHeader title={W.editTitle(bid.title)} subtitle={W.editSubtitle} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <SelectField label={W.owner} value={ownerId || "none"} onChange={(v) => setOwnerId(v === "none" ? "" : v)} items={[{ value: "none", title: W.noOwner }, ...users.map((u) => ({ value: u.id, title: u.name }))]} />
          <RadioGroup label={W.bidder} value={bidder} onChange={({ value }) => setBidder(value as typeof bidder)}>
            <Radio value="secura">{W.bidders.secura}</Radio>
            <Radio value="partner">{W.bidders.partner}</Radio>
          </RadioGroup>
          {bidder === "partner" && <TextInput label={W.partner} value={partnerName} onChange={({ value }) => setPartnerName(value ?? "")} necessityIndicator="required" />}
          <Box display="flex" gap="spacing.4" flexWrap="wrap">
            <Box flex="1" minWidth="200px">
              <DatePicker label={W.clarificationDeadline} selectionType="single" value={qa} onChange={(d) => setQa(d instanceof Date ? d : null)} />
            </Box>
            <Box flex="1" minWidth="200px">
              <DatePicker label={W.submissionDeadline} selectionType="single" value={due} onChange={(d) => setDue(d instanceof Date ? d : null)} />
            </Box>
          </Box>
          <Box display="flex" gap="spacing.4" flexWrap="wrap">
            <Box flex="2" minWidth="200px">
              <TextInput label={W.bidAmount} value={amount} onChange={({ value }) => setAmount(value ?? "")} type="number" />
            </Box>
            <Box flex="1" minWidth="120px">
              <TextInput label={W.currency} value={currency} onChange={({ value }) => setCurrency((value ?? "").toUpperCase())} placeholder="NOK" maxCharacters={3} />
            </Box>
          </Box>
          <TextArea label={W.note} value={note} onChange={({ value }) => setNote(value ?? "")} numberOfLines={3} maxCharacters={1000} />
          <Message m={message} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {W.cancel}
          </Button>
          <Button icon={ACTION_ICONS.save}
            variant="primary"
            isLoading={isPending}
            isDisabled={amountNumber !== null && Number.isNaN(amountNumber)}
            onClick={() =>
              run(
                () =>
                  saveBidDetailsAction({
                    bidId: bid.id,
                    ownerId: ownerId || null,
                    bidder: bidder || null,
                    partnerName,
                    qaDeadline: isoDay(qa),
                    submissionDeadline: isoDay(due),
                    bidAmount: amountNumber,
                    bidCurrency: currency,
                    note,
                  }),
                (r) => r.ok && onClose(),
              )
            }
          >
            {W.save}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

function Documents({ bid }: { bid: BidView }) {
  const [docs, setDocs] = useState<BidDocumentView[] | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const { run, isPending, message } = useBidAction();
  const load = () => {
    void listBidDocumentsAction({ bidId: bid.id }).then(setDocs);
  };
  return (
    <Collapsible onExpandChange={({ isExpanded }) => isExpanded && docs === null && load()}>
      <CollapsibleLink>{`${W.files} (${bid.documentCount})`}</CollapsibleLink>
      <CollapsibleBody>
        <Box display="flex" flexDirection="column" gap="spacing.3" paddingTop="spacing.3">
          {docs === null ? (
            <LoadingBlock rows={1} />
          ) : docs.length === 0 ? (
            <Text size="small" color="surface.text.gray.muted">
              {W.noFiles}
            </Text>
          ) : (
            docs.map((d) => (
              <Box key={d.id} display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                <Link icon={ACTION_ICONS.download}
                  variant="button"
                  size="small"
                  onClick={() => {
                    void bidDocumentLinkAction({ documentId: d.id }).then((r) => {
                      if (r.ok && r.url) window.open(r.url, "_blank", "noopener");
                    });
                  }}
                >
                  {d.fileName}
                </Link>
                <Text size="xsmall" color="surface.text.gray.muted">
                  {`${Math.max(1, Math.round(d.sizeBytes / 1024))} KB · ${formatDate(d.uploadedAt) ?? ""}${d.uploadedBy ? ` · ${d.uploadedBy}` : ""}`}
                </Text>
              </Box>
            ))
          )}
          <FileUpload
            label={W.addFile}
            uploadType="single"
            maxSize={BID_DOC_MAX_BYTES}
            helpText={W.filesHint}
            fileList={file ? [file] : []}
            onChange={({ fileList }) => setFile(fileList[0] ?? null)}
            onDrop={({ fileList }) => setFile(fileList[0] ?? null)}
            onRemove={() => setFile(null)}
            onDismiss={() => setFile(null)}
          />
          <Box>
            <Button icon={ACTION_ICONS.upload}
              size="small"
              variant="secondary"
              isDisabled={!file}
              isLoading={isPending}
              onClick={() => {
                if (!file) return;
                const form = new FormData();
                form.set("bidId", bid.id);
                form.set("file", file);
                run(
                  () => uploadBidDocumentAction(form),
                  (r) => {
                    if (r.ok) {
                      setFile(null);
                      load();
                    }
                  },
                );
              }}
            >
              {W.upload}
            </Button>
          </Box>
          <Message m={message} />
        </Box>
      </CollapsibleBody>
    </Collapsible>
  );
}

function BidCard({ bid, users, canClose }: { bid: BidView; users: BidBoard["users"]; canClose: boolean }) {
  const { run, isPending, message } = useBidAction();
  const [reasonFor, setReasonFor] = useState<BidStage | null>(null);
  const [editing, setEditing] = useState(false);
  const due = bid.daysLeft;
  const moves = BID_MOVES[bid.stage].filter((m) => canClose || !needsCloser(m));
  return (
    <Box id={`bid-${bid.id}`} display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.4">
      <Box display="flex" alignItems="flex-start" gap="spacing.3" flexWrap="wrap">
        <Box flex="1" minWidth="240px" display="flex" flexDirection="column" gap="spacing.1">
          <AppLink href={`/pages/${bid.sourceItemId}`}>{bid.title}</AppLink>
          <Text size="small" color="surface.text.gray.muted">
            {[bid.accountName ?? bid.buyerName, bid.country, bid.ownerName ? `owner ${bid.ownerName}` : "no owner", bid.bidder ? (bid.bidder === "partner" ? `partner ${bid.partnerName ?? ""}` : W.bidders.secura) : null]
              .filter(Boolean)
              .join(" · ")}
          </Text>
        </Box>
        <Badge size="small" color={STAGE_COLOR[bid.stage]}>
          {W.stages[bid.stage]}
        </Badge>
        {!isClosed(bid.stage) && due !== null && (
          <Badge size="small" color={due < 0 ? "negative" : due <= 14 ? "notice" : "neutral"}>
            {W.dueBadge(due)}
          </Badge>
        )}
      </Box>
      <Text size="small">
        {[
          bid.qaDeadline ? `${W.clarificationDeadline} ${formatDate(bid.qaDeadline)}` : null,
          bid.submissionDeadline ? `${W.submissionDeadline} ${formatDate(bid.submissionDeadline)}` : null,
          formatMoney(bid.bidAmount, bid.bidCurrency) ? `${W.bidAmount} ${formatMoney(bid.bidAmount, bid.bidCurrency)}` : null,
          bid.reason ? `${W.reasonLabel[bid.stage as keyof typeof W.reasonLabel] ?? W.reasonLabel.no_bid}: ${W.reasons[bid.reason]}` : null,
          bid.supplierNames.length ? `${TENDER_WORDS.awardedSupplier}: ${bid.supplierNames.join("; ")}` : null,
        ]
          .filter(Boolean)
          .join(" · ") || " "}
      </Text>
      {bid.note && (
        <Text size="small" color="surface.text.gray.muted">
          {bid.note}
        </Text>
      )}
      <Box display="flex" gap="spacing.3" flexWrap="wrap" alignItems="center">
        {moves.map((m) => (
          <Button icon={m === "bid" ? ACTION_ICONS.accept : m === "no_bid" ? ACTION_ICONS.reject : undefined}
            key={m}
            size="xsmall"
            variant={m === "bid" || m === "submitted" || m === "won" ? "secondary" : "tertiary"}
            isLoading={isPending}
            onClick={() => (needsReason(m) ? setReasonFor(m) : run(() => advanceBidAction({ bidId: bid.id, stage: m })))}
          >
            {W.stages[m]}
          </Button>
        ))}
        {!canClose && BID_MOVES[bid.stage].some(needsCloser) && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {W.closerOnly}
          </Text>
        )}
        <Button icon={ACTION_ICONS.edit} size="xsmall" variant="tertiary" onClick={() => setEditing(true)}>
          {W.edit}
        </Button>
      </Box>
      <Documents bid={bid} />
      <Message m={message} />
      {reasonFor && <ReasonModal bid={bid} to={reasonFor} onClose={() => setReasonFor(null)} />}
      {editing && <DetailsModal bid={bid} users={users} onClose={() => setEditing(false)} />}
    </Box>
  );
}

/** `/tenders?tab=bids`: every bid, its deadlines, files and result (S-local-21). */
export function BidsView({ board }: { board: BidBoard }) {
  const s = board.stats;
  const open = board.bids.filter((b) => !isClosed(b.stage));
  const closed = board.bids.filter((b) => isClosed(b.stage));
  const list = (bids: BidView[]) => (
    <Box display="flex" flexDirection="column">
      {bids.map((b, i) => (
        <Box key={b.id}>
          {i > 0 && <Divider />}
          <BidCard bid={b} users={board.users} canClose={board.canClose} />
        </Box>
      ))}
    </Box>
  );
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        <KeyFigure label={W.kpi.due} value={String(s.dueSoon)} hint={W.kpi.dueHint} />
        <KeyFigure label={W.kpi.winRate} value={s.winRate === null ? "—" : `${Math.round(s.winRate * 100)}%`} hint={W.wonLost(s.won, s.lost)} />
        <KeyFigure label={W.kpi.decided} value={String(s.decided)} />
      </Box>
      {board.bids.length === 0 && <EmptyState asset={<EmptyStateIcon icon={ClipboardIcon} />} title={W.emptyTitle} description={W.empty} />}
      {open.length > 0 && (
        <SectionCard title={`${W.sections.open} · ${open.length}`} about={W.sectionHints.open}>
          {list(open)}
        </SectionCard>
      )}
      {(s.byBidder.length > 0 || s.lossReasons.length > 0) && (
        <SectionCard title={W.sections.winLoss} about={W.sectionHints.winLoss}>
          <Box display="flex" flexDirection="column" gap="spacing.2">
            {s.byBidder.map((b) => (
              <Text key={b.bidder} size="small">{`${W.bidders[b.bidder]}: ${W.wonLost(b.won, b.lost)}`}</Text>
            ))}
            {s.byCountry.slice(0, 8).map((c) => (
              <Text key={c.country} size="small">{`${c.country}: ${W.wonLost(c.won, c.lost)}`}</Text>
            ))}
            {s.lossReasons.length > 0 && (
              <Text size="small" color="surface.text.gray.muted">
                {`${W.lossReasons}: ${s.lossReasons.map((r) => `${W.reasons[r.reason]} ${r.count}`).join(" · ")}`}
              </Text>
            )}
          </Box>
        </SectionCard>
      )}
      {closed.length > 0 && (
        <SectionCard title={`${W.sections.closed} · ${closed.length}`} about={W.sectionHints.closed}>
          {list(closed)}
        </SectionCard>
      )}
    </Box>
  );
}

/** Account page › Bids. */
export function AccountBidsCard({ board }: { board: BidBoard }) {
  if (board.bids.length === 0) return null;
  return (
    <SectionCard title={`${W.title} · ${board.bids.length}`} about={W.accountCard}>
      <Box display="flex" flexDirection="column">
        {board.bids.map((b, i) => (
          <Box key={b.id}>
            {i > 0 && <Divider />}
            <BidCard bid={b} users={board.users} canClose={board.canClose} />
          </Box>
        ))}
      </Box>
    </SectionCard>
  );
}

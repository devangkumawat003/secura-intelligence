"use client";

import { useEffect, useState, useTransition } from "react";
import {
  ActionList,
  ActionListItem,
  Alert,
  Box,
  Button,
  Card,
  CardBody,
  Divider,
  Dropdown,
  DropdownOverlay,
  Radio,
  RadioGroup,
  SearchInput,
  SelectInput,
  Spinner,
  Text,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { validateOriginLink } from "../../rules/origin";
import { searchSavedPages, setPageOrigin } from "../../server/pages/actions";
import {
  PAGE_DERIVATIONS,
  type PageDerivation,
  type PageSearchHit,
  type SavedPage,
} from "../../server/pages/types";
import { DERIVATION_NOUN, formatDay, shortUrl } from "./labels";

type Feedback = { ok: boolean; message: string } | null;

/** "Copy" / "Translation" / "Summary" as answers to "This page is…". */
const DERIVATION_ANSWER: Record<PageDerivation, string> = {
  copy: "A copy",
  translation: "A translation",
  summary: "A summary",
};

/**
 * "Is this page a copy or translation of another? (optional)", collapsed by
 * default. Copies of one original count as one source. Links always point to
 * the original page; `validateOriginLink` gives instant feedback and the
 * database has the last word.
 */
export function MarkCopyCard({ page }: { page: SavedPage }) {
  const [derivation, setDerivation] = useState<PageDerivation>("copy");
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<PageSearchHit[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [pickedId, setPickedId] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Feedback>(null);
  const [isSearching, startSearch] = useTransition();
  const [isSaving, startSave] = useTransition();

  const isRootWithCopies = page.copies.length > 0;
  const [open, setOpen] = useState(Boolean(page.origin) || isRootWithCopies);

  // Debounced search of saved pages (title or URL, ≤ 20, excluding this page).
  useEffect(() => {
    if (isRootWithCopies || !open) return;
    const handle = window.setTimeout(() => {
      startSearch(async () => {
        const res = await searchSavedPages({ q, excludeId: page.id });
        if (res.ok) {
          setHits(res.hits);
          setSearchError(null);
        } else {
          setSearchError(res.message);
        }
      });
    }, 300);
    return () => window.clearTimeout(handle);
  }, [q, page.id, isRootWithCopies, open]);

  const picked = hits?.find((h) => h.id === pickedId) ?? null;
  const check = picked
    ? validateOriginLink({
        itemId: page.id,
        target: { id: picked.id, originItemId: picked.originItemId },
        derivation,
      })
    : null;

  function save() {
    if (!picked || !check?.ok) return;
    startSave(async () => {
      const res = await setPageOrigin({
        itemId: page.id,
        originId: picked.id,
        derivation,
      });
      setFeedback(res);
      if (res.ok) {
        setPickedId(null);
        setQ("");
      }
    });
  }

  function clear() {
    startSave(async () => {
      setFeedback(
        await setPageOrigin({
          itemId: page.id,
          originId: null,
          derivation: null,
        }),
      );
    });
  }

  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Box
            display="flex"
            justifyContent="space-between"
            alignItems="center"
            gap="spacing.3"
          >
            <Text weight="semibold">
              Is this page a copy or translation of another? (optional)
            </Text>
            <Button
              size="small"
              variant="tertiary"
              icon={open ? ACTION_ICONS.collapse : ACTION_ICONS.expand}
              iconPosition="right"
              onClick={() => setOpen((v) => !v)}
              accessibilityLabel={open ? "Hide" : "Show"}
            >
              {open ? "Hide" : "Show"}
            </Button>
          </Box>
          {open && (
            <>
              <Text size="small" color="surface.text.gray.muted">
                Copies of one original count as one source.
              </Text>
              {feedback && (
                <Alert
                  color={feedback.ok ? "positive" : "negative"}
                  emphasis="subtle"
                  isFullWidth
                  title={feedback.ok ? "Saved" : "Not saved"}
                  description={feedback.message}
                  onDismiss={() => setFeedback(null)}
                />
              )}

              {/* Current origin */}
              {page.origin && page.derivation ? (
                <Box display="flex" flexDirection="column" gap="spacing.2">
                  <Text size="small">{`This page is ${DERIVATION_NOUN[page.derivation]} of:`}</Text>
                  <PageTitleLink title={page.origin.title} url={page.origin.url} href={`/pages/${page.origin.id}`} />
                  <Box>
                    <Button
                      icon={ACTION_ICONS.accept}
                      size="small"
                      variant="secondary"
                      onClick={clear}
                      isLoading={isSaving}
                    >
                      It is not a copy
                    </Button>
                  </Box>
                </Box>
              ) : (
                <Text size="small" color="surface.text.gray.muted">
                  This page is an original.
                </Text>
              )}

              {/* Pages that copy this one */}
              {isRootWithCopies && (
                <Box display="flex" flexDirection="column" gap="spacing.2">
                  <Text
                    size="small"
                    weight="semibold"
                  >{`Copies of this page (${page.copies.length})`}</Text>
                  {page.copies.map((c) => (
                    <Box
                      key={c.id}
                      display="flex"
                      gap="spacing.2"
                      alignItems="center"
                      flexWrap="wrap"
                    >
                      <Text size="xsmall" color="surface.text.gray.muted">
                        {c.derivation
                          ? DERIVATION_ANSWER[c.derivation]
                          : "A copy"}
                      </Text>
                      <Box flex="1 1 200px" minWidth="0px">
                        <PageTitleLink title={c.title} url={c.url} href={`/pages/${c.id}`} />
                      </Box>
                    </Box>
                  ))}
                  <Alert
                    color="information"
                    emphasis="subtle"
                    isFullWidth
                    isDismissible={false}
                    description="Other pages are copies of this one, so it can't be a copy itself. If it is, open those pages and point them to the real original."
                  />
                </Box>
              )}

              {!isRootWithCopies && (
                <>
                  <Divider />
                  <Text size="small" weight="semibold">
                    {page.origin ? "Change the original" : "This page is…"}
                  </Text>
                  <Box width="200px">
                    <Dropdown selectionType="single">
                      <SelectInput
                        label="This page is"
                        name="derivation"
                        size="small"
                        value={derivation}
                        onChange={({ values }) => {
                          const v = values[0];
                          if (
                            v &&
                            (PAGE_DERIVATIONS as readonly string[]).includes(v)
                          )
                            setDerivation(v as PageDerivation);
                        }}
                      />
                      <DropdownOverlay>
                        <ActionList>
                          {PAGE_DERIVATIONS.map((d) => (
                            <ActionListItem
                              key={d}
                              title={DERIVATION_ANSWER[d]}
                              value={d}
                            />
                          ))}
                        </ActionList>
                      </DropdownOverlay>
                    </Dropdown>
                  </Box>
                  <SearchInput
                    label="…of which saved page?"
                    placeholder="Search by title or address"
                    size="small"
                    value={q}
                    onChange={({ value }) => setQ(value ?? "")}
                    onClearButtonClick={() => setQ("")}
                    isLoading={isSearching}
                  />
                  {searchError && (
                    <Text size="small" color="feedback.text.negative.intense">
                      {searchError}
                    </Text>
                  )}
                  {hits === null ? (
                    <Spinner
                      accessibilityLabel="Loading saved pages"
                      size="medium"
                    />
                  ) : hits.length === 0 ? (
                    <Text size="small" color="surface.text.gray.muted">
                      {q
                        ? "No saved pages match."
                        : "No other saved pages yet."}
                    </Text>
                  ) : (
                    <RadioGroup
                      label={`Saved pages (${hits.length}${hits.length === 20 ? ", first 20" : ""})`}
                      name="origin"
                      size="medium"
                      value={pickedId ?? ""}
                      onChange={({ value }) => setPickedId(value || null)}
                    >
                      {hits.map((h) => (
                        <Radio
                          key={h.id}
                          value={h.id}
                          helpText={`${h.publisher ?? shortUrl(h.url)} · added ${formatDay(h.fetchedAt) ?? "?"}${h.originItemId ? " · itself a copy" : ""}`}
                        >
                          {h.title}
                        </Radio>
                      ))}
                    </RadioGroup>
                  )}
                  {check && !check.ok && (
                    <Text size="small" color="feedback.text.negative.intense">
                      {check.code === "target_not_root"
                        ? "That page is itself a copy. Pick the original it points to instead (open it to find the link)."
                        : check.message}
                    </Text>
                  )}
                  <Box>
                    <Button
                      icon={ACTION_ICONS.save}
                      size="small"
                      variant="secondary"
                      onClick={save}
                      isDisabled={!picked || !check?.ok}
                      isLoading={isSaving}
                    >
                      Save
                    </Button>
                  </Box>
                </>
              )}
            </>
          )}
        </Box>
      </CardBody>
    </Card>
  );
}

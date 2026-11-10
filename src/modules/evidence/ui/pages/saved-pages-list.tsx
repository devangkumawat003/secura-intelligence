"use client";

import { useRouter } from "next/navigation";
import { Badge, BookmarkIcon, Box, Button, EmptyState, Heading, SearchIcon, Text, TextInput } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import type { SavedPagesResult } from "../../server/pages/types";
import { DERIVATION_LABELS, TIER_COLOR, TIER_LABELS, pageByline } from "./labels";

/** `/pages` header. */
export function SavedPagesHeader() {
  return (
    <Box marginBottom="spacing.6">
      <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
        Library
      </Text>
      <Box marginTop="spacing.2">
        <Heading as="h1" size="large">
          Saved pages
        </Heading>
      </Box>
      <Box marginTop="spacing.2" maxWidth="720px">
        <Text color="surface.text.gray.muted">Every page you have saved, newest first. Add new pages from To do.</Text>
      </Box>
    </Box>
  );
}

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? "" : "s"}`;

/** All saved pages (latest version of each address), newest first, with search. */
export function SavedPagesList({ result }: { result: SavedPagesResult }) {
  const router = useRouter();
  const { rows, total, page, pageSize, q } = result;
  const pages = Math.max(1, Math.ceil(total / pageSize));
  const go = (nextPage: number, nextQ = q) => {
    const params = new URLSearchParams();
    if (nextQ) params.set("q", nextQ);
    if (nextPage > 1) params.set("page", String(nextPage));
    const qs = params.toString();
    router.push(qs ? `/pages?${qs}` : "/pages");
  };

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const value = new FormData(e.currentTarget).get("q");
          go(1, typeof value === "string" ? value.trim() : "");
        }}
      >
        <Box display="flex" gap="spacing.3" alignItems="flex-end" maxWidth="560px">
          <Box flex="1">
            <TextInput label="Find a page" name="q" defaultValue={q} placeholder="Title, address or publisher" />
          </Box>
          <Button icon={ACTION_ICONS.search} type="submit" variant="secondary">
            Search
          </Button>
          {q && (
            <Button variant="tertiary" onClick={() => go(1, "")}>
              Clear
            </Button>
          )}
        </Box>
      </form>

      {total === 0 ? (
        <EmptyState
          asset={<EmptyStateIcon icon={q ? SearchIcon : BookmarkIcon} />}
          title={q ? "No saved pages match" : "No saved pages yet"}
          description={q ? `Nothing matches "${q}".` : "Add a page from To do to start."}
        >
          {!q && (
            <Button icon={ACTION_ICONS.review} variant="secondary" onClick={() => router.push("/todo")}>
              Go to To do
            </Button>
          )}
        </EmptyState>
      ) : (
        <>
          <Text size="small" color="surface.text.gray.muted">{`${(page - 1) * pageSize + 1}–${(page - 1) * pageSize + rows.length} of ${total} · newest first`}</Text>
          <Box display="flex" flexDirection="column" gap="spacing.2" as="section">
            {rows.map((r) => {
              const unread = r.mentionCount + r.evidenceCount === 0;
              return (
                <Box
                  key={r.id}
                  padding="spacing.4"
                  borderRadius="medium"
                  borderWidth="thin"
                  borderColor="surface.border.gray.muted"
                  display="flex"
                  flexDirection="column"
                  gap="spacing.2"
                >
                  <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
                    <Box flex="1 1 240px" minWidth="0px">
                      <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.id}`} size="medium" />
                    </Box>
                    {r.tier && (
                      <Badge size="xsmall" color={TIER_COLOR[r.tier]}>
                        {TIER_LABELS[r.tier]}
                      </Badge>
                    )}
                    {r.derivation && (
                      <Badge size="xsmall" color="notice">
                        {DERIVATION_LABELS[r.derivation]}
                      </Badge>
                    )}
                    <Badge size="xsmall" color={unread ? "neutral" : "information"}>
                      {unread ? "Not read yet" : `${plural(r.mentionCount, "name")} · ${plural(r.evidenceCount, "fact")}`}
                    </Badge>
                  </Box>
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {pageByline(r)}
                  </Text>
                </Box>
              );
            })}
          </Box>
          {pages > 1 && (
            <Box display="flex" gap="spacing.3" alignItems="center" justifyContent="center">
              <Button icon={ACTION_ICONS.previous} size="small" variant="tertiary" isDisabled={page <= 1} onClick={() => go(page - 1)}>
                Previous
              </Button>
              <Text size="small">{`page ${page} of ${pages}`}</Text>
              <Button icon={ACTION_ICONS.next} iconPosition="right" size="small" variant="tertiary" isDisabled={page >= pages} onClick={() => go(page + 1)}>
                Next
              </Button>
            </Box>
          )}
        </>
      )}
    </Box>
  );
}

"use client";

import {
  Accordion,
  AccordionItem,
  AccordionItemBody,
  AccordionItemHeader,
  Box,
  Divider,
  EmptyState,
  Heading,
  Text,
  UserIcon,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { PROFILE_ITEM_WORDS } from "@/shared/ui/words";
import type { ProfileGroup, ProfileItem } from "../server/types";

function ItemRow({ item }: { item: ProfileItem }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.2">
      <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
        <Text size="medium">{item.sentence}</Text>
        {item.confidence && <ConfidenceBadge confidence={item.confidence} isManual={item.isManual} size="xsmall" />}
      </Box>
      <Box display="flex" gap="spacing.4" alignItems="center" flexWrap="wrap">
        {item.date && (
          <Text size="xsmall" color="surface.text.gray.muted">
            {item.date}
          </Text>
        )}
        {item.proofClaimId ? (
          <AppLink href={`/claims/${item.proofClaimId}`} size="xsmall">
            {item.kind === "fact" ? "Open the fact" : "Open its proof"}
          </AppLink>
        ) : (
          <Text size="xsmall" color="surface.text.gray.muted">
            No proof fact linked yet
          </Text>
        )}
      </Box>
      {item.pages.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.1">
          {item.pages.map((p) => (
            <Box key={p.id} display="flex" gap="spacing.2" alignItems="baseline" flexWrap="wrap">
              <Box flex="1 1 200px" minWidth="0px">
                <PageTitleLink title={p.title} url={p.url} size="xsmall" />
              </Box>
              {p.publishDate && (
                <Text size="xsmall" color="surface.text.gray.muted">
                  {`published ${p.publishDate}`}
                </Text>
              )}
              <AppLink href={`/pages/${p.id}`} size="xsmall" color="neutral">
                saved copy
              </AppLink>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

/**
 * Person page › Champion profile: what is proven about this person, grouped
 * as Role, Said in public, Past work, Team, Who knows them, Events and
 * Communities. Every item links to its proof and the pages behind it.
 */
export function ChampionProfileView({ groups }: { groups: ProfileGroup[] }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      {groups.length === 0 ? (
        <EmptyState
          size="small"
          asset={<EmptyStateIcon icon={UserIcon} />}
          title="Nothing proven about this person yet"
          description="Highlight a quote on a saved page to add one."
        />
      ) : (
        groups.map((g, i) => (
          <Box key={g.section} display="flex" flexDirection="column" gap="spacing.2">
            {i > 0 && <Divider />}
            <Heading as="h3" size="small">
              {PROFILE_ITEM_WORDS[g.section]}
            </Heading>
            {g.items.map((item) => (
              <ItemRow key={item.key} item={item} />
            ))}
          </Box>
        ))
      )}
      <Accordion variant="transparent" size="medium">
        <AccordionItem>
          <AccordionItemHeader title="Technical details" subtitle="Where this profile comes from." />
          <AccordionItemBody>
            <Text size="xsmall" color="surface.text.gray.muted">
              This is the per-person view of facts (claim types person_role and kundali.*), event appearances and
              community memberships, read live from the view v_champion_profile. It is never stored separately: change
              a fact and the profile changes with it.
            </Text>
          </AccordionItemBody>
        </AccordionItem>
      </Accordion>
    </Box>
  );
}

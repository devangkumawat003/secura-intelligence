"use client";

import type { ReactNode } from "react";
import { AlertTriangleIcon, Box, Heading, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { BlockButton, type ActiveBlock } from "@/modules/blocking";
import { AppLink } from "@/shared/ui/app-link";
import type { JobView, PersonCore } from "../../server/person/types";
import { LevelChip } from "./level-chip";

/**
 * Person page masthead: eyebrow, name, native name, Block / Never with its
 * chip, current jobs with level and last check. `block` = the person's active
 * block (`getPersonBlock`); left out, the button looks it up itself.
 */
export function PersonMasthead({ person, currentJobs, block }: { person: PersonCore; currentJobs: JobView[]; block?: ActiveBlock }) {
  const firstOrg = currentJobs[0];
  const eyebrow = ["Person", person.countryName ?? "No country"].join(" · ");

  return (
    <Box display="flex" flexDirection="column" gap="spacing.5" marginBottom="spacing.7">
      {firstOrg && (
        <Box>
          <AppLink href={`/accounts/${firstOrg.accountId}`} size="small" icon={ACTION_ICONS.back}>
            {firstOrg.accountName}
          </AppLink>
        </Box>
      )}
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          {eyebrow}
        </Text>
        <Box marginTop="spacing.2">
          <Heading as="h1" size="xlarge">
            {person.name}
          </Heading>
        </Box>
        {person.nativeName && person.nativeName !== person.name && (
          <Text color="surface.text.gray.muted">{person.nativeName}</Text>
        )}
        <Box marginTop="spacing.3">
          <BlockButton target={{ kind: "person", personId: person.id, label: person.name }} current={block} />
        </Box>
      </Box>

      {currentJobs.length === 0 ? (
        <Text color="surface.text.gray.muted">No current job on record.</Text>
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.3">
          {currentJobs.map((job) => (
            <Box key={job.id} display="flex" flexDirection="column" gap="spacing.1">
              <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
                <Text weight="semibold">{[job.title ?? "Role not known", job.accountName].join(" at ")}</Text>
                <LevelChip level={job.level} source={job.levelSource} />
              </Box>
              <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
                <Text size="small" color="surface.text.gray.muted">
                  {`Last checked in role: ${job.lastChecked ?? "never"}`}
                </Text>
                {job.checkWarning && (
                  <Box display="flex" alignItems="center" gap="spacing.1">
                    <AlertTriangleIcon size="small" color="feedback.icon.notice.intense" />
                    <Text size="small" color="feedback.text.notice.intense">
                      {job.checkWarning}
                    </Text>
                  </Box>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

/** Two columns of section cards; one column on narrow screens. */
export function PersonBody({ left, right }: { left: ReactNode; right: ReactNode }) {
  return (
    <Box display="grid" gridTemplateColumns={{ base: "minmax(0, 1fr)", xl: "minmax(0, 1fr) minmax(0, 1fr)" }} gap="spacing.6">
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {left}
      </Box>
      <Box display="flex" flexDirection="column" gap="spacing.6" minWidth="0px">
        {right}
      </Box>
    </Box>
  );
}

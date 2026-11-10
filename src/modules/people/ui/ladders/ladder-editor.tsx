"use client";

import { useState, useTransition } from "react";
import {
  ActionList,
  ActionListItem,
  Alert,
  ArrowDownIcon,
  ArrowUpIcon,
  Box,
  Button,
  Card,
  CardBody,
  Divider,
  Dropdown,
  DropdownOverlay,
  Heading,
  SelectInput,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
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

  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <Heading as="h2" size="small">
            {l ? `Edit “${l.name}”` : "New rank list"}
          </Heading>
          {l?.status === "approved" && (
            <Alert
              color="information"
              emphasis="subtle"
              isFullWidth
              description="This rank list is in use. Saving makes a new draft; the current list stays in use until the draft is approved."
            />
          )}
          {l?.status === "retired" && (
            <Alert
              color="information"
              emphasis="subtle"
              isFullWidth
              description="This rank list is retired. Saving makes a new draft from it."
            />
          )}

          <Box display="flex" gap="spacing.5" flexWrap="wrap">
            <Box width="160px">
              <TextInput
                label="Country code"
                placeholder="PT"
                necessityIndicator="required"
                value={countryCode}
                maxCharacters={2}
                onChange={({ value }) => setCountryCode((value ?? "").toUpperCase())}
                helpText="Two letters, e.g. PT, ES, FR."
                validationState={err("countryCode") ? "error" : "none"}
                errorText={err("countryCode")}
              />
            </Box>
            <Box width="260px">
              <Dropdown selectionType="single">
                <SelectInput
                  label="Agency type"
                  value={agencyType ?? ALL_TYPES}
                  helpText="Leave as “All agency types” unless this type has its own ranks."
                  validationState={err("agencyType") ? "error" : "none"}
                  errorText={err("agencyType")}
                  onChange={({ values }) => {
                    const v = values[0];
                    setAgencyType(!v || v === ALL_TYPES ? null : v);
                  }}
                />
                <DropdownOverlay>
                  <ActionList>
                    <ActionListItem title="All agency types" value={ALL_TYPES} />
                    {agencyTypes.map((t) => (
                      <ActionListItem key={t.value} title={t.label} value={t.value} />
                    ))}
                  </ActionList>
                </DropdownOverlay>
              </Dropdown>
            </Box>
            <Box flex="1" minWidth="240px">
              <TextInput
                label="Name"
                placeholder="GNR ranks"
                necessityIndicator="required"
                value={name}
                onChange={({ value }) => setName(value ?? "")}
                validationState={err("name") ? "error" : "none"}
                errorText={err("name")}
              />
            </Box>
          </Box>

          <TextArea
            label="Where these ranks come from"
            placeholder="https://…"
            helpText="Web pages that list the ranks, one per line."
            numberOfLines={2}
            value={sources}
            onChange={({ value }) => setSources(value ?? "")}
            validationState={sourcesError ? "error" : "none"}
            errorText={sourcesError}
          />

          <Divider />
          <Box display="flex" flexDirection="column" gap="spacing.2">
            <Text weight="semibold">Ranks, highest first</Text>
            <Text size="small" color="surface.text.gray.muted">
              Type each rank as the agency writes it. Add the English title and other spellings so job titles in either
              language match. Pick the level that fits the rank.
            </Text>
          </Box>
          {err("steps") && <Alert color="negative" emphasis="subtle" isFullWidth description={err("steps")} />}

          {rows.map((r, i) => (
            <Box
              key={r.key}
              display="flex"
              gap="spacing.4"
              flexWrap="wrap"
              alignItems="flex-start"
              paddingBottom="spacing.4"
              borderBottomWidth="thin"
              borderBottomColor="surface.border.gray.muted"
            >
              <Box width="32px" paddingTop="spacing.7">
                <Text size="small" color="surface.text.gray.muted">{`${i + 1}.`}</Text>
              </Box>
              <Box flex="1" minWidth="180px">
                <TextInput
                  label="Rank title"
                  placeholder="Tenente-Coronel"
                  necessityIndicator="required"
                  value={r.rankTitle}
                  onChange={({ value }) => updateRow(r.key, { rankTitle: value ?? "" })}
                  validationState={err(`steps.${i}.rankTitle`) ? "error" : "none"}
                  errorText={err(`steps.${i}.rankTitle`)}
                />
              </Box>
              <Box flex="1" minWidth="160px">
                <TextInput
                  label="English title"
                  placeholder="Lieutenant Colonel"
                  value={r.rankTitleEn}
                  onChange={({ value }) => updateRow(r.key, { rankTitleEn: value ?? "" })}
                />
              </Box>
              <Box flex="1" minWidth="160px">
                <TextInput
                  label="Other spellings"
                  placeholder="TCor, Tenente Coronel"
                  helpText="Separate with commas."
                  value={r.aliases}
                  onChange={({ value }) => updateRow(r.key, { aliases: value ?? "" })}
                />
              </Box>
              <Box width="220px">
                <Dropdown selectionType="single">
                  <SelectInput
                    label="Level"
                    necessityIndicator="required"
                    placeholder="Pick a level"
                    value={r.level ?? ""}
                    helpText={r.level ? LEVEL_WORDS[r.level].hint : undefined}
                    validationState={err(`steps.${i}.level`) ? "error" : "none"}
                    errorText={err(`steps.${i}.level`)}
                    onChange={({ values }) => {
                      const v = values[0];
                      updateRow(r.key, {
                        level: (SENIORITY_LEVELS as readonly string[]).includes(v ?? "") ? (v as SeniorityLevel) : null,
                      });
                    }}
                  />
                  <DropdownOverlay>
                    <ActionList>
                      {SENIORITY_LEVELS.map((lv) => (
                        <ActionListItem key={lv} title={LEVEL_WORDS[lv].label} description={LEVEL_WORDS[lv].hint} value={lv} />
                      ))}
                    </ActionList>
                  </DropdownOverlay>
                </Dropdown>
              </Box>
              <Box display="flex" gap="spacing.1" paddingTop="spacing.7">
                <Button
                  variant="tertiary"
                  size="small"
                  icon={ArrowUpIcon}
                  accessibilityLabel={`Move rank ${i + 1} up`}
                  isDisabled={i === 0}
                  onClick={() => move(i, -1)}
                />
                <Button
                  variant="tertiary"
                  size="small"
                  icon={ArrowDownIcon}
                  accessibilityLabel={`Move rank ${i + 1} down`}
                  isDisabled={i === rows.length - 1}
                  onClick={() => move(i, 1)}
                />
                <Button
                  variant="tertiary"
                  size="small"
                  icon={ACTION_ICONS.remove}
                  accessibilityLabel={`Remove rank ${i + 1}`}
                  isDisabled={rows.length === 1}
                  onClick={() => setRows((rs) => rs.filter((x) => x.key !== r.key))}
                />
              </Box>
            </Box>
          ))}
          <Box>
            <Button variant="secondary" size="small" icon={ACTION_ICONS.add} onClick={() => setRows((rs) => [...rs, blankRow()])}>
              Add rank
            </Button>
          </Box>

          <TextArea
            label="Notes"
            placeholder="Anything the approver should know"
            numberOfLines={2}
            value={notes}
            onChange={({ value }) => setNotes(value ?? "")}
          />

          {failure && <Alert color="negative" emphasis="subtle" isFullWidth description={failure} />}
          <Box display="flex" gap="spacing.3" alignItems="center">
            <Button icon={ACTION_ICONS.save} variant="primary" isLoading={isPending} onClick={save}>
              Save as draft
            </Button>
            <Button variant="tertiary" isDisabled={isPending} onClick={onCancel}>
              Cancel
            </Button>
          </Box>
        </Box>
      </CardBody>
    </Card>
  );
}

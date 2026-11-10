"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Badge, Box, Button, Divider, SegmentedControl, SegmentedControlItem, Text, TextInput } from "@razorpay/blade/components";
import { createEventAction, searchEventsAction } from "../../server/resolve/actions";
import type { EventCadence, EventType, QueueMention, ResolveActionResult } from "../../server/resolve/types";
import { MoreDetails, RecordSearch, ResultAlert, SimpleSelect } from "./fields";
import { CADENCE_LABELS, EVENT_TYPE_LABELS, MONTH_LABELS, keysOf } from "./labels";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

const COUNTRY = /^[A-Z]{2}$/;
const DATE = /^\d{4}-\d{2}-\d{2}$/;

type SeriesRef = { id: string; name: string };

/**
 * An event name → find the event we know or add it, then add this year's
 * one. If this year's one already exists, the name is matched to it instead
 * (the action checks).
 */
export function CreateEventForm({
  mention,
  initialSeries,
  onDone,
  onCancel,
}: {
  mention: QueueMention;
  initialSeries: SeriesRef | null;
  onDone: (result: ResolveActionResult) => void;
  onCancel: () => void;
}) {
  const [mode, setMode] = useState<"existing" | "new">(initialSeries ? "existing" : "new");
  const [series, setSeries] = useState<SeriesRef | null>(initialSeries);
  const [name, setName] = useState(mention.eventName ?? mention.rawText);
  const [cadence, setCadence] = useState<EventCadence>("annual");
  const [eventType, setEventType] = useState<EventType | null>(null);
  const [usualMonth, setUsualMonth] = useState<string | null>(null);
  const [usualCity, setUsualCity] = useState("");
  const [usualCountry, setUsualCountry] = useState(mention.context.country ?? "");
  const [label, setLabel] = useState("");
  const [year, setYear] = useState(mention.eventYear ? String(mention.eventYear) : "");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [city, setCity] = useState("");
  const [country, setCountry] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<ResolveActionResult | null>(null);
  const [isPending, startTransition] = useTransition();

  const yearNum = year.trim() ? Number(year.trim()) : null;
  const errors = {
    series: mode === "existing" && !series ? "Find the event, or choose “No, add it”." : null,
    name: mode === "new" && !name.trim() ? "Give the event's name." : null,
    usualCountry: mode === "new" && usualCountry.trim() && !COUNTRY.test(usualCountry.trim()) ? "Two-letter code, e.g. PT." : null,
    label: !label.trim() && !year.trim() ? "Give the year." : null,
    year: yearNum !== null && (!Number.isInteger(yearNum) || yearNum < 1990 || yearNum > 2100) ? "A year between 1990 and 2100." : null,
    startDate: startDate.trim() && !DATE.test(startDate.trim()) ? "Use a date like 2026-05-14." : null,
    endDate:
      endDate.trim() && !DATE.test(endDate.trim())
        ? "Use a date like 2026-05-14."
        : endDate.trim() && startDate.trim() && endDate.trim() < startDate.trim()
          ? "The end date is before the start date."
          : null,
    country: country.trim() && !COUNTRY.test(country.trim()) ? "Two-letter code, e.g. PT." : null,
  };
  const show = (k: keyof typeof errors) => (submitted && errors[k] ? ("error" as const) : ("none" as const));

  function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitted(true);
    setError(null);
    if (Object.values(errors).some(Boolean)) return;
    startTransition(async () => {
      const result = await createEventAction({
        mentionId: mention.id,
        series:
          mode === "existing" && series
            ? { mode: "existing", seriesId: series.id }
            : {
                mode: "new",
                name: name.trim(),
                cadence,
                eventType: eventType ?? undefined,
                usualMonth: usualMonth ? Number(usualMonth) : undefined,
                usualCity: usualCity.trim() || undefined,
                usualCountry: usualCountry.trim() || undefined,
              },
        editionLabel: label.trim() || year.trim(),
        year: yearNum ?? undefined,
        startDate: startDate.trim() || undefined,
        endDate: endDate.trim() || undefined,
        city: city.trim() || undefined,
        country: country.trim() || undefined,
      });
      if (result.ok) onDone(result);
      else setError(result);
    });
  }

  return (
    <form onSubmit={onSubmit} noValidate aria-label={`Add “${mention.rawText}” as an event`}>
      <Box display="flex" flexDirection="column" gap="spacing.4">
        <SegmentedControl
          label="Do we know this event already?"
          value={mode}
          onChange={({ value }) => setMode(value === "existing" ? "existing" : "new")}
        >
          <SegmentedControlItem value="existing">Yes, find it</SegmentedControlItem>
          <SegmentedControlItem value="new">No, add it</SegmentedControlItem>
        </SegmentedControl>

        {mode === "existing" ? (
          series ? (
            <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
              <Badge color="neutral">{series.name}</Badge>
              <Button icon={ACTION_ICONS.edit} size="small" variant="tertiary" onClick={() => setSeries(null)}>
                Change
              </Button>
            </Box>
          ) : (
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <RecordSearch
                label="Find the event"
                placeholder="Event name"
                initialQuery={mention.eventName ?? ""}
                search={searchEventsAction}
                actionText="Choose"
                onPick={(o) => setSeries({ id: o.id, name: o.name })}
              />
              {submitted && errors.series && (
                <Text size="small" color="feedback.text.negative.intense">
                  {errors.series}
                </Text>
              )}
            </Box>
          )
        ) : (
          <Box display="flex" flexDirection="column" gap="spacing.4">
            <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "1fr 1fr" }} gap="spacing.4">
              <TextInput
                label="Event name"
                necessityIndicator="required"
                isRequired
                helpText="Without the year."
                value={name}
                onChange={({ value }) => setName(value ?? "")}
                validationState={show("name")}
                errorText={errors.name ?? undefined}
              />
              <SimpleSelect
                label="How often does it happen?"
                value={cadence}
                options={keysOf(CADENCE_LABELS).map((c) => ({ value: c, title: CADENCE_LABELS[c] }))}
                onChange={(v) => v && setCadence(v)}
              />
            </Box>
            <MoreDetails label="More about the event">
              <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "1fr 1fr" }} gap="spacing.4">
                <SimpleSelect
                  label="Type"
                  value={eventType}
                  allowNone
                  options={keysOf(EVENT_TYPE_LABELS).map((t) => ({ value: t, title: EVENT_TYPE_LABELS[t] }))}
                  onChange={setEventType}
                />
                <SimpleSelect
                  label="Usual month"
                  value={usualMonth}
                  allowNone
                  options={MONTH_LABELS.map((m, i) => ({ value: String(i + 1), title: m }))}
                  onChange={setUsualMonth}
                />
                <TextInput label="Usual city" value={usualCity} onChange={({ value }) => setUsualCity(value ?? "")} />
                <TextInput
                  label="Usual country"
                  placeholder="PT"
                  maxCharacters={2}
                  value={usualCountry}
                  onChange={({ value }) => setUsualCountry((value ?? "").toUpperCase())}
                  validationState={show("usualCountry")}
                  errorText={errors.usualCountry ?? undefined}
                />
              </Box>
            </MoreDetails>
          </Box>
        )}

        <Divider />
        <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "1fr 1fr" }} gap="spacing.4">
          <TextInput
            label="Which year's event?"
            placeholder="2026"
            value={year}
            onChange={({ value }) => setYear(value ?? "")}
            validationState={show("year") === "error" || show("label") === "error" ? "error" : "none"}
            errorText={errors.year ?? errors.label ?? undefined}
          />
        </Box>
        <MoreDetails label="Dates and place">
          <Box display="grid" gridTemplateColumns={{ base: "1fr", m: "1fr 1fr" }} gap="spacing.4">
            <TextInput
              label="Name of this year's event"
              placeholder="2026"
              helpText="Usually just the year."
              value={label}
              onChange={({ value }) => setLabel(value ?? "")}
            />
            <TextInput
              label="Starts"
              placeholder="2026-05-14"
              helpText="Leave empty if not announced yet."
              value={startDate}
              onChange={({ value }) => setStartDate(value ?? "")}
              validationState={show("startDate")}
              errorText={errors.startDate ?? undefined}
            />
            <TextInput
              label="Ends"
              placeholder="2026-05-16"
              value={endDate}
              onChange={({ value }) => setEndDate(value ?? "")}
              validationState={show("endDate")}
              errorText={errors.endDate ?? undefined}
            />
            <TextInput label="City" helpText="Empty: the usual city." value={city} onChange={({ value }) => setCity(value ?? "")} />
            <TextInput
              label="Country"
              placeholder="PT"
              helpText="Empty: the usual country."
              maxCharacters={2}
              value={country}
              onChange={({ value }) => setCountry((value ?? "").toUpperCase())}
              validationState={show("country")}
              errorText={errors.country ?? undefined}
            />
          </Box>
        </MoreDetails>

        <ResultAlert result={error} onDismiss={() => setError(null)} />

        <Box display="flex" gap="spacing.3">
          <Button icon={ACTION_ICONS.add} type="submit" variant="primary" isLoading={isPending}>
            Add event
          </Button>
          <Button variant="tertiary" onClick={onCancel} isDisabled={isPending}>
            Cancel
          </Button>
        </Box>
      </Box>
    </form>
  );
}

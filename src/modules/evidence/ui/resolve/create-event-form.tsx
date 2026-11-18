"use client";

import { useState, useTransition, type FormEvent } from "react";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import e from "../evidence.module.css";
import { createEventAction, searchEventsAction } from "../../server/resolve/actions";
import type { EventCadence, EventType, QueueMention, ResolveActionResult } from "../../server/resolve/types";
import { MoreDetails, RecordSearch, ResultAlert, SimpleSelect, TextField } from "./fields";
import { CADENCE_LABELS, EVENT_TYPE_LABELS, MONTH_LABELS, keysOf } from "./labels";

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

  const err = (field: Parameters<typeof show>[0], text: string | null | undefined) => (show(field) === "error" ? (text ?? null) : null);

  return (
    <form onSubmit={onSubmit} noValidate aria-label={`Add “${mention.rawText}” as an event`}>
      <div className={k.stack} style={{ gap: "var(--s4)" }}>
        <fieldset className={e.fieldset}>
          <legend className={k.small} style={{ marginBottom: "var(--s2)" }}>
            Do we know this event already?
          </legend>
          <div className={e.actions}>
            <Button className={e.pressed} aria-pressed={mode === "existing"} onClick={() => setMode("existing")}>
              Yes, find it
            </Button>
            <Button className={e.pressed} aria-pressed={mode === "new"} onClick={() => setMode("new")}>
              No, add it
            </Button>
          </div>
        </fieldset>

        {mode === "existing" ? (
          series ? (
            <div className={e.actions}>
              <span>{series.name}</span>
              <Button variant="text" onClick={() => setSeries(null)}>
                Change
              </Button>
            </div>
          ) : (
            <div className={k.stack} style={{ gap: "var(--s2)" }}>
              <RecordSearch
                label="Find the event"
                placeholder="Event name"
                initialQuery={mention.eventName ?? ""}
                search={searchEventsAction}
                actionText="Choose"
                onPick={(o) => setSeries({ id: o.id, name: o.name })}
              />
              {submitted && errors.series ? <span className={k.errorText}>{errors.series}</span> : null}
            </div>
          )
        ) : (
          <div className={k.stack} style={{ gap: "var(--s4)" }}>
            <div className={e.formGrid}>
              <TextField label="Event name" isRequired helpText="Without the year." value={name} onChange={setName} error={err("name", errors.name)} />
              <SimpleSelect
                label="How often does it happen?"
                value={cadence}
                options={keysOf(CADENCE_LABELS).map((c) => ({ value: c, title: CADENCE_LABELS[c] }))}
                onChange={(v) => v && setCadence(v)}
              />
            </div>
            <MoreDetails label="More about the event">
              <div className={e.formGrid}>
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
                <TextField label="Usual city" value={usualCity} onChange={setUsualCity} />
                <TextField
                  label="Usual country"
                  placeholder="PT"
                  maxLength={2}
                  value={usualCountry}
                  onChange={(v) => setUsualCountry(v.toUpperCase())}
                  error={err("usualCountry", errors.usualCountry)}
                />
              </div>
            </MoreDetails>
          </div>
        )}

        <div className={e.formGrid} style={{ borderTop: "1px solid var(--hairline)", paddingTop: "var(--s4)" }}>
          <TextField
            label="Which year's event?"
            placeholder="2026"
            value={year}
            onChange={setYear}
            error={show("year") === "error" || show("label") === "error" ? (errors.year ?? errors.label ?? null) : null}
          />
        </div>
        <MoreDetails label="Dates and place">
          <div className={e.formGrid}>
            <TextField label="Name of this year's event" placeholder="2026" helpText="Usually just the year." value={label} onChange={setLabel} />
            <TextField
              label="Starts"
              placeholder="2026-05-14"
              helpText="Leave empty if not announced yet."
              value={startDate}
              onChange={setStartDate}
              error={err("startDate", errors.startDate)}
            />
            <TextField label="Ends" placeholder="2026-05-16" value={endDate} onChange={setEndDate} error={err("endDate", errors.endDate)} />
            <TextField label="City" helpText="Empty: the usual city." value={city} onChange={setCity} />
            <TextField
              label="Country"
              placeholder="PT"
              helpText="Empty: the usual country."
              maxLength={2}
              value={country}
              onChange={(v) => setCountry(v.toUpperCase())}
              error={err("country", errors.country)}
            />
          </div>
        </MoreDetails>

        <ResultAlert result={error} onDismiss={() => setError(null)} />

        <div className={e.actions}>
          <Button type="submit" variant="primary" disabled={isPending} aria-busy={isPending}>
            Add event
          </Button>
          <Button variant="text" onClick={onCancel} disabled={isPending}>
            Cancel
          </Button>
        </div>
      </div>
    </form>
  );
}

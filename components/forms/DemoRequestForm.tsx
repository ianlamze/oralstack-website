"use client";

import { ChevronDown } from "lucide-react";
import { useLayoutEffect, useState } from "react";
import FormShell, { Field, Select, TextArea } from "@/components/forms/FormShell";
import {
  getRequestSourceId,
  getStartModeOptionValue,
  PMS_OPTIONS,
  REQUEST_SOURCES,
  START_MODE_OPTIONS,
  type RequestSourceId,
} from "@/components/forms/contact-options";
import { productCapabilities } from "@/content/product-capabilities";

const FOCUS_OPTIONS = [
  { value: "general", label: "A general clinic walkthrough" },
  ...productCapabilities.map((workflow) => ({
    value: workflow.slug,
    label: workflow.eyebrow,
  })),
];

const VALID_FOCUS = new Set(FOCUS_OPTIONS.map((option) => option.value));

export default function DemoRequestForm() {
  const [focus, setFocus] = useState("general");
  const [startMode, setStartMode] = useState("");
  const [source, setSource] = useState<RequestSourceId | null>(null);

  useLayoutEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const requestedSource = getRequestSourceId(params.get("source"));
    const requestedFocus = params.get("focus");
    const requestedStartMode = getStartModeOptionValue(params.get("start"));
    setSource(requestedSource);
    if (requestedStartMode) setStartMode(requestedStartMode);
    if (requestedFocus && VALID_FOCUS.has(requestedFocus)) setFocus(requestedFocus);
    else if (requestedSource === "dfi-synergy") setFocus("run-the-day");
  }, []);

  const focusLabel = FOCUS_OPTIONS.find((option) => option.value === focus)?.label;

  return (
    <section
      aria-labelledby="demo-request-details"
      className="walkthrough-request-form grid min-w-0 grid-cols-[minmax(0,1fr)] gap-5 border-t border-[var(--color-border)] pt-5"
    >
      <h2
        id="demo-request-details"
        className="text-xl font-semibold tracking-tight text-[var(--color-text)]"
      >
        Your clinic and walkthrough
      </h2>
      <FormShell intent="demo" submitLabel="Send demo request">
        <div className="walkthrough-choice-grid grid grid-cols-[minmax(0,1fr)] gap-4 border-b border-[var(--color-border)] pb-5">
          {source && (
            <div
              data-testid="request-context"
              className="grid gap-1 border-l-2 border-[var(--color-tide)] pl-3 col-span-full"
            >
              <p className="text-detail-10 font-medium uppercase tracking-[0.16em] text-[var(--color-tide-deep)]">
                Continuing from {REQUEST_SOURCES[source].label}
              </p>
              <p className="text-xs leading-relaxed text-[var(--color-text-muted)]">
                {REQUEST_SOURCES[source].context}
              </p>
            </div>
          )}
          <div>
            <Select
              label="How would you like to start?"
              name="startMode"
              required
              options={START_MODE_OPTIONS}
              value={startMode}
              onChange={(event) => setStartMode(event.currentTarget.value)}
            />
            <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
              We&apos;ll tailor the walkthrough to a guided standalone setup, a record move, or an
              optional existing-system connection.
            </p>
          </div>
          <div>
            <Select
              label="Start the walkthrough with"
              name="focus"
              options={FOCUS_OPTIONS}
              value={focus}
              onChange={(event) => setFocus(event.currentTarget.value)}
            />
            <p
              className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]"
              aria-live="polite"
            >
              {focus === "general"
                ? "We'll follow the clinic day from reception to close."
                : `${focusLabel} will be the first workflow shown.`}
            </p>
          </div>
        </div>

        <div className="walkthrough-detail-grid grid grid-cols-[minmax(0,1fr)] gap-4">
          <Field
            label="Clinic name"
            name="clinicName"
            required
            placeholder="e.g. DFI Synergy"
            autoComplete="organization"
          />
          <Field label="Location" name="location" required placeholder="City, country" />
          <Field
            label="Your name"
            name="name"
            required
            placeholder="First and last"
            autoComplete="name"
          />
          <Field
            label="Email"
            name="email"
            type="email"
            required
            placeholder="you@clinic.com"
            autoComplete="email"
          />
        </div>

        <details className="group border-y border-[var(--color-border)]">
          <summary className="flex min-h-[48px] cursor-pointer list-none items-center justify-between gap-4 py-3 text-sm font-medium text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-tide-deep)] [&::-webkit-details-marker]:hidden">
            Add clinic setup details
            <span className="flex shrink-0 items-center gap-2 text-xs font-normal text-[var(--color-text-soft)]">
              Optional
              <ChevronDown aria-hidden className="size-4 shrink-0 group-open:rotate-180" />
            </span>
          </summary>
          <div className="grid gap-4 pb-4">
            <div className="walkthrough-detail-grid grid grid-cols-[minmax(0,1fr)] gap-4">
              <Field
                label="Your role (optional)"
                name="role"
                placeholder="Owner, practice manager, front desk lead…"
              />
              <Field
                label="# chairs (optional)"
                name="numChairs"
                type="number"
                min={1}
                placeholder="3"
              />
              <Field
                label="# providers (optional)"
                name="providers"
                type="number"
                min={1}
                placeholder="4"
              />
              <Select
                label="Current clinic system (optional)"
                name="currentPms"
                options={PMS_OPTIONS}
              />
            </div>
            <TextArea
              label="Preferred times (optional)"
              name="preferredTimes"
              rows={2}
              placeholder="e.g. Wed afternoons SGT, or Fri 10:00–12:00"
            />
            <TextArea
              label="Anything else (optional)"
              name="message"
              rows={3}
              placeholder="Pain points, what you'd want to see first, current workflow notes…"
            />
          </div>
        </details>
      </FormShell>
    </section>
  );
}

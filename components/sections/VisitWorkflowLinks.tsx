"use client";

import { ArrowRight } from "lucide-react";
import { visitSteps } from "@/content/homepage";
import { track } from "@/lib/analytics";

export default function VisitWorkflowLinks({
  withinWorkflows = false,
}: {
  withinWorkflows?: boolean;
}) {
  return (
    <ol
      className={
        withinWorkflows
          ? "home-clinic-step-list mt-2 min-w-0 xl:!grid-cols-1 xl:!gap-0"
          : "home-clinic-step-list mt-2 min-w-0"
      }
    >
      {visitSteps.map((step, index) => (
        <li key={step.slug} className="min-w-0 border-t border-[var(--color-line)]">
          <a
            href={`${withinWorkflows ? "" : "/workflows/"}#${step.slug}`}
            className={`grid grid-cols-[auto_minmax(0,1fr)_auto] gap-3 pr-2 hover:bg-[var(--color-canvas-tinted)] focus-visible:bg-[var(--color-canvas-tinted)] ${withinWorkflows ? "min-h-11 items-center py-2 xl:items-start xl:py-3" : "min-h-16 items-start py-3"}`}
            onClick={() => {
              if (!withinWorkflows) track("wizard_pain_picked", { pain: step.slug });
            }}
          >
            <span
              aria-hidden
              className="mt-0.5 text-xs font-medium tabular-nums text-[var(--color-text-muted)]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <span className="block text-sm font-semibold">{step.title}</span>
              <span
                className={`mt-1 text-sm leading-snug text-[var(--color-text-muted)] ${withinWorkflows ? "hidden xl:block" : "block"}`}
              >
                {step.description}
              </span>
            </span>
            <ArrowRight className="size-4 text-[var(--color-tide-deep)]" aria-hidden />
          </a>
        </li>
      ))}
    </ol>
  );
}

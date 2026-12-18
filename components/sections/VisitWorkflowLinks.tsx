"use client";

import { ArrowRight } from "lucide-react";
import { visitSteps } from "@/content/homepage";
import { track } from "@/lib/analytics";

export default function VisitWorkflowLinks() {
  return (
    <ol className="mt-3 divide-y divide-[var(--color-line)]">
      {visitSteps.map((step, index) => (
        <li key={step.slug}>
          <a
            href={`/workflows/#${step.slug}`}
            className="grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-3 rounded-[var(--radius-md)] px-2 py-3 hover:bg-[var(--color-canvas-tinted)] focus-visible:bg-[var(--color-canvas-tinted)]"
            onClick={() => track("wizard_pain_picked", { pain: step.slug })}
          >
            <span
              aria-hidden
              className="text-xs font-medium tabular-nums text-[var(--color-tide-deep)]"
            >
              {String(index + 1).padStart(2, "0")}
            </span>
            <span>
              <span className="block text-sm font-semibold">{step.title}</span>
              <span className="mt-1 block text-sm leading-snug text-[var(--color-text-muted)]">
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

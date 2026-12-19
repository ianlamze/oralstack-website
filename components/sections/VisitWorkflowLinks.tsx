"use client";

import { ArrowRight } from "lucide-react";
import { visitSteps } from "@/content/homepage";
import { track } from "@/lib/analytics";

export default function VisitWorkflowLinks() {
  return (
    <ol className="home-clinic-step-list mt-2 min-w-0">
      {visitSteps.map((step, index) => (
        <li key={step.slug} className="min-w-0 border-t border-[var(--color-line)]">
          <a
            href={`/workflows/#${step.slug}`}
            className="grid min-h-16 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3 py-3 pr-2 hover:bg-[var(--color-canvas-tinted)] focus-visible:bg-[var(--color-canvas-tinted)]"
            onClick={() => track("wizard_pain_picked", { pain: step.slug })}
          >
            <span
              aria-hidden
              className="mt-0.5 text-xs font-medium tabular-nums text-[var(--color-text-muted)]"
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

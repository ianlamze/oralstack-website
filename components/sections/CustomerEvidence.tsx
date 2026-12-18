import { ArrowRight } from "lucide-react";
import Section from "@/components/primitives/Section";
import { dfiSynergy } from "@/content/case-studies/dfi-synergy";

const sameDayBilling = dfiSynergy.stats[3];

export default function CustomerEvidence() {
  return (
    <Section className="py-6 md:py-9" aria-label="Pilot evidence and pricing">
      <div className="grid gap-3 md:grid-cols-2 md:gap-5">
        <article
          id="customer-evidence"
          aria-labelledby="customer-evidence-heading"
          className="rounded-[var(--radius-xl)] bg-[var(--color-canvas)] p-5 md:p-6"
        >
          <p className="text-xs font-medium text-[var(--color-text-muted)]">
            Historical connected-pilot evidence · April 2026
          </p>
          <h2 id="customer-evidence-heading" className="home-section-heading mt-2">
            What changed in four weeks at DFI Synergy.
          </h2>
          <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
            A three-chair Singapore clinic piloted appointments, reception and reviewed checkout
            while preserving its Plato connection.
          </p>
          <p className="mt-3 text-sm text-[var(--color-text-muted)]">
            <strong className="mr-2 text-2xl font-semibold tabular-nums text-[var(--color-text)]">
              60% to {sameDayBilling.value}
            </strong>
            same-day billing by week four
          </p>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            These results do not evidence standalone adoption or a general performance promise.
          </p>
          <a href="/customers/dfi-synergy" className="home-text-link mt-1">
            Read the pilot and measurement notes <ArrowRight className="size-4" aria-hidden />
          </a>
        </article>
        <article className="rounded-[var(--radius-xl)] bg-[var(--color-canvas)] p-5 md:p-6">
          <h2 className="text-xs font-medium text-[var(--color-text-muted)]">
            Guided clinic pilot
          </h2>
          <p className="mt-2 text-sm">
            <strong className="mr-2 text-2xl font-semibold tabular-nums">$200</strong>
            per clinic · per month
          </p>
          <p className="mt-2 text-sm text-[var(--color-text-muted)]">
            SGD or USD invoiced at parity for now.
          </p>
          <p className="text-sm text-[var(--color-text-muted)]">
            Three months of hands-on onboarding included.
          </p>
          <a href="/pricing" className="home-text-link mt-1">
            See pricing and pilot terms <ArrowRight className="size-4" aria-hidden />
          </a>
        </article>
      </div>
    </Section>
  );
}

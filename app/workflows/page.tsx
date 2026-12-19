import { SiteGuideMain } from "@/components/primitives/SiteGuideTypography";
import type { Metadata } from "next";
import { ArrowRight, ChevronDown } from "lucide-react";
import MobileWorkflowCatalog from "@/components/page/MobileWorkflowCatalog";
import VisitWorkflowLinks from "@/components/sections/VisitWorkflowLinks";
import WorkflowNavigator from "@/components/page/WorkflowNavigator";
import Section from "@/components/primitives/Section";
import AnimateInView from "@/components/motion/AnimateInView";
import AnalyticsMock from "@/components/visuals/AnalyticsMock";
import CheckoutMock from "@/components/visuals/CheckoutMock";
import OdontogramMock from "@/components/visuals/OdontogramMock";
import ScheduleMock from "@/components/visuals/ScheduleMock";
import {
  capabilityAvailabilityLabels,
  workflowsPageContent,
  type CapabilityVisual,
} from "@/content/product-capabilities";
import { workflowsDetailed } from "@/content/workflows-detailed";

export const metadata: Metadata = {
  title: workflowsPageContent.metadata.title,
  description: workflowsPageContent.metadata.description,
  alternates: { canonical: "/workflows" },
};

const visualByKey: Record<CapabilityVisual, React.ComponentType> = {
  schedule: ScheduleMock,
  odontogram: OdontogramMock,
  checkout: CheckoutMock,
  analytics: AnalyticsMock,
};

export default function WorkflowsPage() {
  return (
    <SiteGuideMain className="workflow-guide">
      <Section aria-labelledby="workflows-heading" className="pb-5 pt-7 md:pb-8 md:pt-12">
        <div className="grid items-start gap-4 xl:grid-cols-[minmax(0,1.2fr)_minmax(0,0.8fr)] xl:gap-16">
          <div className="grid min-w-0 max-w-[820px] grid-cols-[minmax(0,1fr)] gap-3 md:gap-4">
            <p className="text-xs font-medium text-[var(--color-text-muted)]">
              {workflowsPageContent.eyebrow}
            </p>
            <h1
              id="workflows-heading"
              className="workflow-guide-heading max-w-[25ch] text-balance wrap-anywhere"
            >
              {workflowsPageContent.title}
            </h1>
            <p className="max-w-[66ch] text-sm leading-relaxed text-[var(--color-text-muted)] md:text-base">
              {workflowsPageContent.intro}
            </p>
            <details className="group border-y border-[var(--color-line)]">
              <summary className="flex min-h-11 cursor-pointer items-center gap-2 py-2 text-sm font-semibold text-[var(--color-tide-deep)]">
                How records work with existing systems
                <ChevronDown className="size-4 shrink-0 group-open:rotate-180" aria-hidden />
              </summary>
              <div className="pb-4">
                <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-tide-deep)]">
                  {workflowsPageContent.recordOwnership.eyebrow}
                </p>
                <h2 className="mt-3 wrap-anywhere text-xl font-semibold tracking-tight">
                  {workflowsPageContent.recordOwnership.title}
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  {workflowsPageContent.recordOwnership.body}
                </p>
                <a
                  href={workflowsPageContent.recordOwnership.action.href}
                  className="mt-4 inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--color-tide-deep)] underline underline-offset-4"
                >
                  {workflowsPageContent.recordOwnership.action.label} →
                </a>
              </div>
            </details>
          </div>
          <nav className="min-w-0" aria-labelledby="clinic-visit-path">
            <h2 id="clinic-visit-path" className="home-section-heading">
              Follow a visit
            </h2>
            <VisitWorkflowLinks withinWorkflows />
          </nav>
        </div>
      </Section>

      <MobileWorkflowCatalog />

      <div
        className="workflow-script-only workflow-desktop-catalog"
        data-testid="desktop-workflow-catalog"
      >
        <WorkflowNavigator />

        <Section className="pb-16 pt-10 md:pb-24 md:pt-14">
          <ol className="grid gap-16 md:gap-24">
            {workflowsDetailed.map((workflow, index) => {
              const Visual = workflow.visual ? visualByKey[workflow.visual] : undefined;
              const visualSide = index % 2 === 0 ? "right" : "left";

              return (
                <li
                  key={workflow.slug}
                  id={`desktop-${workflow.slug}`}
                  tabIndex={-1}
                  className="scroll-mt-36"
                >
                  <AnimateInView>
                    <header className="mb-6 grid max-w-[54ch] gap-3 md:mb-8">
                      <div className="flex flex-wrap items-center gap-3">
                        <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-text-soft)]">
                          {String(index + 1).padStart(2, "0")} · {workflow.eyebrow}
                        </p>
                        <span className="text-xs font-medium text-[var(--color-tide-deep)]">
                          {workflow.availabilityLabel}
                        </span>
                      </div>
                      <h2 className="text-2xl font-semibold leading-[1.1] tracking-tight md:text-3xl lg:text-4xl">
                        {workflow.title}
                      </h2>
                      <a
                        href={`/book-a-demo?focus=${workflow.slug}`}
                        className="mt-2 inline-flex min-h-[44px] w-fit items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] px-4 py-2.5 text-sm font-medium text-[var(--color-tide-deep)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2"
                      >
                        Walk through this area
                        <ArrowRight className="size-4" aria-hidden />
                      </a>
                    </header>

                    <div
                      className={
                        Visual
                          ? `grid items-start gap-10 lg:gap-16 ${
                              visualSide === "right"
                                ? "lg:grid-cols-[minmax(0,1fr)_minmax(0,1.1fr)]"
                                : "lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]"
                            }`
                          : "grid items-start gap-10"
                      }
                    >
                      <div
                        className={`grid gap-6 ${
                          Visual && visualSide === "left" ? "lg:order-2" : ""
                        }`}
                      >
                        <p className="max-w-[62ch] text-base leading-relaxed text-[var(--color-text-muted)] md:text-lg">
                          {workflow.body}
                        </p>

                        <ul className="grid gap-3 md:grid-cols-3">
                          {workflow.features.map((feature) => (
                            <li
                              key={feature.title}
                              className="min-w-0 border-t border-[var(--color-line)] pt-3"
                            >
                              <p className="text-xs font-medium text-[var(--color-tide-deep)]">
                                {capabilityAvailabilityLabels[feature.availability]}
                              </p>
                              <h3 className="mt-2 text-base font-semibold tracking-tight">
                                {feature.title}
                              </h3>
                              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                                {feature.description}
                              </p>
                            </li>
                          ))}
                        </ul>

                        <dl className="grid gap-4 border-t border-[var(--color-border)] pt-5 text-sm leading-relaxed md:grid-cols-2">
                          <div>
                            <dt className="font-medium text-[var(--color-ink)]">
                              {workflowsPageContent.keepsTogetherLabel}
                            </dt>
                            <dd className="mt-1 text-[var(--color-text-muted)]">
                              {workflow.keepsTogether}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-medium text-[var(--color-ink)]">
                              {workflowsPageContent.boundaryLabel}
                            </dt>
                            <dd className="mt-1 text-[var(--color-text-muted)]">
                              {workflow.boundary}
                            </dd>
                          </div>
                        </dl>
                      </div>

                      {Visual && (
                        <div
                          className={`w-full ${visualSide === "left" ? "lg:order-1" : ""} ${
                            visualSide === "right" ? "lg:justify-self-end" : "lg:justify-self-start"
                          }`}
                        >
                          <Visual />
                        </div>
                      )}
                    </div>
                  </AnimateInView>
                </li>
              );
            })}
          </ol>
        </Section>
      </div>

      <Section className="pb-16 md:pb-20">
        <AnimateInView>
          <div className="border-t border-[var(--color-line)] pt-7 md:pt-10">
            <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-text-soft)]">
              {workflowsPageContent.rolloutPolicy.eyebrow}
            </p>
            <h2 className="mt-3 wrap-anywhere text-2xl font-semibold tracking-tight md:text-3xl">
              {workflowsPageContent.rolloutPolicy.title}
            </h2>
            <p className="mt-4 max-w-[66ch] leading-relaxed text-[var(--color-text-muted)]">
              {workflowsPageContent.rolloutPolicy.body}
            </p>
            <ul className="mt-6 grid gap-3 md:grid-cols-3">
              {workflowsPageContent.rolloutPolicy.items.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 border-t border-[var(--color-line)] pt-3 text-sm leading-relaxed text-[var(--color-text-muted)]"
                >
                  <span
                    aria-hidden
                    className="mt-2 inline-block h-1 w-1 shrink-0 rounded-full bg-[var(--color-tide-deep)]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
            <a className="home-text-link mt-4" href="/switching/">
              See the clinic setup paths <ArrowRight className="size-4" aria-hidden />
            </a>
          </div>
        </AnimateInView>
      </Section>

      <Section className="pb-24 md:pb-32">
        <div className="grid min-w-0 gap-6 border-t border-[var(--color-line)] py-8 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] md:items-center md:py-12">
          <div>
            <h2 className="max-w-[28ch] wrap-anywhere text-2xl font-semibold tracking-tight md:text-3xl">
              {workflowsPageContent.cta.title}
            </h2>
            <p className="mt-4 max-w-[54ch] leading-relaxed text-[var(--color-text-muted)]">
              {workflowsPageContent.cta.body}
            </p>
          </div>
          <div className="md:justify-self-end">
            <a
              href={workflowsPageContent.cta.href}
              className="inline-flex min-h-11 max-w-full items-center rounded-[var(--radius-md)] bg-[var(--color-ink)] px-5 py-3 text-sm font-medium text-[var(--color-canvas)] transition-colors hover:bg-[var(--color-tide-deep)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2"
            >
              {workflowsPageContent.cta.label} →
            </a>
          </div>
        </div>
      </Section>
    </SiteGuideMain>
  );
}

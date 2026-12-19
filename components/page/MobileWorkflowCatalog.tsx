"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowRight, ChevronDown, ChevronLeft, ChevronRight } from "lucide-react";
import AnalyticsMock from "@/components/visuals/AnalyticsMock";
import CheckoutMock from "@/components/visuals/CheckoutMock";
import OdontogramMock from "@/components/visuals/OdontogramMock";
import ScheduleMock from "@/components/visuals/ScheduleMock";
import {
  capabilityAvailabilityLabels,
  productCapabilities,
  workflowsPageContent,
  type CapabilityVisual,
} from "@/content/product-capabilities";
import {
  preferredWorkflowScrollBehavior,
  publishWorkflowChange,
  WORKFLOW_CHANGE_EVENT,
  WORKFLOW_DESKTOP_MEDIA_QUERY,
  whenWorkflowFallbackIsIdle,
  workflowChangeBehavior,
} from "@/components/page/workflow-navigation-state";

type ScrollRequest = {
  behavior: ScrollBehavior;
  slug: string;
};

const visualByKey: Record<CapabilityVisual, React.ComponentType> = {
  schedule: ScheduleMock,
  odontogram: OdontogramMock,
  checkout: CheckoutMock,
  analytics: AnalyticsMock,
};

const compactWorkflowLabels: Record<string, string> = {
  "run-the-day": "Run the day",
  "patient-care": "Patient care",
  "checkout-money": "Checkout",
  "patient-access": "Patient access",
  "clinic-operations": "Clinic ops",
  insights: "Insights",
  "organization-security": "Security",
};

function workflowFromHash() {
  const hash = window.location.hash.replace(/^#/, "");
  if (!hash) return productCapabilities[0];

  return productCapabilities.find(
    (workflow) => workflow.slug === hash || workflow.legacySlugs.includes(hash),
  );
}

function syncCompactIndex(root: HTMLDivElement, index: HTMLDivElement, header: Element) {
  const top = Math.max(65, header.getBoundingClientRect().height);
  index.style.top = `${top}px`;
  root.style.setProperty("--workflow-compact-inset", `${top + index.offsetHeight + 8}px`);
}

export default function MobileWorkflowCatalog() {
  const catalog = useRef<HTMLDivElement>(null);
  const stickyIndex = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(productCapabilities[0].slug);
  const [scrollRequest, setScrollRequest] = useState<ScrollRequest | null>(null);
  const activeIndex = Math.max(
    0,
    productCapabilities.findIndex((workflow) => workflow.slug === active),
  );

  useEffect(() => {
    const root = catalog.current;
    const index = stickyIndex.current;
    const header = document.querySelector("body > header");
    if (!root || !index || !header) return;

    const syncOffsets = () => syncCompactIndex(root, index, header);
    const observer = new ResizeObserver(syncOffsets);
    syncOffsets();
    observer.observe(header);
    observer.observe(index);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktopMedia = window.matchMedia(WORKFLOW_DESKTOP_MEDIA_QUERY);
    let enhanced = false;

    const openHashWorkflow = (event?: Event) => {
      if (!enhanced) return;
      const workflow = workflowFromHash();
      if (!workflow) return;

      setActive(workflow.slug);
      if (!desktopMedia.matches && (Boolean(event) || Boolean(window.location.hash))) {
        setScrollRequest({
          behavior: workflowChangeBehavior(event),
          slug: workflow.slug,
        });
      }
    };

    const syncOnMobile = (event: MediaQueryListEvent) => {
      if (!event.matches) openHashWorkflow();
    };

    const stopWaiting = whenWorkflowFallbackIsIdle(() => {
      enhanced = true;
      setReady(true);
      openHashWorkflow();
    });
    window.addEventListener("hashchange", openHashWorkflow);
    window.addEventListener("popstate", openHashWorkflow);
    window.addEventListener(WORKFLOW_CHANGE_EVENT, openHashWorkflow);
    desktopMedia.addEventListener("change", syncOnMobile);
    return () => {
      stopWaiting();
      window.removeEventListener("hashchange", openHashWorkflow);
      window.removeEventListener("popstate", openHashWorkflow);
      window.removeEventListener(WORKFLOW_CHANGE_EVENT, openHashWorkflow);
      desktopMedia.removeEventListener("change", syncOnMobile);
    };
  }, []);

  useEffect(() => {
    if (!scrollRequest || scrollRequest.slug !== active) return;
    if (window.matchMedia(WORKFLOW_DESKTOP_MEDIA_QUERY).matches) return;

    const frame = window.requestAnimationFrame(() => {
      const header = document.querySelector("body > header");
      if (catalog.current && stickyIndex.current && header) {
        syncCompactIndex(catalog.current, stickyIndex.current, header);
      }
      document.getElementById(active)?.scrollIntoView({
        behavior: scrollRequest.behavior,
        block: "start",
        inline: "nearest",
      });
      setScrollRequest(null);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [active, scrollRequest]);

  function selectWorkflow(slug: string) {
    publishWorkflowChange(slug, preferredWorkflowScrollBehavior());
  }

  // At an endpoint, leave focus on the step just used, but skip unavailable steps on Tab.
  const previous = activeIndex > 0 ? productCapabilities[activeIndex - 1] : undefined;
  const next =
    activeIndex < productCapabilities.length - 1 ? productCapabilities[activeIndex + 1] : undefined;

  return (
    <div
      ref={catalog}
      data-workflow-mobile-ready={ready || undefined}
      className="workflow-compact-catalog [overflow-anchor:none]"
      data-testid="mobile-workflow-catalog"
    >
      <div
        ref={stickyIndex}
        className="sticky top-[65px] z-30 border-y border-[var(--color-line)] bg-[color-mix(in_srgb,var(--color-surface-raised)_96%,transparent)] backdrop-blur-md"
      >
        <nav
          aria-label="Workflow shortcuts"
          className="workflow-static-only workflow-fallback-links mx-auto max-w-[1200px] overflow-x-auto px-4 md:px-10"
        >
          <ul className="flex min-h-[3.25rem] w-max items-center gap-2">
            {productCapabilities.map((workflow) => (
              <li key={workflow.slug}>
                <a
                  href={`#${workflow.slug}`}
                  className="home-text-link rounded-[var(--radius-md)] px-3"
                >
                  {workflow.eyebrow}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <div className="workflow-script-only workflow-selector-container text-sm">
          <nav
            aria-label="Workflow sections"
            className="workflow-selector-nav mx-auto flex w-full max-w-[1200px] items-center gap-2 px-4 py-2 md:px-10"
          >
            <button
              type="button"
              onClick={() => previous && selectWorkflow(previous.slug)}
              aria-disabled={!previous}
              tabIndex={previous ? undefined : -1}
              aria-label="Previous workflow"
              className="workflow-selector-step inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-tide-deep)] transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:focus-visible:opacity-100 aria-disabled:focus-visible:[&>svg]:opacity-35"
            >
              <ChevronLeft className="size-4" aria-hidden />
            </button>

            <div className="relative min-w-0 flex-1">
              <label htmlFor="workflow-section-select" className="sr-only">
                Choose a workflow section
              </label>
              <select
                id="workflow-section-select"
                data-testid="workflow-section-select"
                value={active}
                onChange={(event) => selectWorkflow(event.target.value)}
                className="workflow-selector-field min-h-[44px] w-full appearance-none rounded-[var(--radius-md)] border border-[var(--color-border-strong)] bg-[var(--color-surface-raised)] py-2 pl-3 pr-10 text-sm font-semibold text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2"
              >
                {productCapabilities.map((workflow, index) => (
                  <option key={workflow.slug} value={workflow.slug}>
                    {String(index + 1).padStart(2, "0")}/{productCapabilities.length} ·{" "}
                    {compactWorkflowLabels[workflow.slug] ?? workflow.eyebrow}
                  </option>
                ))}
              </select>
              <ChevronDown
                aria-hidden
                className="workflow-selector-chevron pointer-events-none absolute right-3 top-1/2 size-4 -translate-y-1/2 text-[var(--color-tide-deep)]"
              />
            </div>

            <button
              type="button"
              onClick={() => next && selectWorkflow(next.slug)}
              aria-disabled={!next}
              tabIndex={next ? undefined : -1}
              aria-label="Next workflow"
              className="workflow-selector-step inline-flex size-11 shrink-0 items-center justify-center rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] text-[var(--color-tide-deep)] transition-colors hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2 aria-disabled:cursor-not-allowed aria-disabled:opacity-35 aria-disabled:focus-visible:opacity-100 aria-disabled:focus-visible:[&>svg]:opacity-35"
            >
              <ChevronRight className="size-4" aria-hidden />
            </button>
          </nav>
        </div>
      </div>

      <section
        className="px-4 pb-20 pt-4 md:px-10 md:pb-24 md:pt-6"
        aria-labelledby="mobile-workflow-index-title"
      >
        <div className="mx-auto max-w-[1200px]">
          <h2 id="mobile-workflow-index-title" className="sr-only">
            Explore the clinic workflows
          </h2>

          <ol className="grid gap-3">
            {productCapabilities.map((workflow, index) => {
              const isActive = active === workflow.slug;
              const Visual = workflow.visual ? visualByKey[workflow.visual] : undefined;
              const panelId = `mobile-workflow-panel-${workflow.slug}`;
              const buttonId = `mobile-workflow-button-${workflow.slug}`;

              return (
                <li
                  key={workflow.slug}
                  id={workflow.slug}
                  tabIndex={-1}
                  className={`scroll-mt-[max(9rem,var(--workflow-compact-inset,0px))] min-w-0 overflow-hidden border-t bg-[var(--color-surface-raised)] transition-colors ${
                    isActive ? "border-[var(--color-tide)]" : "border-[var(--color-border)]"
                  }`}
                >
                  {workflow.legacySlugs.map((legacySlug) => (
                    <span key={legacySlug} id={legacySlug} aria-hidden />
                  ))}
                  <h3 className="workflow-script-only">
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isActive}
                      aria-controls={panelId}
                      aria-current={isActive ? "location" : undefined}
                      onClick={() => selectWorkflow(workflow.slug)}
                      className="flex min-h-[72px] w-full items-center gap-3 px-4 py-3 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[var(--color-tide-deep)]"
                    >
                      <span className="text-detail-10 font-semibold tabular-nums text-[var(--color-text-soft)]">
                        {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-semibold leading-snug text-[var(--color-text)]">
                          {workflow.eyebrow}
                        </span>
                        <span className="mt-1 block text-detail-11 font-medium text-[var(--color-tide-deep)]">
                          {capabilityAvailabilityLabels[workflow.availability]}
                        </span>
                      </span>
                      <ChevronDown
                        aria-hidden
                        className={`size-4 shrink-0 text-[var(--color-tide-deep)] transition-transform ${
                          isActive ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                  </h3>

                  <section
                    id={panelId}
                    aria-labelledby={buttonId}
                    hidden={!isActive}
                    className="workflow-script-only border-t border-[var(--color-border)] px-4 pb-6 pt-5"
                  >
                    {isActive && (
                      <>
                        <h4 className="wrap-anywhere text-2xl font-semibold leading-[1.12] tracking-tight">
                          {workflow.title}
                        </h4>
                        <p className="mt-4 text-base leading-relaxed text-[var(--color-text-muted)]">
                          {workflow.summary}
                        </p>
                        <a
                          href={`/book-a-demo?focus=${workflow.slug}`}
                          className="mt-5 inline-flex min-h-[44px] items-center gap-2 rounded-[var(--radius-md)] border border-[var(--color-border)] bg-[var(--color-canvas)] px-4 py-2.5 text-sm font-medium text-[var(--color-tide-deep)] transition-colors hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-hover)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2"
                        >
                          Walk through this area
                          <ArrowRight className="size-4" aria-hidden />
                        </a>

                        <ul className="mt-6 grid gap-3">
                          {workflow.features.map((feature) => (
                            <li
                              key={feature.title}
                              className="border-t border-[var(--color-line)] pt-3"
                            >
                              <p className="text-detail-11 font-medium text-[var(--color-tide-deep)]">
                                {capabilityAvailabilityLabels[feature.availability]}
                              </p>
                              <h5 className="mt-1.5 wrap-anywhere text-sm font-semibold tracking-tight">
                                {feature.title}
                              </h5>
                              <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                                {feature.description}
                              </p>
                            </li>
                          ))}
                        </ul>

                        <dl className="mt-6 grid gap-4 border-t border-[var(--color-border)] pt-5 text-sm leading-relaxed">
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

                        {Visual && (
                          <div className="mt-7 w-full overflow-hidden rounded-[var(--radius-lg)]">
                            <Visual />
                          </div>
                        )}
                      </>
                    )}
                  </section>
                  <div className="workflow-static-only px-4 py-5 md:px-6">
                    <p className="text-xs font-medium text-[var(--color-tide-deep)]">
                      {capabilityAvailabilityLabels[workflow.availability]}
                    </p>
                    <h3 className="mt-2 text-lg font-semibold text-[var(--color-text)]">
                      {workflow.eyebrow}
                    </h3>
                    <p className="mt-2 max-w-[72ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
                      {workflow.summary}
                    </p>
                    <p className="mt-3 max-w-[72ch] border-t border-[var(--color-line)] pt-3 text-sm leading-relaxed text-[var(--color-text-muted)]">
                      <span className="mr-1 font-semibold text-[var(--color-text)]">
                        {workflowsPageContent.boundaryLabel}:
                      </span>
                      {workflow.boundary}
                    </p>
                    <a
                      href={`/book-a-demo?focus=${workflow.slug}`}
                      className="home-text-link mt-2"
                      aria-label={`Walk through this area: ${workflow.eyebrow}`}
                    >
                      Walk through this area
                    </a>
                  </div>
                </li>
              );
            })}
          </ol>
        </div>
      </section>
    </div>
  );
}

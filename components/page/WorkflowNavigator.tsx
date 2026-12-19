"use client";

import { useEffect, useRef, useState } from "react";
import { productCapabilities } from "@/content/product-capabilities";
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
  transferFocus: boolean;
};

export default function WorkflowNavigator() {
  const stickyIndex = useRef<HTMLDivElement>(null);
  const [ready, setReady] = useState(false);
  const [active, setActive] = useState(productCapabilities[0].slug);
  const [scrollRequest, setScrollRequest] = useState<ScrollRequest | null>(null);

  useEffect(() => {
    const index = stickyIndex.current;
    const header = document.querySelector("body > header");
    if (!index || !header) return;

    const syncTop = () => {
      index.style.top = `${Math.max(65, header.getBoundingClientRect().height)}px`;
    };
    const observer = new ResizeObserver(syncTop);
    syncTop();
    observer.observe(header);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const desktopMedia = window.matchMedia(WORKFLOW_DESKTOP_MEDIA_QUERY);
    let enhanced = false;

    const syncFromHash = (event?: Event) => {
      if (!enhanced) return;
      const hash = window.location.hash.replace(/^#/, "");
      const hashWorkflow = hash
        ? productCapabilities.find(
            (workflow) => workflow.slug === hash || workflow.legacySlugs.includes(hash),
          )
        : productCapabilities[0];

      if (!hashWorkflow) return;
      setActive(hashWorkflow.slug);
      if (desktopMedia.matches && (Boolean(event) || Boolean(hash))) {
        setScrollRequest({
          behavior: workflowChangeBehavior(event),
          slug: hashWorkflow.slug,
          transferFocus: document.activeElement === document.getElementById(hashWorkflow.slug),
        });
      }
    };

    const syncOnDesktop = (event: MediaQueryListEvent) => {
      if (event.matches) syncFromHash();
    };

    const stopWaiting = whenWorkflowFallbackIsIdle(() => {
      enhanced = true;
      setReady(true);
      syncFromHash();
    });
    window.addEventListener("hashchange", syncFromHash);
    window.addEventListener("popstate", syncFromHash);
    window.addEventListener(WORKFLOW_CHANGE_EVENT, syncFromHash);
    desktopMedia.addEventListener("change", syncOnDesktop);

    const sections = productCapabilities
      .map((workflow) => document.getElementById(`desktop-${workflow.slug}`))
      .filter((section): section is HTMLElement => section !== null);

    const observer = new IntersectionObserver(
      (entries) => {
        if (!enhanced) return;
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];

        const slug = visible?.target.id.replace(/^desktop-/, "");
        if (slug) setActive(slug);
      },
      {
        rootMargin: "-22% 0px -62% 0px",
        threshold: [0, 0.2, 0.5],
      },
    );

    for (const section of sections) observer.observe(section);
    return () => {
      stopWaiting();
      observer.disconnect();
      window.removeEventListener("hashchange", syncFromHash);
      window.removeEventListener("popstate", syncFromHash);
      window.removeEventListener(WORKFLOW_CHANGE_EVENT, syncFromHash);
      desktopMedia.removeEventListener("change", syncOnDesktop);
    };
  }, []);

  useEffect(() => {
    if (!scrollRequest || scrollRequest.slug !== active) return;
    if (!window.matchMedia(WORKFLOW_DESKTOP_MEDIA_QUERY).matches) return;

    const frame = window.requestAnimationFrame(() => {
      const section = document.getElementById(`desktop-${active}`);
      const index = stickyIndex.current;
      if (section && index) {
        if (
          scrollRequest.transferFocus &&
          (document.activeElement === document.body ||
            document.activeElement === document.getElementById(active))
        ) {
          section.focus({ preventScroll: true });
        }
        const stickyBottom = parseFloat(getComputedStyle(index).top) + index.offsetHeight;
        const defaultInset = parseFloat(getComputedStyle(section).scrollMarginTop);
        window.scrollTo({
          top:
            window.scrollY +
            section.getBoundingClientRect().top -
            Math.max(defaultInset, stickyBottom + 8),
          behavior: scrollRequest.behavior,
        });
      }
      setScrollRequest(null);
    });

    return () => window.cancelAnimationFrame(frame);
  }, [active, scrollRequest]);

  function selectWorkflow(slug: string) {
    publishWorkflowChange(slug, preferredWorkflowScrollBehavior());
  }

  return (
    <div
      ref={stickyIndex}
      data-workflow-desktop-ready={ready || undefined}
      className="sticky top-[65px] z-30 border-y border-[var(--color-line)] bg-[color-mix(in_srgb,var(--color-surface-raised)_94%,transparent)] shadow-[var(--shadow-1)] backdrop-blur-md"
    >
      <nav
        aria-label="Workflow sections"
        className="mx-auto flex w-full max-w-[1200px] flex-wrap gap-1 px-10 py-2"
      >
        {productCapabilities.map((workflow, index) => {
          const isActive = active === workflow.slug;
          return (
            <a
              key={workflow.slug}
              href={`#${workflow.slug}`}
              onClick={(event) => {
                event.preventDefault();
                selectWorkflow(workflow.slug);
              }}
              aria-current={isActive ? "location" : undefined}
              className={`flex min-h-[44px] shrink-0 items-center gap-2 rounded-[var(--radius-md)] px-3 py-2 text-xs font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-tide-deep)] focus-visible:ring-offset-2 ${
                isActive
                  ? "bg-[var(--color-ink)] text-[var(--color-canvas)]"
                  : "text-[var(--color-text-muted)] hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
              }`}
            >
              <span
                aria-hidden
                className={isActive ? "opacity-70" : "text-[var(--color-text-soft)]"}
              >
                {String(index + 1).padStart(2, "0")}
              </span>
              <span>{workflow.eyebrow}</span>
            </a>
          );
        })}
      </nav>
    </div>
  );
}

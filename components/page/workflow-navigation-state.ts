export const WORKFLOW_CHANGE_EVENT = "oralstack:workflow-change";
export const WORKFLOW_DESKTOP_MEDIA_QUERY = "(min-width: 80rem)";

export type WorkflowChangeDetail = {
  behavior: ScrollBehavior;
};

export function preferredWorkflowScrollBehavior(): ScrollBehavior {
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
}

export function publishWorkflowChange(slug: string, behavior: ScrollBehavior) {
  if (window.location.hash !== `#${slug}`) {
    window.history.pushState(null, "", `#${slug}`);
  }

  window.dispatchEvent(
    new CustomEvent<WorkflowChangeDetail>(WORKFLOW_CHANGE_EVENT, {
      detail: { behavior },
    }),
  );
}

export function workflowChangeBehavior(event?: Event): ScrollBehavior {
  if (event instanceof CustomEvent) {
    const detail = event.detail as Partial<WorkflowChangeDetail> | undefined;
    if (detail?.behavior === "smooth" || detail?.behavior === "auto") {
      return detail.behavior;
    }
  }

  return "auto";
}

// Do not hide a focused native control. Fragment targets still enhance, with
// focus kept on the corresponding section. Recheck on
// the next frame so the browser has assigned focus after focusout.
export function whenWorkflowFallbackIsIdle(onReady: () => void) {
  let frame = 0;
  const stopWaiting = () => {
    window.cancelAnimationFrame(frame);
    document.removeEventListener("focusout", afterFocusMoves);
  };
  const checkFocus = () => {
    if (document.activeElement?.closest(".workflow-static-only")) return;
    stopWaiting();
    if (!isReadingStaticWorkflow()) onReady();
  };
  const afterFocusMoves = () => {
    window.cancelAnimationFrame(frame);
    frame = window.requestAnimationFrame(checkFocus);
  };
  document.addEventListener("focusout", afterFocusMoves);
  checkFocus();
  return stopWaiting;
}

// A reader farther into the fallback should not lose the text they are on.
// A native deep link normally aligns to the target's scroll margin; it still
// enhances unless the reader has moved well past that starting position.
function isReadingStaticWorkflow() {
  if (window.scrollY === 0) return false;
  const fragment = document.getElementById(window.location.hash.slice(1));
  const target = fragment?.closest(".workflow-compact-catalog li[id]");
  if (target) {
    const nativeInset = parseFloat(getComputedStyle(fragment || target).scrollMarginTop);
    return target.getBoundingClientRect().top < nativeInset - 48;
  }
  const catalog = document.querySelector(".workflow-compact-catalog");
  const first = catalog?.querySelector("li[id]");
  const index = catalog?.querySelector("nav[aria-label='Workflow shortcuts']");
  return Boolean(
    first && index && first.getBoundingClientRect().top < index.getBoundingClientRect().bottom,
  );
}

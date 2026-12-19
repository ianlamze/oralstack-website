"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { ShieldCheck, Menu, X, ChevronDown, ArrowRight } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import Section from "@/components/primitives/Section";
import Wordmark from "@/components/ui/Wordmark";

type ProductArea = {
  href: string;
  label: string;
  desc: string;
};

const productAreas: ProductArea[] = [
  {
    href: "/workflows#run-the-day",
    label: "Run the day",
    desc: "Command, appointments, inbox, requests and daily huddle.",
  },
  {
    href: "/workflows#patient-care",
    label: "Patient care",
    desc: "Patient folders, charting, treatment plans and perio.",
  },
  {
    href: "/workflows#checkout-money",
    label: "Checkout & money",
    desc: "Reviewed checkout, receipts, billing tasks and receivables.",
  },
  {
    href: "/workflows#patient-access",
    label: "Patient access",
    desc: "Intake, portal, find-a-time requests and secure messaging.",
  },
  {
    href: "/workflows#clinic-operations",
    label: "Clinic operations",
    desc: "Inventory, estimated usage, lab, suppliers and staff ops.",
  },
  {
    href: "/workflows#insights",
    label: "Insights",
    desc: "Clinic KPIs, reports and read-only provider performance.",
  },
  {
    href: "/workflows#organization-security",
    label: "Organization & security",
    desc: "People, roles, settings, access controls and audit history.",
  },
];

const clinicLinks = [
  { href: "/for-solo-clinics", label: "For one clinic" },
  { href: "/for-multi-clinic", label: "For clinic groups" },
];

const mobileLinks = [
  { href: "/customers", label: "Customers" },
  { href: "/switching", label: "Switching & setup" },
  { href: "/integrations", label: "Connections" },
  { href: "/security", label: "Security" },
  { href: "/pricing", label: "Pricing" },
  { href: "/faq", label: "FAQ" },
  { href: "/about", label: "About" },
  { href: "/changelog", label: "Changelog" },
];

const mobileTrigger =
  "inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] p-2 text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-tinted)] lg:hidden";

const productTrigger =
  "inline-flex min-h-[44px] items-center gap-1 rounded-[var(--radius-md)] px-3 py-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]";

export default function Nav() {
  const [openMenu, setOpenMenu] = useState<"product" | null>(null);
  const [productReady, setProductReady] = useState(false);
  const productFallbackRef = useRef<HTMLAnchorElement | null>(null);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerReady, setDrawerReady] = useState(false);
  const fallbackRef = useRef<HTMLDetailsElement | null>(null);
  const [productExpanded, setProductExpanded] = useState(true);
  const closeTimer = useRef<number | null>(null);
  const productTriggerRef = useRef<HTMLButtonElement | null>(null);
  const productPanelRef = useRef<HTMLDivElement | null>(null);
  const homeRef = useRef<HTMLAnchorElement | null>(null);
  const hamburgerRef = useRef<HTMLButtonElement | null>(null);
  const drawerRef = useRef<HTMLDivElement | null>(null);
  const drawerCloseRef = useRef<HTMLButtonElement | null>(null);

  const insideProductMenu = useCallback((target: EventTarget | null) => {
    return (
      target instanceof Node &&
      (target === productTriggerRef.current || Boolean(productPanelRef.current?.contains(target)))
    );
  }, []);

  const openProductMenu = () => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenMenu("product");
  };

  const scheduleCloseMenu = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = window.setTimeout(() => {
      closeTimer.current = null;
      if (!insideProductMenu(document.activeElement)) setOpenMenu(null);
    }, 120);
  };

  const closeMenu = useCallback(() => {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setOpenMenu(null);
  }, []);

  const closeDrawer = useCallback(() => {
    setDrawerOpen(false);
    hamburgerRef.current?.focus();
  }, []);

  useEffect(() => {
    // Do not replace an open or focused menu if the page was used before hydration.
    if (productFallbackRef.current !== document.activeElement) {
      setProductReady(true);
    }
    const fallback = fallbackRef.current;
    if (fallback && !fallback.open && !fallback.contains(document.activeElement)) {
      setDrawerReady(true);
    }
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || drawerOpen) return;
      if (openMenu === "product") {
        if (insideProductMenu(document.activeElement)) productTriggerRef.current?.focus();
        closeMenu();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [openMenu, drawerOpen, closeMenu, insideProductMenu]);

  useEffect(() => {
    if (!drawerOpen) return;

    // Match Tailwind's lg breakpoint: after the drawer is hidden, desktop owns navigation.
    const desktop = window.matchMedia("(min-width: 64rem)");
    const dismissOnDesktop = () => {
      if (!desktop.matches) return;
      const focus = document.activeElement;
      if (focus === document.body || drawerRef.current?.contains(focus)) {
        homeRef.current?.focus({ preventScroll: true });
      }
      setDrawerOpen(false);
    };
    if (desktop.matches) {
      dismissOnDesktop();
      return;
    }
    desktop.addEventListener("change", dismissOnDesktop);

    const original = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const focusFrame = window.requestAnimationFrame(() => {
      if (!desktop.matches) drawerCloseRef.current?.focus();
    });
    const onKey = (event: KeyboardEvent) => {
      if (desktop.matches) return;
      if (event.key === "Escape") {
        event.preventDefault();
        closeDrawer();
        return;
      }

      if (event.key !== "Tab") return;

      const drawer = drawerRef.current;
      if (!drawer) return;

      const focusable = Array.from(
        drawer.querySelectorAll<HTMLElement>(
          'a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])',
        ),
      ).filter((element) => element.getClientRects().length > 0);

      if (focusable.length === 0) {
        event.preventDefault();
        return;
      }

      const first = focusable[0];
      const last = focusable[focusable.length - 1];
      const active = document.activeElement;

      if (event.shiftKey && (active === first || !drawer.contains(active))) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && (active === last || !drawer.contains(active))) {
        event.preventDefault();
        first.focus();
      }
    };

    document.addEventListener("keydown", onKey);
    return () => {
      desktop.removeEventListener("change", dismissOnDesktop);
      window.cancelAnimationFrame(focusFrame);
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = original;
    };
  }, [drawerOpen, closeDrawer]);

  const productOpen = openMenu === "product";

  return (
    <header className="sticky top-0 z-50 border-b border-[var(--color-line)] bg-[var(--color-surface-raised)]">
      <Section className="py-2.5">
        <div className="flex items-center justify-between gap-4">
          <a ref={homeRef} href="/" aria-label="Oralstack home" className="inline-flex shrink-0">
            <Wordmark size="md" />
          </a>

          {/* On narrow desktops, allow a second row without covering anchor targets. */}
          <nav className="hidden items-center gap-1 [&>:not(#product-mega)]:text-sm lg:flex lg:max-[73rem]:min-w-0 lg:max-[73rem]:flex-wrap lg:max-[73rem]:justify-end lg:max-[73rem]:gap-y-0 lg:max-[73rem]:[&>:not(#product-mega)]:py-[clamp(0.1875rem,calc(0.8125rem_-_0.3125rem_*_var(--site-type-scale)),0.5rem)]">
            {productReady ? (
              <button
                ref={productTriggerRef}
                type="button"
                aria-expanded={productOpen}
                aria-controls="product-mega"
                onClick={(event) => {
                  if (event.detail === 0 && productOpen) closeMenu();
                  else openProductMenu();
                }}
                onBlur={(event) => {
                  if (productOpen && !insideProductMenu(event.relatedTarget)) closeMenu();
                }}
                onMouseEnter={openProductMenu}
                onMouseLeave={scheduleCloseMenu}
                className={productTrigger}
              >
                Product
                <ChevronDown
                  className={`h-3.5 w-3.5 transition-transform duration-150 ${
                    productOpen ? "rotate-180" : ""
                  }`}
                  aria-hidden
                />
              </button>
            ) : (
              <a ref={productFallbackRef} href="/workflows" className={productTrigger}>
                Product
                <ChevronDown className="invisible h-3.5 w-3.5" aria-hidden />
              </a>
            )}
            {productOpen && (
              <motion.div
                ref={productPanelRef}
                id="product-mega"
                role="region"
                aria-label="Product"
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                onMouseEnter={openProductMenu}
                onMouseLeave={scheduleCloseMenu}
                onBlur={(event) => {
                  if (!insideProductMenu(event.relatedTarget)) closeMenu();
                }}
                className="absolute inset-x-0 top-full z-50 hidden px-6 pt-3 md:px-10 lg:block"
              >
                <div className="mx-auto w-full max-w-[1100px]">
                  {/* Leave room for the wrapped masthead and the gap above the panel. */}
                  <div className="max-h-[calc(100dvh-8rem)] overflow-y-auto overscroll-contain rounded-[var(--radius-lg)] border border-[var(--color-border)] bg-[var(--color-surface-raised)] shadow-[var(--shadow-elevated)]">
                    <div className="grid md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
                      <div className="p-6 md:p-7">
                        <p className="mb-4 text-detail-10 font-medium uppercase tracking-[0.18em] text-[var(--color-text-soft)]">
                          Clinic system
                        </p>
                        <ul className="grid gap-1 sm:grid-cols-2">
                          {productAreas.map(({ href, label, desc }) => (
                            <li key={label}>
                              <a
                                href={href}
                                onClick={closeMenu}
                                className="group flex gap-3 rounded-[var(--radius-md)] p-3 hover:bg-[var(--color-canvas-tinted)] transition-colors"
                              >
                                <span className="grid gap-0.5">
                                  <span className="text-sm font-medium text-[var(--color-text)]">
                                    {label}
                                  </span>
                                  <span className="text-xs text-[var(--color-text-muted)] leading-snug">
                                    {desc}
                                  </span>
                                </span>
                              </a>
                            </li>
                          ))}
                        </ul>

                        <div className="mt-5 grid gap-3 border-t border-[var(--color-border)] pt-4 text-xs">
                          <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
                            <span className="font-medium uppercase tracking-[0.14em] text-[var(--color-text-soft)]">
                              Clinic fit
                            </span>
                            <a
                              href="/for-solo-clinics"
                              onClick={closeMenu}
                              className="font-medium text-[var(--color-tide-deep)] transition-colors hover:text-[var(--color-text)]"
                            >
                              For one clinic →
                            </a>
                            <a
                              href="/for-multi-clinic"
                              onClick={closeMenu}
                              className="font-medium text-[var(--color-tide-deep)] transition-colors hover:text-[var(--color-text)]"
                            >
                              For clinic groups →
                            </a>
                          </div>
                          <div className="flex flex-wrap gap-x-5 gap-y-2">
                            <a
                              href="/customers"
                              onClick={closeMenu}
                              className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                            >
                              Customers →
                            </a>
                            <a
                              href="/integrations"
                              onClick={closeMenu}
                              className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                            >
                              Integrations →
                            </a>
                            <a
                              href="/security"
                              onClick={closeMenu}
                              className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                            >
                              Security →
                            </a>
                            <a
                              href="/faq"
                              onClick={closeMenu}
                              className="text-[var(--color-text-muted)] hover:text-[var(--color-text)] transition-colors"
                            >
                              FAQ →
                            </a>
                          </div>
                        </div>
                      </div>

                      <a
                        href="/switching"
                        onClick={closeMenu}
                        className="group relative grid content-between gap-6 border-t border-[var(--color-border)] p-6 transition-colors hover:bg-[var(--color-surface-hover)] md:border-l md:border-t-0 md:p-7"
                      >
                        <div>
                          <p className="text-detail-10 font-medium uppercase tracking-[0.18em] text-[var(--color-text-soft)]">
                            Guided clinic setup
                          </p>
                          <h3 className="mt-3 text-base font-semibold leading-snug text-[var(--color-text)]">
                            Start with Oralstack as your clinic system.
                          </h3>
                          <p className="mt-2 text-xs leading-relaxed text-[var(--color-text-muted)]">
                            We map the clinic day with your team, configure the core workflows, and
                            review any existing-system connection you need.
                          </p>
                        </div>

                        <div className="grid gap-2 text-xs text-[var(--color-text-muted)]">
                          {[
                            "Standalone clinic configuration",
                            "Patient and schedule setup",
                            "Optional connections reviewed",
                          ].map((point) => (
                            <span key={point} className="flex items-center gap-2">
                              <ShieldCheck
                                className="h-3.5 w-3.5 text-[var(--color-tide-deep)]"
                                aria-hidden
                              />
                              {point}
                            </span>
                          ))}
                        </div>

                        <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--color-tide-deep)] transition-all group-hover:gap-2">
                          See guided setup <ArrowRight className="h-3 w-3" aria-hidden />
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            <a
              href="/customers"
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
            >
              Customers
            </a>
            <a
              href="/switching"
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
            >
              Switching & setup
            </a>
            <a
              href="/security"
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
            >
              Security
            </a>
            <a
              href="/pricing"
              className="inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-hover)] hover:text-[var(--color-text)]"
            >
              Pricing
            </a>
            <a
              href="/book-a-demo"
              className="ml-2 inline-flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2 text-sm font-semibold text-[var(--color-tide-deep)] underline-offset-4 hover:underline"
            >
              Request a walkthrough
            </a>
          </nav>

          {drawerReady ? (
            <button
              ref={hamburgerRef}
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open menu"
              aria-expanded={drawerOpen}
              aria-controls={drawerOpen ? "mobile-drawer" : undefined}
              className={mobileTrigger}
            >
              <Menu className="h-6 w-6" aria-hidden />
            </button>
          ) : (
            <details ref={fallbackRef} className="lg:hidden" suppressHydrationWarning>
              <summary
                aria-label="Browse site"
                className={`${mobileTrigger} cursor-pointer list-none [&::-webkit-details-marker]:hidden`}
              >
                <Menu className="h-6 w-6" aria-hidden />
              </summary>
              <nav
                aria-label="Site navigation"
                className="absolute inset-x-0 top-full max-h-[calc(100dvh-5rem)] overflow-y-auto overscroll-contain border-b border-[var(--color-border)] bg-[var(--color-surface-raised)] px-4 py-3 shadow-[var(--shadow-1)]"
              >
                {clinicLinks.map(({ href, label }) => (
                  <DrawerLink key={href} href={href}>
                    {label}
                  </DrawerLink>
                ))}
                <DrawerLink href="/workflows">Workflows</DrawerLink>
                {mobileLinks.map(({ href, label }) => (
                  <DrawerLink key={href} href={href}>
                    {label}
                  </DrawerLink>
                ))}
                <DrawerLink href="/book-a-demo">Request a walkthrough</DrawerLink>
              </nav>
            </details>
          )}
        </div>
      </Section>

      <AnimatePresence>
        {drawerOpen && (
          <>
            <motion.button
              key="backdrop"
              type="button"
              aria-label="Close menu"
              onClick={closeDrawer}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              className="fixed inset-0 z-40 bg-[color-mix(in_srgb,var(--color-ink-deep)_44%,transparent)] lg:hidden"
            />
            <motion.div
              ref={drawerRef}
              key="drawer"
              id="mobile-drawer"
              role="dialog"
              aria-modal="true"
              aria-label="Site navigation"
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
              className="fixed inset-y-0 right-0 z-50 flex w-[88vw] max-w-[380px] flex-col bg-[var(--color-surface-raised)] shadow-[var(--shadow-elevated)] lg:hidden"
            >
              <div className="flex items-center justify-between border-b border-[var(--color-border)] px-5 pb-3 pt-5">
                <Wordmark size="sm" />
                <button
                  ref={drawerCloseRef}
                  type="button"
                  onClick={closeDrawer}
                  aria-label="Close menu"
                  className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center rounded-[var(--radius-md)] p-2 text-[var(--color-ink)] transition-colors hover:bg-[var(--color-canvas-tinted)]"
                >
                  <X className="h-5 w-5" aria-hidden />
                </button>
              </div>

              <nav className="flex-1 overflow-y-auto px-3 py-4">
                <div className="mb-3 border-b border-[var(--color-border)] pb-3">
                  <p className="px-3 pb-1 text-detail-10 font-medium uppercase tracking-[0.16em] text-[var(--color-text-soft)]">
                    Choose by clinic shape
                  </p>
                  {clinicLinks.map(({ href, label }) => (
                    <DrawerLink key={href} href={href} onNavigate={closeDrawer}>
                      {label}
                    </DrawerLink>
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => setProductExpanded((v) => !v)}
                  aria-expanded={productExpanded}
                  aria-controls="drawer-product"
                  className="flex w-full items-center justify-between rounded-[var(--radius-md)] px-3 py-3 text-base font-medium hover:bg-[var(--color-canvas-tinted)] transition-colors"
                >
                  Product
                  <ChevronDown
                    className={`h-4 w-4 text-[var(--color-text-soft)] transition-transform duration-150 ${
                      productExpanded ? "rotate-180" : ""
                    }`}
                    aria-hidden
                  />
                </button>
                <AnimatePresence initial={false}>
                  {productExpanded && (
                    <motion.ul
                      id="drawer-product"
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                      className="mb-2 grid gap-1 overflow-hidden"
                    >
                      {productAreas.map(({ href, label, desc }) => (
                        <li key={label}>
                          <a
                            href={href}
                            onClick={closeDrawer}
                            className="flex gap-3 rounded-[var(--radius-md)] px-3 py-2.5 hover:bg-[var(--color-canvas-tinted)] transition-colors"
                          >
                            <span className="grid gap-0.5">
                              <span className="text-sm font-medium text-[var(--color-text)]">
                                {label}
                              </span>
                              <span className="text-xs leading-snug text-[var(--color-text-muted)]">
                                {desc}
                              </span>
                            </span>
                          </a>
                        </li>
                      ))}
                    </motion.ul>
                  )}
                </AnimatePresence>
                {mobileLinks.map(({ href, label }) => (
                  <DrawerLink key={href} href={href} onNavigate={closeDrawer}>
                    {label}
                  </DrawerLink>
                ))}
              </nav>

              <div className="border-t border-[var(--color-border)] p-4">
                <a
                  href="/book-a-demo"
                  onClick={closeDrawer}
                  className="flex min-h-[48px] items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-ink)] px-4 py-3 font-medium text-[var(--color-canvas)] hover:bg-[var(--color-tide-deep)] transition-colors"
                >
                  Request a walkthrough
                </a>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </header>
  );
}

function DrawerLink({
  href,
  onNavigate,
  children,
}: {
  href: string;
  onNavigate?: () => void;
  children: React.ReactNode;
}) {
  return (
    <a
      href={href}
      onClick={onNavigate}
      className="flex min-h-[44px] items-center rounded-[var(--radius-md)] px-3 py-2.5 text-base text-[var(--color-text)] hover:bg-[var(--color-canvas-tinted)] transition-colors"
    >
      {children}
    </a>
  );
}

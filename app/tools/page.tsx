import type { Metadata } from "next";
import {
  ArrowRight,
  BarChart3,
  Boxes,
  Building2,
  CalendarClock,
  Receipt,
  ShieldCheck,
  Stethoscope,
  UserRoundCheck,
  type LucideIcon,
} from "lucide-react";
import PageHeader from "@/components/page/PageHeader";
import { SiteGuideMain } from "@/components/primitives/SiteGuideTypography";
import Section from "@/components/primitives/Section";

export const metadata: Metadata = {
  title: "Product feature guide",
  description:
    "A current guide to the Oralstack app: clinic-day workflows, patient care, checkout, patient access, operations, insights, and organization controls.",
  alternates: { canonical: "/workflows" },
  robots: { index: false, follow: true },
};

type FeatureGroup = {
  id: string;
  title: string;
  blurb: string;
  features: string[];
  Icon: LucideIcon;
};

const featureGroups: FeatureGroup[] = [
  {
    id: "run-the-day",
    title: "Run the day",
    blurb: "Shared staff surfaces for the schedule, reception queue, hand-offs, and checkout.",
    features: [
      "My Day and Command workspaces",
      "Clinic schedule, provider availability, and staff booking",
      "Inbox, Requests, and Daily huddle",
      "Reception and Chairside modes",
      "Check-in, queue, seat, and checkout hand-offs",
    ],
    Icon: CalendarClock,
  },
  {
    id: "patient-care",
    title: "Patient care",
    blurb: "A unified patient folder for clinical work and the surrounding visit context.",
    features: [
      "Patient directory and recent-patient access",
      "Timeline, visits, billing, subsidy, membership, and admin views",
      "Chart, full-mouth perio, notes, and treatment plans",
      "Prescriptions, letters, and diagnoses",
      "Clinical media uploads, annotations, note links, and audit history",
    ],
    Icon: Stethoscope,
  },
  {
    id: "checkout-money",
    title: "Checkout & money",
    blurb: "Reviewed billing work that keeps patient, payer, and receipt hand-offs visible.",
    features: [
      "Checkout queue and editable draft lines",
      "Catalogue and manual billable items",
      "CHAS tier and estimated payer portions",
      "Manual payment recording and receipts",
      "Billing, payer tracking, manual reconciliation, and AR follow-up worklists",
    ],
    Icon: Receipt,
  },
  {
    id: "patient-access",
    title: "Patient access",
    blurb: "First-party patient surfaces with staff review where the schedule is affected.",
    features: [
      "Mobile intake and registration portal",
      "Patient portal for visit and account context",
      "Staff-approved find-a-time requests",
      "First-party secure patient messaging",
      "Singpass MyInfo intake where configured",
    ],
    Icon: UserRoundCheck,
  },
  {
    id: "clinic-operations",
    title: "Clinic operations",
    blurb: "The back-office modules managers use after the patient leaves the chair.",
    features: [
      "Finance workspace for lab suppliers, invoices, and cases",
      "Inventory stock, receiving, reorder requests, and estimated usage",
      "Staff time, corrections, timesheets, and payroll preparation",
      "Provider contracts, commissions, and payroll exports",
      "Engagement workspace and approved snippets",
    ],
    Icon: Boxes,
  },
  {
    id: "insights",
    title: "Insights",
    blurb: "Manager-facing views built from operational data, with estimates labeled as estimates.",
    features: [
      "Daily-huddle and clinic KPI views",
      "Booked and collected trends",
      "Receivables and daily-close reporting",
      "Today-only chair and provider utilization",
      "Provider performance and CSV export",
    ],
    Icon: BarChart3,
  },
  {
    id: "organization-security",
    title: "Organization & security",
    blurb: "Access, clinic scope, and traceability for teams operating more than one location.",
    features: [
      "Organization staff and access management",
      "Authorized clinic switching and group rollups",
      "Staff invites and self-serve password reset",
      "Role-based access and tenant isolation",
      "Record ownership, optional connection health, audit trails, and Singapore-region hosting",
    ],
    Icon: Building2,
  },
];

const controlledRollouts = [
  "Public self-booking, instant confirmation, deposits, and waitlist auto-fill",
  "Automated WhatsApp/SMS reminders, campaigns, and live-send workers",
  "DICOM/DICOMweb ingest, device bridges, and calibrated measurements",
  "Integrated payment processing, refunds, self-checkout, and SmartCMS submission",
  "External AI scribe, autonomous charting, and generated clinical documents",
  "Patient treatment-plan sharing, acceptance, and visit summaries",
];

const featureCategories = [
  ...featureGroups,
  { id: "controlled-rollouts", title: "Controlled rollouts" },
];

export default function ProductFeatureGuidePage() {
  return (
    <SiteGuideMain className="site-guide-secondary">
      <PageHeader
        eyebrow="Product guide"
        title="What the current Oralstack workspace covers."
        variant="guide-compact"
      />

      <Section className="pb-6">
        <p className="max-w-[64ch] text-lg leading-relaxed text-[var(--color-text-muted)]">
          Oralstack brings clinic-day, patient-care, checkout, and operations records into one
          workspace. This guide separates the guided standalone pilot, clinic setup, optional
          connections, and controlled rollouts.
        </p>
        <nav aria-label="Feature categories" className="mt-4 flex flex-wrap gap-x-2 px-1 py-1">
          {featureCategories.map(({ id, title }) => (
            <a
              key={id}
              href={`#${id}`}
              className="inline-flex min-h-11 max-w-full items-center rounded-[var(--radius-md)] px-2 text-sm font-medium text-[var(--color-tide-deep)] hover:bg-[var(--color-canvas-tinted)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-tide-deep)]"
            >
              {title}
            </a>
          ))}
        </nav>
      </Section>

      <Section className="pb-8 md:pb-10">
        <div className="divide-y divide-[var(--color-border)] border-y border-[var(--color-border)]">
          {featureGroups.map(({ id, title, blurb, features, Icon }) => (
            <section
              key={id}
              id={id}
              tabIndex={-1}
              aria-labelledby={`${id}-title`}
              className="scroll-mt-24 py-5 md:py-6"
            >
              <div className="grid gap-3 md:grid-cols-2 md:gap-8">
                <div>
                  <h2
                    id={`${id}-title`}
                    className="flex items-center gap-2 text-xl font-semibold tracking-tight text-[var(--color-text)]"
                  >
                    <Icon className="size-5 shrink-0 text-[var(--color-tide-deep)]" aria-hidden />
                    {title}
                  </h2>
                  <p className="mt-2 text-sm leading-relaxed text-[var(--color-text-muted)]">
                    {blurb}
                  </p>
                </div>
                <ul className="grid gap-2.5">
                  {features.map((feature) => (
                    <li
                      key={feature}
                      className="flex gap-3 text-sm leading-relaxed text-[var(--color-text-muted)]"
                    >
                      <span
                        aria-hidden
                        className="mt-2 size-1 shrink-0 rounded-full bg-[var(--color-tide-deep)]"
                      />
                      <span>{feature}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <a
                href={`/workflows#${id}`}
                aria-label={`See the workflow for ${title}`}
                className="mt-1 inline-flex min-h-11 items-center gap-1.5 rounded-[var(--radius-md)] text-sm font-semibold text-[var(--color-tide-deep)] hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-tide-deep)]"
              >
                See the workflow <ArrowRight className="size-4 shrink-0" aria-hidden />
              </a>
            </section>
          ))}
        </div>
      </Section>

      <Section id="controlled-rollouts" tabIndex={-1} className="scroll-mt-24 pb-12 md:pb-16">
        <div className="grid gap-x-8 gap-y-4 rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-[var(--color-canvas-tinted)] p-7 md:grid-cols-[auto_minmax(0,1fr)] md:p-10">
          <span className="flex size-11 items-center justify-center rounded-[var(--radius-md)] bg-[var(--color-surface-raised)] text-[var(--color-tide-deep)] shadow-[var(--shadow-1)]">
            <ShieldCheck className="size-5" aria-hidden />
          </span>
          <div>
            <p className="text-xs font-semibold uppercase tracking-[var(--tracking-eyebrow)] text-[var(--color-text-soft)]">
              Controlled rollouts
            </p>
            <h2 className="mt-3 text-2xl font-semibold tracking-tight">
              Built or prototyped does not mean enabled.
            </h2>
            <p className="mt-3 max-w-[66ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
              The following areas have code, adapters, or interactive concepts, but are not
              presented as generally available in the current production scope.
            </p>
            <ul className="mt-5 grid grid-cols-[repeat(auto-fit,minmax(min(100%,max(48%,calc(16rem*var(--site-type-scale)))),1fr))] gap-x-4 gap-y-2.5">
              {controlledRollouts.map((item) => (
                <li
                  key={item}
                  className="flex gap-3 text-sm leading-relaxed text-[var(--color-text-muted)]"
                >
                  <span
                    aria-hidden
                    className="mt-[calc(.8em-var(--spacing)*0.5)] size-1 shrink-0 rounded-full bg-[var(--color-text-soft)]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>
    </SiteGuideMain>
  );
}

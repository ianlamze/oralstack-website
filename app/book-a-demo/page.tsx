import type { Metadata } from "next";
import { Suspense } from "react";
import { SiteGuideMain, SiteGuideTitle } from "@/components/primitives/SiteGuideTypography";
import Section from "@/components/primitives/Section";
import CalDemoEmbed from "@/components/forms/CalDemoEmbed";
import DemoRequestForm from "@/components/forms/DemoRequestForm";
import { contactChannels } from "@/content/contact";

export const metadata: Metadata = {
  title: "Request a demo",
  description:
    "Request a 30-minute Oralstack demo for a guided standalone clinic setup, a move from another system, or an optional clinic connection.",
  alternates: { canonical: "/book-a-demo" },
};

const CAL_USER = process.env.NEXT_PUBLIC_CALCOM_USERNAME;
const CAL_EVENT = process.env.NEXT_PUBLIC_CALCOM_EVENT ?? "demo";

export default function BookDemoPage() {
  return (
    <SiteGuideMain>
      <Section className="pb-7 pt-10 md:pb-10 md:pt-14">
        <div className="grid max-w-[820px] gap-3 md:gap-4">
          <p className="text-xs font-medium text-[var(--color-text-muted)]">Clinic walkthrough</p>
          <SiteGuideTitle className="text-xl leading-tight tracking-tight wrap-anywhere min-[375px]:text-3xl md:text-5xl">
            Request a walkthrough.
          </SiteGuideTitle>
          <p className="max-w-[62ch] text-sm leading-relaxed text-[var(--color-text-muted)] md:text-base">
            In 30 minutes, see scheduling, charting and checkout with sample clinic data.
            {CAL_USER ? " Choose a time below or " : " Use the form or "}
            <a
              data-walkthrough-email="true"
              href={`mailto:${contactChannels.email}`}
              className="font-medium text-[var(--color-tide-deep)] underline underline-offset-4"
            >
              email us
            </a>{" "}
            for available times. No patient data.
          </p>
        </div>
      </Section>

      <Section className="walkthrough-request-layout pb-16">
        <div className="walkthrough-request-columns grid grid-cols-[minmax(0,1fr)] gap-10">
          <div className="min-w-0">
            {CAL_USER ? (
              <Suspense
                fallback={
                  <div className="min-h-[780px] rounded-[var(--radius-xl)] border border-[var(--color-border)] bg-white" />
                }
              >
                <CalDemoEmbed username={CAL_USER} event={CAL_EVENT} />
              </Suspense>
            ) : (
              <DemoRequestForm />
            )}
          </div>

          <aside
            aria-labelledby="walkthrough-format"
            className="walkthrough-request-aside grid min-w-0 gap-7 border-t border-[var(--color-border)] pt-6 wrap-anywhere"
          >
            <h2
              id="walkthrough-format"
              className="text-xl font-semibold tracking-tight text-[var(--color-text)]"
            >
              What to expect
            </h2>
            <dl className="divide-y divide-[var(--color-border)]">
              <div className="pb-4">
                <dt className="font-semibold text-[var(--color-text)]">30 minutes</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  A walkthrough of the workflows your clinic will use most.
                </dd>
              </div>
              <div className="py-4">
                <dt className="font-semibold text-[var(--color-text)]">Live, screen-shared</dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  A real engineer on the call, not a sales rep.
                </dd>
              </div>
              <div className="pt-4">
                <dt className="font-semibold text-[var(--color-text)]">
                  Availability and fit check
                </dt>
                <dd className="mt-1 text-sm leading-relaxed text-[var(--color-text-muted)]">
                  We&apos;ll reply with available times and any setup questions needed to make the
                  walkthrough useful.
                </dd>
              </div>
            </dl>

            <div className="grid gap-3 border-t border-[var(--color-border)] pt-5">
              <h3 className="font-semibold text-[var(--color-text)]">What clinics ask first</h3>
              <ul className="grid gap-2 text-sm text-[var(--color-text-muted)] leading-relaxed">
                <li>
                  <span className="text-[var(--color-text)] font-medium">How you start:</span> a
                  guided standalone pilot is the default path. Moving records and optional
                  connections are reviewed before we propose a timeline.{" "}
                  <a
                    href="/switching"
                    className="text-[var(--color-tide-deep)] underline underline-offset-4"
                  >
                    Switching &amp; setup →
                  </a>
                </li>
                <li>
                  <span className="text-[var(--color-text)] font-medium">Hosting:</span> Singapore
                  region, tenant-isolated, audit-logged.{" "}
                  <a
                    href="/security"
                    className="text-[var(--color-tide-deep)] underline underline-offset-4"
                  >
                    Security →
                  </a>
                </li>
                <li>
                  <span className="text-[var(--color-text)] font-medium">Pilot:</span> flat
                  $200/clinic/month, no per-seat charges.{" "}
                  <a
                    href="/pricing"
                    className="text-[var(--color-tide-deep)] underline underline-offset-4"
                  >
                    Pricing →
                  </a>
                </li>
                <li>
                  <span className="font-medium text-[var(--color-text)]">Pilot evidence:</span> DFI
                  Synergy&apos;s historical front-desk pilot kept Plato connected.{" "}
                  <a
                    href="/customers/dfi-synergy/"
                    className="text-[var(--color-tide-deep)] underline underline-offset-4"
                  >
                    Read the case study and methodology →
                  </a>
                </li>
              </ul>
            </div>
          </aside>
        </div>
      </Section>
    </SiteGuideMain>
  );
}

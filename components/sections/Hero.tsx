import { ArrowRight, Maximize2 } from "lucide-react";
import Image from "next/image";
import Button from "@/components/primitives/Button";
import Section from "@/components/primitives/Section";
import VisitWorkflowLinks from "@/components/sections/VisitWorkflowLinks";

const scheduleImage = "/oralstack-app-schedule-anonymised.webp";

export default function Hero() {
  return (
    <Section aria-labelledby="home-heading" className="pt-6 md:pt-10">
      <div className="grid items-end gap-3 md:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)] md:gap-7">
        <div>
          <p className="text-xs font-medium text-[var(--color-text-muted)]">Built in Singapore</p>
          <h1 id="home-heading" className="home-heading mt-2 max-w-[19ch] text-balance">
            The operating system for dental clinics.
          </h1>
        </div>
        <div>
          <p className="max-w-[42ch] text-sm leading-relaxed text-[var(--color-text-muted)] md:text-base">
            Schedule appointments, chart treatment and manage checkout in one patient workspace.
            Start with a guided pilot.
          </p>
          <Button href="/book-a-demo" withArrow className="mt-3 rounded-full">
            Request a walkthrough
          </Button>
        </div>
      </div>

      <div className="mt-6 grid min-w-0 items-start gap-5 md:grid-cols-[minmax(0,1.65fr)_minmax(0,1fr)] md:gap-7 lg:grid-cols-[minmax(0,2.2fr)_minmax(0,1fr)]">
        <figure className="min-w-0">
          <a
            className="block overflow-hidden rounded-[var(--radius-xl)] border border-[var(--color-line)] bg-[var(--color-canvas)]"
            href={scheduleImage}
            aria-label="View the full-size Oralstack appointment screen"
          >
            <Image
              src="/oralstack-app-appointments-detail.webp"
              alt="Close-up of the Oralstack appointment grid with sample providers, visits and check-in controls"
              width={1372}
              height={791}
              preload
              sizes="(min-width: 1024px) 64vw, (min-width: 768px) 56vw, 90vw"
              className="block h-auto w-full"
            />
          </a>
          <figcaption className="flex flex-wrap items-center justify-between gap-x-4 pt-1.5">
            <div>
              <p className="text-base font-semibold">Appointments</p>
              <p className="text-xs text-[var(--color-text-muted)]">Synthetic clinic data</p>
            </div>
            <a href={scheduleImage} className="home-text-link">
              View full screen <Maximize2 className="size-3.5" aria-hidden />
            </a>
          </figcaption>
        </figure>

        <section id="workflow-explorer" aria-labelledby="visit-workflow-heading">
          <p className="hidden text-xs font-medium text-[var(--color-text-muted)] md:block">
            From arrival to checkout
          </p>
          <h2 id="visit-workflow-heading" className="home-section-heading">
            Follow a visit
          </h2>
          <VisitWorkflowLinks />
          <a href="/workflows" className="home-text-link mt-1">
            See all seven workflows <ArrowRight className="size-4" aria-hidden />
          </a>
        </section>
      </div>
    </Section>
  );
}

import { Maximize2 } from "lucide-react";
import Image from "next/image";
import Button from "@/components/primitives/Button";
import Section from "@/components/primitives/Section";
import VisitWorkflowLinks from "@/components/sections/VisitWorkflowLinks";

const scheduleImage = "/oralstack-app-schedule-anonymised.webp";

export default function Hero() {
  return (
    <Section aria-labelledby="home-heading" className="pt-8 pb-8 sm:pt-12 lg:pt-16">
      <div className="home-clinic-stage">
        <div className="min-w-0">
          <p className="text-xs font-semibold text-[var(--color-text-muted)]">
            Built in Singapore · Guided standalone pilot
          </p>
          <h1 id="home-heading" className="home-heading mt-3 text-balance">
            The operating system for dental clinics.
          </h1>
          <p className="mt-4 max-w-[37ch] text-base leading-relaxed text-[var(--color-text-muted)]">
            Schedule appointments, chart treatment and manage checkout in one patient workspace.
          </p>
          <Button href="/book-a-demo" withArrow className="mt-5 max-w-full">
            Request a walkthrough
          </Button>
        </div>

        <figure className="min-w-0">
          <figcaption className="mb-2 flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
            <p className="text-sm font-semibold">Reception · Check in a patient</p>
            <p className="text-xs text-[var(--color-text-muted)]">Synthetic clinic data</p>
          </figcaption>
          <a
            className="block overflow-hidden rounded-[var(--radius-md)] border border-[var(--color-line)] bg-[var(--color-surface-raised)]"
            href={scheduleImage}
            aria-label="View the full-size Oralstack appointment screen"
          >
            <picture className="block">
              <source
                media="(max-width: 64rem)"
                srcSet="/clinic-day-check-in-close.webp"
                width={376}
                height={261}
              />
              <source srcSet="/clinic-day-check-in-wide.webp" width={717} height={282} />
              <Image
                src="/oralstack-app-appointments-detail.webp"
                alt="Oralstack appointment grid with synthetic patients and check-in controls"
                width={1372}
                height={791}
                loading="eager"
                fetchPriority="high"
                className="block h-auto w-full"
                unoptimized
              />
            </picture>
          </a>
          <div className="flex flex-wrap items-center justify-between gap-x-3">
            <p className="text-xs text-[var(--color-text-muted)]">Appointments</p>
            <a href={scheduleImage} className="home-text-link">
              View full screen <Maximize2 className="size-3.5" aria-hidden />
            </a>
          </div>
        </figure>
      </div>

      <section
        id="workflow-explorer"
        aria-labelledby="visit-workflow-heading"
        className="home-clinic-steps mt-9 border-t border-[var(--color-line)] pt-6 sm:mt-10 lg:mt-12"
      >
        <div className="flex flex-wrap items-center justify-between gap-x-4">
          <h2 id="visit-workflow-heading" className="home-section-heading">
            Follow a visit
          </h2>
          <a href="/workflows" className="home-text-link">
            See all seven workflows
          </a>
        </div>
        <VisitWorkflowLinks />
      </section>
    </Section>
  );
}

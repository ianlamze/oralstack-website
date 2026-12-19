import { ArrowRight } from "lucide-react";
import Section from "@/components/primitives/Section";

const paths = [
  { href: "/switching/#start-new", label: "See the new-clinic path", title: "New clinic" },
  { href: "/switching/#move-records", label: "See the move path", title: "Move records" },
  {
    href: "/switching/#keep-connection",
    label: "See the connection path",
    title: "Keep a connection",
  },
] as const;

export default function StartingPaths() {
  return (
    <Section
      data-testid="starting-paths"
      aria-labelledby="starting-paths-heading"
      className="pb-9 md:pb-11"
    >
      <div className="flex flex-wrap items-center gap-x-8 gap-y-2 border-t border-[var(--color-line)] pt-6 md:pt-7">
        <div>
          <h2 id="starting-paths-heading" className="home-section-heading">
            Start standalone
          </h2>
          <p className="mt-2 max-w-[55ch] text-sm leading-relaxed text-[var(--color-text-muted)]">
            If you need to keep another system connected, we review that separately.
          </p>
        </div>
        <ul className="flex flex-wrap gap-x-5 gap-y-1">
          {paths.map((path) => (
            <li key={path.href}>
              <a
                href={path.href}
                aria-label={`${path.title}: ${path.label}`}
                className="home-text-link"
              >
                {path.title} <ArrowRight className="size-3.5" aria-hidden />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}

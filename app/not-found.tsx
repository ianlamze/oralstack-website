import type { Metadata } from "next";
import { SiteGuideMain } from "@/components/primitives/SiteGuideTypography";
import Section from "@/components/primitives/Section";

export const metadata: Metadata = {
  title: "Page not found",
  robots: { index: false, follow: false },
};

const links = [
  { href: "/", label: "Home" },
  { href: "/workflows", label: "Workflows" },
  { href: "/customers", label: "Customers" },
  { href: "/pricing", label: "Pricing" },
  { href: "/changelog", label: "Changelog" },
];

export default function NotFound() {
  return (
    <SiteGuideMain className="site-guide-secondary">
      <Section className="pb-24 pt-11 md:pb-32 md:pt-16">
        <div className="grid max-w-[620px] gap-6">
          <p className="text-sm font-medium text-[var(--color-text-muted)]">404 · Page not found</p>

          <h1 className="workflow-guide-heading text-balance wrap-anywhere">
            We couldn&apos;t find that page.
          </h1>

          <p className="text-base md:text-lg text-[var(--color-text-muted)] leading-relaxed">
            The link might be old, or the page may have moved. Try one of the pages below — or email{" "}
            <a
              href="mailto:hello@oralstack.com"
              className="text-[var(--color-tide-deep)] underline underline-offset-4"
            >
              hello@oralstack.com
            </a>{" "}
            and we&apos;ll point you in the right direction.
          </p>

          <ul className="mt-2 grid border-t border-[var(--color-line)]">
            {links.map((l) => (
              <li key={l.href} className="border-b border-[var(--color-line)]">
                <a href={l.href} className="home-text-link">
                  <span>{l.label}</span>
                  <span aria-hidden="true" className="text-[var(--color-text-soft)]">
                    →
                  </span>
                </a>
              </li>
            ))}
          </ul>
        </div>
      </Section>
    </SiteGuideMain>
  );
}

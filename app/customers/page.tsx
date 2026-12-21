import type { Metadata } from "next";
import { SiteGuideMain, SiteGuideTitle } from "@/components/primitives/SiteGuideTypography";
import Section from "@/components/primitives/Section";
import CustomerCard from "@/components/page/CustomerCard";
import { customers } from "@/content/customers";

export const metadata: Metadata = {
  title: "Customers",
  description:
    "Named historical evidence from DFI Synergy's April 2026 Plato-connected Oralstack workflow pilot in Singapore, with scope and methodology qualifiers.",
  alternates: { canonical: "/customers" },
};

export default function CustomersPage() {
  return (
    <SiteGuideMain className="wrap-anywhere">
      <Section className="pb-8 pt-10 md:pb-12 md:pt-14">
        <div className="grid max-w-[820px] gap-3 md:gap-4">
          <p className="text-xs font-medium text-[var(--color-text-muted)]">Customers</p>
          <SiteGuideTitle className="max-w-[26ch] text-balance text-3xl leading-tight tracking-tight md:text-5xl">
            One named pilot, documented in detail.
          </SiteGuideTitle>
          <p className="max-w-[60ch] text-sm leading-relaxed text-[var(--color-text-muted)] md:text-base">
            DFI Synergy kept Plato connected during its front-desk pilot. This is one clinic&apos;s
            experience, not a standalone rollout or a promise of the same results elsewhere.
          </p>
        </div>
      </Section>

      <Section data-testid="customer-evidence-index" className="pb-24 md:pb-32">
        <div className="grid gap-6">
          {customers.map((c) => (
            <CustomerCard key={c.id} customer={c} />
          ))}
        </div>
      </Section>
    </SiteGuideMain>
  );
}

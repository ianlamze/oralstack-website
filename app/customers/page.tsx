import type { Metadata } from "next";
import PageHeader from "@/components/page/PageHeader";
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
    <main>
      <PageHeader
        eyebrow="Customers"
        title="One named pilot, documented in detail."
        variant="compact"
        showMark={false}
      />

      <Section className="pb-6 md:pb-8">
        <p className="max-w-[60ch] text-base leading-relaxed text-[var(--color-text-muted)]">
          DFI Synergy kept Plato connected during its front-desk pilot. This is one clinic&apos;s
          experience, not a standalone rollout or a promise of the same results elsewhere.
        </p>
      </Section>

      <Section data-testid="customer-evidence-index" className="pb-24 md:pb-32">
        <div className="grid gap-6">
          {customers.map((c) => (
            <CustomerCard key={c.id} customer={c} />
          ))}
        </div>
      </Section>
    </main>
  );
}

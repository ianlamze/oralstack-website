import { SiteGuideMain } from "@/components/primitives/SiteGuideTypography";
import CTA from "@/components/sections/CTA";
import CustomerEvidence from "@/components/sections/CustomerEvidence";
import Hero from "@/components/sections/Hero";
import StartingPaths from "@/components/sections/StartingPaths";

export default function HomePage() {
  return (
    <SiteGuideMain className="home-visit">
      <Hero />
      <StartingPaths />
      <CustomerEvidence />
      <CTA />
    </SiteGuideMain>
  );
}

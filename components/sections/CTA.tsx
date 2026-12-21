import Button from "@/components/primitives/Button";
import Section from "@/components/primitives/Section";

export default function CTA() {
  return (
    <Section id="contact" className="pb-11 md:pb-14">
      <div className="flex flex-wrap items-center gap-x-8 gap-y-3 border-t border-[var(--color-line)] pt-6 md:pt-7">
        <h2 className="home-section-heading">Bring your clinic day into Oralstack.</h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Button href="/book-a-demo" className="max-w-full" withArrow>
            Request a walkthrough
          </Button>
          <a href="/contact/?intent=pilot#request" className="home-text-link">
            Request a standalone pilot
          </a>
        </div>
      </div>
    </Section>
  );
}

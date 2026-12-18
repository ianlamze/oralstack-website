import Button from "@/components/primitives/Button";
import Section from "@/components/primitives/Section";

export default function CTA() {
  return (
    <Section id="contact" className="pb-8 md:pb-11">
      <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[var(--color-line)] pt-5">
        <h2 className="home-section-heading">Bring your clinic day into Oralstack.</h2>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
          <Button href="/book-a-demo" className="rounded-full" withArrow>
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

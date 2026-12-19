import { SiteGuideTitle } from "@/components/primitives/SiteGuideTypography";
import Section from "@/components/primitives/Section";
import type { CaseStudy } from "@/content/case-studies/types";

type CaseStudyHeroProps = {
  study: CaseStudy;
  evidenceLinks?: ReadonlyArray<{ href: string; label: string }>;
};

export default function CaseStudyHero({ study, evidenceLinks }: CaseStudyHeroProps) {
  const { eyebrow, title, outcome, profile } = study;

  return (
    <Section className="pt-9 pb-10 md:pt-14 md:pb-14">
      <div className="grid gap-8 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)] lg:gap-16">
        <div>
          <p className="text-xs font-medium uppercase tracking-[0.18em] text-[var(--color-text-soft)]">
            {eyebrow}
          </p>
          <SiteGuideTitle className="mt-3 text-3xl md:text-4xl lg:text-5xl leading-[1.08] tracking-tight text-balance">
            {title}
          </SiteGuideTitle>
          <p className="mt-4 text-base md:text-lg text-[var(--color-text-muted)] leading-relaxed max-w-[58ch]">
            {outcome}
          </p>
          {evidenceLinks && evidenceLinks.length > 0 && (
            <nav
              aria-label="Jump to pilot evidence"
              className="mt-4 border-t border-[var(--color-line)] pt-2"
            >
              <ul className="flex flex-wrap gap-x-5">
                {evidenceLinks.map(({ href, label }) => (
                  <li key={href}>
                    <a href={href} className="home-text-link">
                      {label}
                    </a>
                  </li>
                ))}
              </ul>
            </nav>
          )}
        </div>

        <aside className="lg:border-l lg:border-[var(--color-border)] lg:pl-10 grid gap-5 self-start">
          <p className="text-xs font-medium uppercase tracking-[0.16em] text-[var(--color-text-soft)]">
            Profile
          </p>
          <dl className="grid grid-cols-[repeat(auto-fit,minmax(min(100%,calc(8rem*var(--site-type-scale))),1fr))] gap-4 text-sm">
            <ProfileRow label="Location" value={profile.location} />
            {profile.specialty && <ProfileRow label="Specialty" value={profile.specialty} />}
            {profile.chairs && (
              <ProfileRow
                label="Size"
                value={`${profile.chairs} chair${profile.chairs === 1 ? "" : "s"}${profile.providers ? ` · ${profile.providers} providers` : ""}`}
              />
            )}
            <ProfileRow label="Pilot start" value={profile.pilotStart} />
            <ProfileRow label="Pilot scope" value={profile.inProduction.join(" · ")} wide />
            {profile.notYet && profile.notYet.length > 0 && (
              <ProfileRow label="Not included" value={profile.notYet.join(" · ")} muted wide />
            )}
          </dl>
        </aside>
      </div>
    </Section>
  );
}

function ProfileRow({
  label,
  value,
  muted = false,
  wide = false,
}: {
  label: string;
  value: string;
  muted?: boolean;
  wide?: boolean;
}) {
  return (
    <div className={wide ? "col-span-full grid gap-1" : "grid gap-1"}>
      <dt className="text-xs uppercase tracking-[0.14em] text-[var(--color-text-soft)]">{label}</dt>
      <dd
        className={muted ? "text-[var(--color-text-soft)]" : "text-[var(--color-text)] font-medium"}
      >
        {value}
      </dd>
    </div>
  );
}

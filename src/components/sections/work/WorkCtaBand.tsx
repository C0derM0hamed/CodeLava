import { VolcanicFissureArt, VolcanicHeading, VolcanicPillCta } from "../home/HomePrimitives";
import type { WorkSectionCopy } from "./types";

export interface WorkCtaBandProps {
  cta: WorkSectionCopy;
  fallbackCtaLabel: string;
}

export function WorkCtaBand({ cta, fallbackCtaLabel }: WorkCtaBandProps) {
  return (
    <section className="hs-band hs-band--ivory">
      <div className="container-lava">
        <div className="hs-cta-banner relative flex flex-col items-start justify-between gap-8 px-6 py-12 sm:px-12 sm:py-16 lg:flex-row lg:items-center">
          <VolcanicFissureArt className="opacity-75" />
          <div className="relative z-10 max-w-2xl">
            <VolcanicHeading
              eyebrow={cta.eyebrow}
              title={cta.title || fallbackCtaLabel}
              description={cta.description}
              surface="dark"
            />
          </div>
          <div className="relative z-10 shrink-0">
            <VolcanicPillCta
              href="/quote"
              label={cta.ctaLabel || fallbackCtaLabel}
              variant="lava"
              rings
            />
          </div>
        </div>
      </div>
    </section>
  );
}

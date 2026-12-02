import type { CSSProperties } from "react";
import { Reveal } from "@/experience/fx/Reveal";
import { StepIcon } from "@/components/sections/process/step-icon";
import { formatNumber } from "@/lib/i18n-content";
import type { AppLocale } from "@/i18n/routing";
import type { ProcessStep } from "@/server/queries/types";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "./HomePrimitives";
import { ProcessBandFx } from "./ProcessBandFx";
import "./home-sections.css";

export interface HomeProcessBandProps {
  locale: AppLocale;
  eyebrow?: string;
  title: string;
  description?: string;
  ctaLabel: string;
  steps: ProcessStep[];
}

/**
 * Deep volcanic obsidian process band framed by glowing orange waves + `</>` crest:
 * split volcanic header + staggered obsidian glass step monoliths linked by an
 * animated molten lava vein (desktop) and glowing vertical rail (mobile).
 */
export function HomeProcessBand({
  locale,
  eyebrow,
  title,
  description,
  ctaLabel,
  steps,
}: HomeProcessBandProps) {
  const visible = steps.filter((step) => step.title.trim()).slice(0, 6);
  if (visible.length === 0) return null;

  return (
    <section aria-labelledby="home-process-title" className="hs-proc-section">
      <div className="container-lava">
        <div className="flex flex-col gap-7 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="home-process-title"
            surface="light"
            className="max-w-2xl"
          />
          <div className="shrink-0 lg:pb-1">
            <VolcanicPillCta href="/process" label={ctaLabel} variant="obsidian" rings />
          </div>
        </div>

        <div id="home-process" className="hs-proc-panel surface-dark">
          <ProcessBandFx targetId="home-process" />
          <div aria-hidden="true" className="hs-ember-spot" />
          <VolcanicFissureArt className="hs-proc-panel__streak" />

          <div className="hs-proc-stage">
            <svg
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute inset-x-0 top-[calc(clamp(1.5rem,1rem+2vw,2.75rem)+1.05rem-8px)] hidden h-4 w-full overflow-visible lg:block"
              viewBox="0 0 1000 16"
              preserveAspectRatio="none"
            >
              <line x1="0" y1="8" x2="1000" y2="8" className="hs-proc-track" vectorEffect="non-scaling-stroke" />
              <line x1="0" y1="8" x2="1000" y2="8" pathLength={1} className="hs-proc-fill" vectorEffect="non-scaling-stroke" />
            </svg>
            <span aria-hidden="true" className="hs-proc-spine lg:hidden">
              <span className="hs-proc-spine__fill" />
            </span>

            <ol
              className="relative grid gap-4 lg:grid-cols-[repeat(var(--steps),minmax(0,1fr))] lg:gap-0"
              style={{ "--steps": visible.length } as CSSProperties}
            >
              {visible.map((step, index) => {
                const stepNumber = formatNumber(index + 1, locale, {
                  minimumIntegerDigits: 2,
                  useGrouping: false,
                });
                return (
                  <Reveal as="li" mode="block" key={step.id} delay={index * 85} className="min-w-0">
                    <article className="hs-proc-card group">
                      <div className="flex items-center gap-3">
                        <span aria-hidden="true" className="hs-proc-card__tile">
                          <StepIcon icon={step.icon} className="size-5" />
                        </span>
                        <span dir="ltr" className="hs-proc-card__num">
                          {stepNumber}
                        </span>
                      </div>
                      <h3 className="mt-6 font-display text-lg font-bold leading-snug text-white">
                        {step.title}
                      </h3>
                      {step.description ? (
                        <p className="mt-2 text-sm leading-relaxed text-[#cfc3bb]/80">{step.description}</p>
                      ) : null}
                      {step.duration ? (
                        <span className="mt-5 inline-block rounded-full border border-white/10 px-2.5 py-0.5 font-mono text-[0.7rem] text-[#ffcf9e]">
                          {step.duration}
                        </span>
                      ) : null}
                    </article>
                  </Reveal>
                );
              })}
            </ol>
          </div>
        </div>
      </div>
    </section>
  );
}

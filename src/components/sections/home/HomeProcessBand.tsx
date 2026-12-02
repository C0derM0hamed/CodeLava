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
  VolcanicWaveEdge,
} from "./HomePrimitives";
import "./home-sections.css";

/** Smooth molten lava conduit path threading behind desktop step cards. */
function buildPipelinePath(count: number) {
  const points = Array.from({ length: count }, (_, i) => ({
    x: ((i + 0.5) / count) * 1000,
    y: i % 2 === 1 ? 66 : 30,
  }));
  const first = points[0];
  const last = points[points.length - 1];
  let d = `M0 ${first.y + 8} C${first.x * 0.48} ${first.y + 4} ${first.x * 0.6} ${first.y} ${first.x} ${first.y}`;
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const mid = (a.x + b.x) / 2;
    d += ` C${mid} ${a.y} ${mid} ${b.y} ${b.x} ${b.y}`;
  }
  d += ` C${last.x + (1000 - last.x) * 0.42} ${last.y} ${last.x + (1000 - last.x) * 0.55} ${last.y - 6} 1000 ${last.y - 10}`;
  return d;
}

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
  const path = buildPipelinePath(visible.length);

  return (
    <section aria-labelledby="home-process-title" className="hs-volcanic-band hs-volcanic-band--warm hs-proc-light">
      <VolcanicWaveEdge position="top" emblem outerBg="#fbf9f7" innerBg="#fbf1ea" />

      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-about-bg" />

        <div className="container-lava relative z-10">
          {/* Split Header */}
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
              <VolcanicPillCta href="/process" label={ctaLabel} variant="lava" rings />
            </div>
          </div>

          {/* Molten Pipeline Stage */}
          <div className="hs-proc-stage">
            {/* Desktop molten lava vein threading behind cards */}
            <svg
              aria-hidden="true"
              focusable="false"
              className="pointer-events-none absolute inset-x-0 top-12 hidden h-24 w-full overflow-visible lg:block rtl:-scale-x-100"
              viewBox="0 0 1000 96"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="hs-proc-grad" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#ff6a00" stopOpacity="0" />
                  <stop offset="0.1" stopColor="#ff7a18" stopOpacity="0.85" />
                  <stop offset="0.5" stopColor="#ffcf4a" />
                  <stop offset="0.9" stopColor="#ff7a18" stopOpacity="0.85" />
                  <stop offset="1" stopColor="#ff6a00" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={path}
                fill="none"
                stroke="url(#hs-proc-grad)"
                strokeWidth="10"
                vectorEffect="non-scaling-stroke"
                style={{ filter: "blur(8px)", opacity: 0.52 }}
              />
              <path
                d={path}
                fill="none"
                stroke="url(#hs-proc-grad)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
              <path
                d={path}
                fill="none"
                stroke="#ffe18c"
                strokeWidth="2.6"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                pathLength={1000}
                className="hs-proc-pulse"
              />
            </svg>

            {/* Mobile glowing vertical spine centered as a molten bridge between step cards */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute bottom-10 left-1/2 top-10 w-0.5 -translate-x-1/2 rounded-full bg-gradient-to-b from-[#ff7a18]/0 via-[#ff8a1f] to-[#ff7a18]/0 shadow-[0_0_8px_rgba(255,150,77,0.4)] lg:hidden"
            />

            <ol
              className="relative grid gap-5 sm:gap-6 lg:grid-cols-[repeat(var(--steps),minmax(0,1fr))]"
              style={{ "--steps": visible.length } as CSSProperties}
            >
              {visible.map((step, index) => {
                const stepNumber = formatNumber(index + 1, locale, {
                  minimumIntegerDigits: 2,
                  useGrouping: false,
                });
                const isStaggered = index % 2 === 1;

                return (
                  <Reveal
                    as="li"
                    mode="block"
                    key={step.id}
                    delay={index * 85}
                    className={`min-w-0 ${isStaggered ? "lg:mt-8" : ""}`}
                  >
                    <article className="hs-proc-card group">
                      <VolcanicFissureArt className="opacity-35 transition-opacity duration-300 group-hover:opacity-75" />

                      {/* Top Row: Volcanic Icon Tile + Oversized Index */}
                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <span aria-hidden="true" className="hs-proc-card__tile">
                          <StepIcon icon={step.icon} className="size-6" />
                        </span>
                        <span dir="ltr" className="hs-proc-card__num">
                          {stepNumber}
                        </span>
                      </div>

                      {/* Body */}
                      <div className="relative z-10 mt-5 space-y-2">
                        <h3 className="font-display text-lg font-bold leading-snug text-[#241b18] sm:text-[1.18rem]">
                          {step.title}
                        </h3>
                        {step.description ? (
                          <p className="text-sm leading-relaxed text-[#6b5a52]">
                            {step.description}
                          </p>
                        ) : null}
                      </div>

                      {/* Footer: Duration badge + molten hairline */}
                      <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-5">
                        <span
                          aria-hidden="true"
                          className="h-px flex-1 bg-gradient-to-r from-[#ff8a1f]/55 to-transparent rtl:bg-gradient-to-l"
                        />
                        {step.duration ? (
                          <span className="shrink-0 rounded-full border border-[#ff8a24]/30 bg-[#fff1e6] px-2.5 py-0.5 font-mono text-[0.7rem] font-medium text-daylight-accent-strong">
                            {step.duration}
                          </span>
                        ) : (
                          <span
                            aria-hidden="true"
                            className="size-2 shrink-0 rounded-full bg-[#ff8a1f] shadow-[0_0_6px_rgba(255,150,77,0.5)]"
                          />
                        )}
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </ol>

            {/* Same molten vein drawn over the cards, softly blended */}
            <svg
              aria-hidden="true"
              focusable="false"
              className="hs-proc-overlay pointer-events-none absolute inset-x-0 top-12 z-20 hidden h-24 w-full overflow-visible lg:block rtl:-scale-x-100"
              viewBox="0 0 1000 96"
              preserveAspectRatio="none"
            >
              <defs>
                <linearGradient id="hs-proc-grad-o" x1="0" y1="0" x2="1000" y2="0" gradientUnits="userSpaceOnUse">
                  <stop offset="0" stopColor="#ff6a00" stopOpacity="0" />
                  <stop offset="0.1" stopColor="#ff7a18" stopOpacity="0.85" />
                  <stop offset="0.5" stopColor="#ffcf4a" />
                  <stop offset="0.9" stopColor="#ff7a18" stopOpacity="0.85" />
                  <stop offset="1" stopColor="#ff6a00" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                d={path}
                fill="none"
                stroke="url(#hs-proc-grad-o)"
                strokeWidth="10"
                vectorEffect="non-scaling-stroke"
                style={{ filter: "blur(8px)", opacity: 0.52 }}
              />
              <path
                d={path}
                fill="none"
                stroke="url(#hs-proc-grad-o)"
                strokeWidth="2"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
              />
              <path
                d={path}
                fill="none"
                stroke="#ffe18c"
                strokeWidth="2.6"
                vectorEffect="non-scaling-stroke"
                strokeLinecap="round"
                pathLength={1000}
                className="hs-proc-pulse"
              />
            </svg>
          </div>
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg="#f7f3f1" innerBg="#f9eee7" />
    </section>
  );
}

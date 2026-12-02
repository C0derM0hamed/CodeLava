import { CheckCircle2 } from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { StepIcon } from "@/components/sections/process/step-icon";
import { Reveal } from "@/experience/fx/Reveal";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";

export interface AboutValueItem {
  icon: string;
  title: string;
  body: string;
  tag: string;
}

export interface AboutValuesProps {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  lead?: string;
  ctaLabel: string;
  values: AboutValueItem[];
  commitments: string[];
}

/**
 * Dark Volcanic Obsidian Wave Band — Values Grid:
 * Six sculpted dark obsidian cards with glowing lava icon tiles, subtle fissure art,
 * mono indices, principle tags, and a bottom studio commitments bar.
 */
export function AboutValues({
  locale,
  eyebrow,
  title,
  lead,
  ctaLabel,
  values,
  commitments,
}: AboutValuesProps) {
  const formatIdx = (n: number) =>
    formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <section aria-labelledby="about-values-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg="#f7f3f1" innerBg="#130e14" />

      <div className="hs-volcanic-band__body surface-dark">
        <div aria-hidden="true" className="hs-volcanic-band__grid" />

        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={lead}
              titleId="about-values-title"
              surface="dark"
              size="lg"
              className="max-w-2xl"
            />
            <VolcanicPillCta href="/process" label={ctaLabel} variant="dark-glass" />
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {values.map((value, index) => (
              <Reveal
                as="li"
                mode="block"
                delay={(index % 3) * 75}
                key={value.title}
                className="min-w-0"
              >
                <div className="abt-value-card group">
                  <VolcanicFissureArt className="opacity-25 transition-opacity duration-300 group-hover:opacity-75" />

                  <div className="relative z-10 flex items-center justify-between gap-3">
                    <span aria-hidden="true" className="abt-value-card__icon">
                      <StepIcon icon={value.icon} className="size-5" />
                    </span>
                    <span aria-hidden="true" className="hs-card-index-wrap">
                      <span dir="ltr" className="hs-card-index !text-[#ff9838]">
                        {formatIdx(index + 1)}
                      </span>
                      <span className="hs-card-rule !w-8 !bg-[linear-gradient(90deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))]" />
                    </span>
                  </div>

                  <div className="relative z-10 space-y-2.5">
                    <h3 className="font-display text-lg font-bold leading-snug text-white sm:text-[1.15rem]">
                      {value.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#dfd3ca]/82">{value.body}</p>
                  </div>

                  <div className="relative z-10 mt-auto pt-3">
                    <span className="inline-flex items-center rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/14 px-3 py-1 text-xs font-semibold text-[#ffd8b3]">
                      {value.tag}
                    </span>
                  </div>
                </div>
              </Reveal>
            ))}
          </ul>

          {commitments.length > 0 ? (
            <ul className="abt-commit-bar" aria-label={eyebrow}>
              {commitments.map((item, idx) => (
                <li
                  key={idx}
                  className="inline-flex items-center gap-2.5 text-sm font-medium text-[#f7ece4]"
                >
                  <CheckCircle2
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0 text-[#ff8f26]"
                  />
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg="#fbf9f7" innerBg="#120d13" />
    </section>
  );
}

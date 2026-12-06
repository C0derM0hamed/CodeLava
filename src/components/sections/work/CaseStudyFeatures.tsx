import { Reveal } from "@/experience/fx/Reveal";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { SilkContourArt, VolcanicHeading } from "../home/HomePrimitives";
import type { CaseStudyFeatureItem } from "./types";

export interface CaseStudyFeaturesProps {
  locale: AppLocale;
  features: CaseStudyFeatureItem[];
  headingTitle: string;
  eyebrowLabel?: string;
  sectionIndex?: string;
}

export function CaseStudyFeatures({
  locale,
  features,
  headingTitle,
  eyebrowLabel,
}: CaseStudyFeaturesProps) {
  if (features.length === 0) return null;

  const isRtl = locale === "ar";

  return (
    <section
      id="features"
      aria-labelledby="case-features-title"
      className="hs-band hs-band--ivory hs-band--seam-top scroll-mt-[calc(var(--header-h)+2.5rem)]"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        <VolcanicHeading
          eyebrow={eyebrowLabel || (isRtl ? "القدرات والمزايا" : "Key capabilities")}
          title={headingTitle}
          titleId="case-features-title"
        />

        <ul
          className={
            features.length === 1
              ? "grid grid-cols-1 gap-5"
              : features.length === 3 || features.length === 6
                ? "grid grid-cols-1 gap-5 md:grid-cols-3 lg:gap-6"
                : "grid grid-cols-1 gap-5 md:grid-cols-2 lg:gap-6"
          }
        >
          {features.map((feature, idx) => {
            const num = formatNumber(idx + 1, locale, {
              minimumIntegerDigits: 2,
              useGrouping: false,
            });
            const isOddTail =
              features.length > 3 &&
              features.length !== 6 &&
              features.length % 2 === 1 &&
              idx === features.length - 1;
            return (
              <Reveal
                as="li"
                mode="block"
                delay={(idx % 3) * 75}
                key={`${feature.title}-${idx}`}
                className={`wk-feature-card group flex flex-col gap-5 p-6 sm:p-8 ${isOddTail ? "md:col-span-2" : ""}`}
              >
                <SilkContourArt className="opacity-80" />

                <div className="relative z-10 flex items-center justify-between gap-3">
                  <span
                    dir="ltr"
                    className="grid size-12 place-items-center rounded-2xl border border-[#ff8a24]/25 bg-gradient-to-br from-[#fff3ea] to-[#ffe5d2] font-mono text-sm font-bold text-[#e45500] tabular-nums transition-[border-color,background-color,color,box-shadow] duration-300 group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] group-hover:text-white group-hover:shadow-[0_0_18px_rgba(255,114,20,0.45)]"
                  >
                    {num}
                  </span>

                  <span aria-hidden="true" className="hs-card-index-wrap">
                    <span className="hs-card-rule" />
                    <span className="size-2 rounded-full bg-[#ff8a1f]/40 transition-colors duration-300 group-hover:bg-[#ff7a18] group-hover:shadow-[0_0_8px_#ff7a18]" />
                  </span>
                </div>

                <div className="relative z-10 space-y-2.5">
                  <h3 className="font-display text-xl font-bold text-[#151c2c] transition-colors group-hover:text-[#e45500] sm:text-2xl">
                    {feature.title}
                  </h3>
                  {feature.description ? (
                    <p className="text-sm leading-relaxed text-[#4e5568] sm:text-base">
                      {feature.description}
                    </p>
                  ) : null}
                </div>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

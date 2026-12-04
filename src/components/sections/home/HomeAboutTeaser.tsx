import Image from "next/image";
import { useLocale } from "next-intl";
import { Reveal } from "@/experience/fx/Reveal";
import { StepIcon } from "@/components/sections/process/step-icon";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "./HomePrimitives";
import "./home-sections.css";

export interface ValueProp {
  icon: string;
  title: string;
  body: string;
}

export interface HomeAboutTeaserProps {
  eyebrow?: string;
  title: string;
  description?: string;
  ctaLabel: string;
  imageAlt: string;
  values: ValueProp[];
}

/**
 * About CodeLava dark volcanic obsidian wave band:
 * frames the glowing volcano brand key-art on its native dark volcanic surface,
 * paired with a heavy two-tone volcanic headline, fiery lava CTA, and 3 sculpted
 * obsidian value pillars underneath.
 */
export function HomeAboutTeaser({
  eyebrow,
  title,
  description,
  ctaLabel,
  imageAlt,
  values,
}: HomeAboutTeaserProps) {
  const locale = useLocale() as AppLocale;
  return (
    <section aria-labelledby="home-about-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg="#f3eeeb" innerBg="#130e14" />

      <div className="hs-volcanic-band__body surface-dark">
        <div aria-hidden="true" className="hs-volcanic-band__grid" />

        <div className="container-lava relative z-10 space-y-12 sm:space-y-14">
          {/* Top 12-col Asymmetric Story Split */}
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Start: Volcanic Key Art Pedestal */}
            <Reveal mode="block" className="hs-about-art-stage lg:col-span-5">
              <div className="hs-about-art-frame group aspect-[4/3]">
                <Image
                  src="/brand/logo-key-art.webp"
                  alt={imageAlt}
                  fill
                  sizes="(max-width: 1023px) 92vw, 620px"
                  className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.035] motion-reduce:group-hover:scale-100"
                />
                <span className="pointer-events-none absolute start-3.5 top-3.5 z-10">
                  <CodeEmblemTag label="CodeLava" />
                </span>
              </div>
            </Reveal>

            {/* End: Editorial Story Copy + Lava CTA */}
            <div className="flex flex-col items-start gap-7 lg:col-span-7 lg:ps-4">
              <VolcanicHeading
                eyebrow={eyebrow}
                title={title}
                description={description}
                titleId="home-about-title"
                surface="dark"
                size="lg"
              />
              <VolcanicPillCta href="/about" label={ctaLabel} variant="lava" rings />
            </div>
          </div>

          {/* Bottom 3-Column Obsidian Value Pillars */}
          {values.length > 0 ? (
            <ul className="grid gap-5 md:grid-cols-3">
              {values.map((value, index) => (
                <Reveal as="li" mode="block" delay={index * 85} key={value.title} className="min-w-0">
                  <div className="hs-about-value group">
                    <VolcanicFissureArt className="opacity-30 transition-opacity duration-300 group-hover:opacity-75" />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="hs-about-value__icon">
                        <StepIcon icon={value.icon} className="size-5" />
                      </span>
                      <span aria-hidden="true" className="hs-card-index-wrap">
                        <span dir="ltr" className="hs-card-index text-[#ff9638]">
                          {formatNumber(index + 1, locale, { minimumIntegerDigits: 2, useGrouping: false })}
                        </span>
                        <span className="hs-card-rule !inline-size-8 !bg-[linear-gradient(90deg,rgba(255,138,36,0.65),rgba(255,138,36,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.65),rgba(255,138,36,0.08))]" />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2">
                      <h3 className="font-display text-lg font-bold leading-snug text-white">
                        {value.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#d7cbc3]/84">{value.body}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg="#f7f3f1" innerBg="#120d13" />
    </section>
  );
}

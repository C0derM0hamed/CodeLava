import Image from "next/image";
import { Check, X } from "lucide-react";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { isSafeHttpUrl } from "@/components/sections/home/utils";
import { StepIcon } from "@/components/sections/process/step-icon";
import { Reveal } from "@/experience/fx/Reveal";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { ClientLogo } from "@/server/queries/types";

export interface WhyUsDifferentiator {
  icon: string;
  title: string;
  body: string;
  proof: string;
}

export interface WhyUsComparisonRow {
  typical: string;
  codelava: string;
}

export interface AboutWhyUsProps {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  lead?: string;
  ctaLabel: string;
  compareTitle: string;
  compareTypicalLabel: string;
  compareCodelavaLabel: string;
  compareRows: WhyUsComparisonRow[];
  items: WhyUsDifferentiator[];
  clientsEyebrow?: string;
  clients?: ClientLogo[];
  /** Surface color below the bottom wave edge (matches Testimonials sand band or page bg). */
  bottomOuterBg?: string;
}

/**
 * Dark Volcanic Obsidian Wave Band — Why Choose CodeLava + Trusted Clients Strip:
 * Left editorial heading + studio comparison card + lava CTA; right 2x2 sculpted obsidian
 * advantage cards; optional bottom trusted-partners glass strip from DB client logos.
 */
export function AboutWhyUs({
  locale,
  eyebrow,
  title,
  lead,
  ctaLabel,
  compareTitle,
  compareTypicalLabel,
  compareCodelavaLabel,
  compareRows,
  items,
  clientsEyebrow,
  clients = [],
  bottomOuterBg = "#f3eeeb",
}: AboutWhyUsProps) {
  const formatIdx = (n: number) =>
    formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <section aria-labelledby="about-why-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg="#f7f3f1" innerBg="#fbf1ea" />

      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-about-bg" />

        <div className="container-lava relative z-10 space-y-12 sm:space-y-16">
          {/* Top 12-Col Asymmetric Split */}
          <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start: Heading + Comparison Card + Lava CTA */}
            <div className="flex flex-col items-start gap-7 lg:col-span-5">
              <VolcanicHeading
                eyebrow={eyebrow}
                title={title}
                description={lead}
                titleId="about-why-title"
                surface="light"
                size="lg"
              />

              <Reveal mode="block" className="abt-compare-card w-full">
                <VolcanicFissureArt className="opacity-45" />

                <div className="relative z-10 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#ff8a24]/25 pb-3">
                    <CodeEmblemTag label={compareTitle} />
                  </div>

                  <div className="grid grid-cols-2 gap-3 text-[0.72rem] font-bold uppercase tracking-[0.12em] rtl:tracking-normal rtl:normal-case">
                    <span className="text-[#6b5a52]">{compareTypicalLabel}</span>
                    <span className="text-daylight-accent">{compareCodelavaLabel}</span>
                  </div>

                  <ul className="divide-y divide-white/[0.08]">
                    {compareRows.map((row, idx) => (
                      <li key={idx} className="grid grid-cols-2 gap-3 py-3 text-xs leading-snug sm:text-[0.8125rem]">
                        <span className="inline-flex items-start gap-2 text-[#6b5a52]">
                          <X
                            size={14}
                            strokeWidth={2.2}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-[#241b18]/35"
                          />
                          <span>{row.typical}</span>
                        </span>
                        <span className="inline-flex items-start gap-2 font-medium text-[#3a2c26]">
                          <Check
                            size={14}
                            strokeWidth={2.4}
                            aria-hidden="true"
                            className="mt-0.5 shrink-0 text-daylight-accent"
                          />
                          <span>{row.codelava}</span>
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Reveal>

              <VolcanicPillCta href="/quote" label={ctaLabel} variant="lava" rings />
            </div>

            {/* End: 2x2 Obsidian Differentiator Cards */}
            <ul className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
              {items.map((item, index) => (
                <Reveal
                  as="li"
                  mode="block"
                  delay={index * 75}
                  key={item.title}
                  className="min-w-0"
                >
                  <div className="abt-why-card group">
                    <VolcanicFissureArt className="opacity-28 transition-opacity duration-300 group-hover:opacity-75" />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="abt-value-card__icon">
                        <StepIcon icon={item.icon} className="size-5" />
                      </span>
                      <span aria-hidden="true" className="hs-card-index-wrap">
                        <span dir="ltr" className="hs-card-index !text-daylight-accent">
                          {formatIdx(index + 1)}
                        </span>
                        <span className="hs-card-rule !w-8 !bg-[linear-gradient(90deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))]" />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2.5">
                      <h3 className="font-display text-lg font-bold leading-snug text-[#241b18] sm:text-[1.15rem]">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#6b5a52]">{item.body}</p>
                    </div>

                    <div className="relative z-10 mt-auto pt-3">
                      <span className="inline-flex items-center rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/14 px-3 py-1 text-xs font-semibold text-daylight-accent-strong">
                        {item.proof}
                      </span>
                    </div>
                  </div>
                </Reveal>
              ))}
            </ul>
          </div>

          {/* Bottom Trusted Client Logos Wall (DB-backed) */}
          {clients.length > 0 ? (
            <div className="space-y-6 border-t border-[#ff8a24]/25 pt-10 sm:pt-12">
              {clientsEyebrow ? (
                <p className="hs-eyebrow hs-heading--dark !mb-0">
                  <span aria-hidden="true" className="hs-eyebrow__rule" />
                  <span className="hs-eyebrow__text">{clientsEyebrow}</span>
                </p>
              ) : null}

              <ul className="grid grid-cols-2 gap-3.5 sm:grid-cols-4 sm:gap-4">
                {clients.map((client) => {
                  const content = client.logo ? (
                    <Image
                      src={client.logo.url}
                      alt={client.logo.alt || client.name}
                      width={client.logo.width ?? 180}
                      height={client.logo.height ?? 60}
                      sizes="180px"
                      className="abt-client-logo h-8 w-auto max-w-[9rem] object-contain sm:h-9"
                    />
                  ) : (
                    <span className="font-display text-sm font-semibold text-[#3a2c26] sm:text-base">
                      {client.name}
                    </span>
                  );

                  return (
                    <li key={client.id} className="abt-client-tile group">
                      {isSafeHttpUrl(client.url) ? (
                        <a
                          href={client.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="pointer"
                          className="grid size-full place-items-center rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                        >
                          {content}
                        </a>
                      ) : (
                        content
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ) : null}
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg={bottomOuterBg} innerBg="#fbf1ea" />
    </section>
  );
}

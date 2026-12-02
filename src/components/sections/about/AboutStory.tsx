import { Compass, Flame, MapPin } from "lucide-react";
import {
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
} from "@/components/sections/home/HomePrimitives";
import { StepIcon } from "@/components/sections/process/step-icon";
import { Reveal } from "@/experience/fx/Reveal";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";

export interface AboutMarketItem {
  icon: string;
  title: string;
  body: string;
  places?: string[];
}

export interface AboutStatement {
  label: string;
  title: string;
  body: string;
  tags: string[];
}

export interface AboutStoryProps {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  lead?: string;
  story: string;
  secondParagraph: string;
  signatureLabel: string;
  signatureNote: string;
  mission: AboutStatement;
  vision: AboutStatement;
  marketsKicker: string;
  marketsTitle: string;
  markets: AboutMarketItem[];
}

/**
 * Warm Pearl band: Editorial Brand Story + Contrasting Mission (Porcelain Glass) &
 * Vision (Dark Obsidian Magma) monolith cards + Regional Footprint dock.
 */
export function AboutStory({
  locale,
  eyebrow,
  title,
  lead,
  story,
  secondParagraph,
  signatureLabel,
  signatureNote,
  mission,
  vision,
  marketsKicker,
  marketsTitle,
  markets,
}: AboutStoryProps) {
  const statements = [
    { ...mission, obsidian: false, icon: Compass },
    { ...vision, obsidian: true, icon: Flame },
  ];

  const formatIdx = (n: number) =>
    formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <section
      id="about-story"
      aria-labelledby="about-story-title"
      className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava relative z-10 space-y-12 sm:space-y-16">
        {/* Top 12-Col Editorial Story + Mission / Vision */}
        <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
          {/* Start: Brand Story & Manifesto */}
          <div className="space-y-7 lg:col-span-5">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={lead}
              titleId="about-story-title"
              size="lg"
            />

            <Reveal mode="block" className="abt-manifesto space-y-4">
              <p className="text-base leading-relaxed font-medium text-[#1b2234] sm:text-[1.0625rem]">
                {story}
              </p>
              <p className="text-[0.95rem] leading-relaxed text-[#4a5165]">
                {secondParagraph}
              </p>
            </Reveal>

            <Reveal
              mode="block"
              delay={90}
              className="flex items-start gap-3.5 rounded-[20px] border border-[#151c2c]/10 bg-white/85 px-5 py-4 shadow-[0_10px_24px_-16px_rgba(32,20,18,0.14)]"
            >
              <span
                aria-hidden="true"
                className="mt-0.5 inline-grid size-9 shrink-0 place-items-center rounded-[11px] bg-[#fff2e6] font-mono text-xs font-bold text-[#e45500]"
              >
                &lt;/&gt;
              </span>
              <div className="min-w-0 space-y-0.5">
                <p className="font-display text-sm font-bold text-[#151c2c]">{signatureLabel}</p>
                <p className="text-xs leading-relaxed text-[#545b6e] sm:text-[0.8125rem]">
                  {signatureNote}
                </p>
              </div>
            </Reveal>
          </div>

          {/* End: Contrasting Mission & Vision Cards */}
          <div className="grid gap-5 sm:grid-cols-2 lg:col-span-7">
            {statements.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal key={item.label} mode="block" delay={idx * 90} className="min-w-0">
                  <article
                    className={
                      item.obsidian
                        ? "abt-statement-card abt-statement-card--obsidian"
                        : "abt-statement-card"
                    }
                  >
                    {item.obsidian ? <VolcanicFissureArt className="opacity-70" /> : <SilkContourArt />}

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span
                        aria-hidden="true"
                        className={
                          item.obsidian
                            ? "inline-grid size-12 place-items-center rounded-[15px] border border-[#ff8a1f]/45 bg-[#ff7a14]/20 text-[#ac4715] shadow-[0_0_20px_-6px_rgba(255,114,20,0.6)]"
                            : "inline-grid size-12 place-items-center rounded-[15px] border border-[#ff8a1f]/20 bg-[#fff3ea] text-[#e45500]"
                        }
                      >
                        <Icon size={22} strokeWidth={1.9} />
                      </span>
                      <span aria-hidden="true" className="hs-card-index-wrap">
                        <span
                          dir="ltr"
                          className={
                            item.obsidian ? "hs-card-index !text-[#ac4715]" : "hs-card-index"
                          }
                        >
                          {formatIdx(idx + 1)}
                        </span>
                        <span
                          className={
                            item.obsidian
                              ? "hs-card-rule !w-8 !bg-[linear-gradient(90deg,rgba(255,156,60,0.7),rgba(255,156,60,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,156,60,0.7),rgba(255,156,60,0.08))]"
                              : "hs-card-rule !w-8"
                          }
                        />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2.5">
                      <p
                        className={
                          item.obsidian
                            ? "text-xs font-bold uppercase tracking-[0.18em] text-[#ac4715] rtl:tracking-normal rtl:normal-case"
                            : "text-xs font-bold uppercase tracking-[0.18em] text-[#c2470a] rtl:tracking-normal rtl:normal-case"
                        }
                      >
                        {item.label}
                      </p>
                      <h3
                        className={
                          item.obsidian
                            ? "font-display text-xl font-extrabold leading-snug text-[#241b18] whitespace-pre-line sm:text-[1.35rem]"
                            : "font-display text-xl font-extrabold leading-snug text-[#151c2c] whitespace-pre-line sm:text-[1.35rem]"
                        }
                      >
                        {item.title}
                      </h3>
                      <p
                        className={
                          item.obsidian
                            ? "pt-1 text-sm leading-relaxed text-[#6b5a52] sm:text-[0.9375rem]"
                            : "pt-1 text-sm leading-relaxed text-[#4a5165] sm:text-[0.9375rem]"
                        }
                      >
                        {item.body}
                      </p>
                    </div>

                    {item.tags.length > 0 ? (
                      <div
                        className={
                          item.obsidian
                            ? "relative z-10 mt-auto flex flex-wrap gap-2 border-t border-[#ad7254]/12 pt-4"
                            : "relative z-10 mt-auto flex flex-wrap gap-2 border-t border-[#151c2c]/8 pt-4"
                        }
                      >
                        {item.tags.map((tag) => (
                          <span
                            key={tag}
                            className={
                              item.obsidian
                                ? "inline-flex items-center rounded-full border border-[#ff8a1f]/35 bg-[#fff8f2] px-3 py-1 text-xs font-semibold text-daylight-accent-strong"
                                : "inline-flex items-center rounded-full border border-[#f26c16]/22 bg-[#fff5ed] px-3 py-1 text-xs font-semibold text-[#b83d00]"
                            }
                          >
                            {tag}
                          </span>
                        ))}
                      </div>
                    ) : null}
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>

        {/* Regional Footprint Strip: Gulf · Egypt · International */}
        {markets.length > 0 ? (
          <Reveal mode="block" className="abt-footprint-dock">
            <div className="mb-5 flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-2.5">
                <span
                  aria-hidden="true"
                  className="inline-grid size-8 place-items-center rounded-full bg-[#fff2e6] text-[#e45500]"
                >
                  <MapPin size={16} strokeWidth={2} />
                </span>
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#c2470a] rtl:tracking-normal rtl:normal-case">
                  {marketsKicker}
                </p>
              </div>
              <p className="font-display text-sm font-bold text-[#151c2c] sm:text-base">
                {marketsTitle.replace(/\n/g, " ")}
              </p>
            </div>

            <ul className="grid gap-4 md:grid-cols-3">
              {markets.map((market) => (
                <li key={market.title} className="abt-market-item">
                  <div className="flex items-center gap-2.5">
                    <span
                      aria-hidden="true"
                      className="inline-grid size-9 shrink-0 place-items-center rounded-[11px] border border-[#ff8a1f]/20 bg-[#fff3ea] text-[#e45500]"
                    >
                      <StepIcon icon={market.icon} className="size-4.5" />
                    </span>
                    <h3 className="font-display text-base font-bold text-[#151c2c]">
                      {market.title}
                    </h3>
                  </div>
                  <p className="text-sm leading-relaxed text-[#4d5467]">{market.body}</p>
                  {market.places && market.places.length > 0 ? (
                    <div className="mt-auto flex flex-wrap gap-1.5 pt-2">
                      {market.places.map((place) => (
                        <span
                          key={place}
                          className="inline-flex items-center rounded-full border border-[#151c2c]/10 bg-white px-2.5 py-0.5 text-xs font-semibold text-[#2d3447]"
                        >
                          {place}
                        </span>
                      ))}
                    </div>
                  ) : null}
                </li>
              ))}
            </ul>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}

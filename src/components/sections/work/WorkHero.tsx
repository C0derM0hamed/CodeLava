import type { CSSProperties } from "react";
import Image from "next/image";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import {
  VolcanicFissureArt,
  VolcanicPillCta,
  VolcanicSwoosh,
  VolcanicWaveEdge,
} from "../home/HomePrimitives";
import type { WorkSectionCopy } from "./types";

export interface WorkHeroProps {
  locale: AppLocale;
  hero: WorkSectionCopy;
  intro?: WorkSectionCopy;
  ctaLabel: string;
  exploreLabel: string;
  totalCount: number;
  categoryCount?: number;
  marketCount?: number;
  fallbackTitle: string;
  publishedBadge?: string;
  statLabels: {
    caseStudies: string;
    disciplines: string;
    markets: string;
  };
}

function splitHeroHeadline(text: string): [string, string | null] {
  const clean = text.trim();
  if (clean.includes("\n")) {
    const [first, ...rest] = clean.split("\n");
    return [first.trim(), rest.join(" ").trim() || null];
  }
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length < 2) return [clean, null];
  if (words.length === 2) return [words[0]!, words[1]!];
  const tailCount = Math.max(1, Math.round(words.length * 0.45));
  const lead = words.slice(0, words.length - tailCount).join(" ");
  const tail = words.slice(words.length - tailCount).join(" ");
  return [lead, tail];
}

export function WorkHero({
  locale,
  hero,
  intro,
  ctaLabel,
  exploreLabel,
  totalCount,
  categoryCount = 0,
  marketCount = 0,
  fallbackTitle,
  publishedBadge,
  statLabels,
}: WorkHeroProps) {
  const [leadTitle, accentTitle] = splitHeroHeadline(hero.title || fallbackTitle);

  const telemetry = [
    totalCount > 0
      ? {
          value: formatNumber(totalCount, locale, { minimumIntegerDigits: 2, useGrouping: false }),
          label: statLabels.caseStudies,
        }
      : null,
    categoryCount > 0
      ? {
          value: formatNumber(categoryCount, locale, { minimumIntegerDigits: 2, useGrouping: false }),
          label: statLabels.disciplines,
        }
      : null,
    marketCount > 0
      ? {
          value: formatNumber(marketCount, locale, { minimumIntegerDigits: 2, useGrouping: false }),
          label: statLabels.markets,
        }
      : null,
  ].filter((item): item is { value: string; label: string } => item !== null);

  return (
    <div className="relative">
      <section
        data-hero-dark="true"
        className="wk-hero pt-[calc(var(--header-h)+clamp(2.5rem,4.5vw,4.5rem))] pb-14 sm:pb-20"
      >
        {/* Ambient volcano photographic glow anchored to end side (mirrored in RTL) */}
        <div aria-hidden="true" className="wk-hero__photo">
          <Image
            src="/media/hero/poster-calm.jpg"
            alt=""
            fill
            priority
            sizes="(max-width: 1024px) 100vw, 68vw"
            className="object-cover object-[50%_38%] rtl:-scale-x-100"
          />
        </div>
        <div aria-hidden="true" className="wk-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-end gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Start: Volcanic Framed Display Column */}
            <div className="wk-hero__bracket flex flex-col items-start gap-6 lg:col-span-7">
              <svg
                aria-hidden="true"
                viewBox="0 0 64 260"
                fill="none"
                preserveAspectRatio="none"
                className="wk-hero__bracket-svg"
              >
                <defs>
                  <linearGradient id="wk-bracket-grad" x1="32" y1="0" x2="8" y2="260" gradientUnits="userSpaceOnUse">
                    <stop offset="0%" stopColor="#ffb347" />
                    <stop offset="48%" stopColor="#ff7a14" />
                    <stop offset="100%" stopColor="#f25500" stopOpacity="0.12" />
                  </linearGradient>
                </defs>
                <path
                  d="M60 4 H24 L12 24 L2 256"
                  stroke="url(#wk-bracket-grad)"
                  strokeWidth="3.2"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>

              <div
                className="wk-enter flex flex-wrap items-center gap-3"
                style={{ "--wk-delay": "30ms" } as CSSProperties}
              >
                <p className="hs-eyebrow !mb-0">
                  <span aria-hidden="true" className="hs-eyebrow__rule" />
                  <span className="hs-eyebrow__text !text-white/84">
                    {hero.eyebrow || fallbackTitle}
                  </span>
                </p>

                {publishedBadge ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/35 bg-[#3a1d0f]/70 px-3 py-1 font-mono text-[0.72rem] font-semibold text-[#ffe6d2] backdrop-blur-md">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]" />
                    <span>{publishedBadge}</span>
                  </span>
                ) : null}
              </div>

              <h1
                className="wk-enter wk-hero__title max-w-[15ch]"
                style={{ "--wk-delay": "95ms" } as CSSProperties}
              >
                <span className="block">{leadTitle}</span>
                {accentTitle ? (
                  <>
                    {" "}
                    <span className="relative mt-1 inline-block max-w-full">
                      <span className="wk-hero__title-accent">{accentTitle}</span>
                      <VolcanicSwoosh className="!mt-2 !ms-0 !w-[min(86%,18rem)]" />
                    </span>
                  </>
                ) : null}
              </h1>

              {hero.description ? (
                <p
                  className="wk-enter max-w-[50ch] text-base leading-relaxed text-[#e6dbd3]/84 sm:text-[1.0625rem]"
                  style={{ "--wk-delay": "155ms" } as CSSProperties}
                >
                  {hero.description}
                </p>
              ) : null}

              <div
                className="wk-enter flex flex-wrap items-center gap-4 pt-2"
                style={{ "--wk-delay": "210ms" } as CSSProperties}
              >
                <VolcanicPillCta href="/quote" label={ctaLabel} variant="lava" rings />
                {totalCount > 0 ? (
                  <VolcanicPillCta href="#portfolio-grid" label={exploreLabel} variant="dark-glass" />
                ) : null}
              </div>
            </div>

            {/* End: Dark Obsidian Studio Telemetry Dossier */}
            <div
              className="wk-enter lg:col-span-5"
              style={{ "--wk-delay": "185ms" } as CSSProperties}
            >
              <div className="wk-hero-dossier p-6 sm:p-7">
                <VolcanicFissureArt className="opacity-75" />

                <div className="relative z-10 space-y-6">
                  <div className="flex items-center justify-between gap-3 border-b border-white/10 pb-4">
                    <span className="inline-flex items-center gap-2 font-mono text-xs font-semibold tracking-[0.14em] text-[#ff9b3d] uppercase rtl:tracking-normal rtl:normal-case">
                      <span aria-hidden="true">&lt;/&gt;</span>
                      <span>{intro?.title || hero.eyebrow || fallbackTitle}</span>
                    </span>
                    <span aria-hidden="true" className="hs-work-dots">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                  </div>

                  {intro?.description ? (
                    <p className="text-sm leading-relaxed text-[#e6dbd3]/82 sm:text-[0.95rem]">
                      {intro.description}
                    </p>
                  ) : null}

                  {telemetry.length > 0 ? (
                    <dl
                      className={
                        telemetry.length === 1
                          ? "grid grid-cols-1 gap-2.5"
                          : telemetry.length === 2
                            ? "grid grid-cols-2 gap-2.5"
                            : "grid grid-cols-3 gap-2.5"
                      }
                    >
                      {telemetry.map((stat) => (
                        <div key={stat.label} className="wk-hero-stat">
                          <dd className="wk-hero-stat__val">
                            <span dir="ltr" className="inline-block tabular-nums">
                              {stat.value}
                            </span>
                          </dd>
                          <dt className="text-[0.72rem] font-medium leading-snug text-[#d4c8c0]">
                            {stat.label}
                          </dt>
                        </div>
                      ))}
                    </dl>
                  ) : null}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VolcanicWaveEdge position="bottom" emblem outerBg="#fbf9f7" innerBg="#100c11" />
    </div>
  );
}

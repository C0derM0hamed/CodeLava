import { Sparkles } from "lucide-react";
import { AchievementsCard } from "@/components/sections/home/HomeAchievements";
import {
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import { cn } from "@/components/ui/cn";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Achievement } from "@/server/queries/types";

export interface AboutMilestoneItem {
  year: string;
  title: string;
  body: string;
  metric: string;
}

export interface AboutMilestonesProps {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  lead?: string;
  verifiedBadge: string;
  achievements: Achievement[];
  timelineHeading: string;
  timelineSubheading: string;
  milestones: AboutMilestoneItem[];
}

/**
 * Warm Ivory band: Key Numbers (live DB AchievementsCard) + Sculpted 4-Chapter
 * Milestones Timeline connected by a glowing molten horizontal filament on desktop
 * and a logical-start vertical lava rail on mobile.
 */
export function AboutMilestones({
  locale,
  eyebrow,
  title,
  lead,
  verifiedBadge,
  achievements,
  timelineHeading,
  timelineSubheading,
  milestones,
}: AboutMilestonesProps) {
  const formatIdx = (n: number) =>
    formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <section aria-labelledby="about-milestones-title" className="hs-band hs-band--ivory">
      <div className="container-lava relative z-10 space-y-14 sm:space-y-16">
        {/* Part A — Key Numbers */}
        <div className="space-y-8 sm:space-y-10">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={lead}
              titleId="about-milestones-title"
              size="lg"
              className="max-w-2xl"
            />
            <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#f26c16]/24 bg-white/92 px-4 py-2 text-xs font-semibold text-[#b83d00] shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)] sm:text-sm">
              <Sparkles size={15} strokeWidth={2} aria-hidden="true" className="text-[#ac4715]" />
              <span>{verifiedBadge}</span>
            </span>
          </div>

          {achievements.length > 0 ? (
            <Reveal mode="block">
              <AchievementsCard achievements={achievements} locale={locale} layout="row" />
            </Reveal>
          ) : null}
        </div>

        {/* Part B — Company Milestones Timeline */}
        {milestones.length > 0 ? (
          <div className="space-y-8 border-t border-[#151c2c]/10 pt-12 sm:pt-14">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-1.5">
                <p className="hs-eyebrow !mb-1">
                  <span aria-hidden="true" className="hs-eyebrow__rule" />
                  <span className="hs-eyebrow__text">{timelineHeading}</span>
                </p>
                <p className="max-w-[54ch] text-sm leading-relaxed text-[#4c5366] sm:text-base">
                  {timelineSubheading}
                </p>
              </div>
            </div>

            <div className="abt-timeline-track">
              {/* Connecting molten filament across the 4 desktop year nodes */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-10 top-[1.075rem] z-0 hidden h-[2px] bg-[image:var(--gradient-heat-seam)] opacity-90 lg:block"
              />

              <ol className="abt-timeline-list relative z-10 grid gap-5 lg:grid-cols-4">
                {milestones.map((milestone, index) => {
                  const isCurrent = index === milestones.length - 1;
                  return (
                    <Reveal
                      as="li"
                      mode="block"
                      delay={index * 80}
                      key={milestone.year}
                      className="relative flex min-w-0 flex-col gap-4"
                    >
                      {/* Mobile timeline dot */}
                      <span aria-hidden="true" className="abt-timeline-node-mobile lg:hidden" />

                      {/* Year pill node */}
                      <div className="flex items-center justify-between gap-3">
                        <span
                          dir="ltr"
                          className={cn(
                            "abt-year-node",
                            isCurrent && "abt-year-node--current",
                          )}
                        >
                          {milestone.year}
                        </span>
                        <span
                          dir="ltr"
                          className="font-mono text-xs font-semibold text-daylight-muted tabular-nums lg:hidden"
                        >
                          {formatIdx(index + 1)}
                        </span>
                      </div>

                      {/* Milestone Card */}
                      <article
                        className={cn(
                          "abt-milestone-card",
                          isCurrent && "abt-milestone-card--current",
                        )}
                      >
                        {isCurrent ? (
                          <VolcanicFissureArt className="opacity-65" />
                        ) : (
                          <SilkContourArt />
                        )}

                        <div className="relative z-10 hidden items-center justify-between gap-3 lg:flex">
                          <span aria-hidden="true" className="hs-card-index-wrap">
                            <span
                              dir="ltr"
                              className={cn(
                                "hs-card-index",
                                isCurrent && "!text-[#ac4715]",
                              )}
                            >
                              {formatIdx(index + 1)}
                            </span>
                            <span
                              className={cn(
                                "hs-card-rule !w-8",
                                isCurrent &&
                                  "!bg-[linear-gradient(90deg,rgba(255,156,60,0.72),rgba(255,156,60,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,156,60,0.72),rgba(255,156,60,0.08))]",
                              )}
                            />
                          </span>
                        </div>

                        <div className="relative z-10 space-y-2">
                          <h3
                            className={cn(
                              "font-display text-lg font-bold leading-snug",
                              isCurrent ? "text-[#241b18]" : "text-[#151c2c]",
                            )}
                          >
                            {milestone.title}
                          </h3>
                          <p
                            className={cn(
                              "text-sm leading-relaxed",
                              isCurrent ? "text-[#6b5a52]" : "text-[#4c5366]",
                            )}
                          >
                            {milestone.body}
                          </p>
                        </div>

                        <div
                          className={cn(
                            "relative z-10 mt-auto border-t pt-3.5",
                            isCurrent ? "border-[#ad7254]/12" : "border-[#151c2c]/8",
                          )}
                        >
                          <span
                            className={cn(
                              "inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold",
                              isCurrent
                                ? "border-[#ff8a1f]/42 bg-[#ff7a14]/18 text-[#ac4715]"
                                : "border-[#f26c16]/22 bg-[#fff5ed] text-[#b83d00]",
                            )}
                          >
                            {milestone.metric}
                          </span>
                        </div>
                      </article>
                    </Reveal>
                  );
                })}
              </ol>
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

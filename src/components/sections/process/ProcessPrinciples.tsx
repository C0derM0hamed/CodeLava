import { CheckCircle2, type LucideIcon } from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import "@/components/sections/home/home-sections.css";
import "./process.css";

export interface ProcessPrincipleItem {
  key: string;
  number: string;
  title: string;
  body: string;
  tag: string;
  icon: LucideIcon;
}

export interface ProcessPrinciplesProps {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  items: ProcessPrincipleItem[];
  commitments: string[];
}

/**
 * Deep volcanic obsidian principles band framed by glowing wave transitions + </> emblem:
 * 6 numbered engineering habits on dark lava-glass cards + bottom glassy commitments bar.
 */
export function ProcessPrinciples({
  eyebrow,
  title,
  description,
  ctaLabel,
  items,
  commitments,
}: ProcessPrinciplesProps) {
  return (
    <section aria-labelledby="process-principles-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg="#f7f3f1" innerBg="#fbf1ea" />

      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-about-bg" />

        <div className="container-lava relative z-10 space-y-[var(--space-heading)]">
          {/* Split Header */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="process-principles-title"
              surface="light"
              size="lg"
              className="max-w-2xl"
            />
            <div className="shrink-0 lg:pb-1">
              <VolcanicPillCta href="/work" label={ctaLabel} variant="glass" />
            </div>
          </div>

          {/* 6 Engineering Principles Grid */}
          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {items.map((item, idx) => {
              const Icon = item.icon;
              return (
                <Reveal as="li" mode="block" delay={idx * 65} key={item.key} className="min-w-0">
                  <article className="proc-principle-card group">
                    <VolcanicFissureArt className="opacity-30 transition-opacity duration-300 group-hover:opacity-70" />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="proc-principle-card__icon">
                        <Icon size={21} strokeWidth={1.9} />
                      </span>
                      <span dir="ltr" className="proc-principle-card__num">
                        {item.number}
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2">
                      <h3 className="font-display text-lg font-bold leading-snug text-[#241b18]">
                        {item.title}
                      </h3>
                      <p className="text-[0.9rem] leading-relaxed text-[#6b5a52]">
                        {item.body}
                      </p>
                    </div>

                    <div className="relative z-10 mt-auto flex items-center justify-between gap-3 pt-4">
                      <span
                        aria-hidden="true"
                        className="h-px flex-1 bg-gradient-to-r from-[#ff8a1f]/55 to-transparent rtl:bg-gradient-to-l"
                      />
                      <span className="shrink-0 rounded-full border border-[#ff8a24]/30 bg-[#fff1e6] px-3 py-1 text-[0.72rem] font-semibold text-daylight-accent-strong">
                        {item.tag}
                      </span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ol>

          {/* Bottom Glassy Commitments Bar */}
          {commitments.length > 0 ? (
            <ul className="proc-commit-bar" aria-label={eyebrow}>
              {commitments.map((commitment, idx) => (
                <li
                  key={idx}
                  className="inline-flex items-center gap-2.5 text-sm font-medium text-[#3a2c26]"
                >
                  <CheckCircle2
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="shrink-0 text-daylight-accent"
                  />
                  <span>{commitment}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg="#fbf9f7" innerBg="#fbf1ea" />
    </section>
  );
}

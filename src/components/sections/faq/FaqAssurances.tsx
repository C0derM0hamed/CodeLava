import { KeyRound, Languages, Milestone, ShieldCheck } from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export type FaqAssuranceKey = "ownership" | "milestones" | "privacy" | "bilingual";

export interface FaqAssuranceItem {
  key: FaqAssuranceKey;
  number: string;
  title: string;
  body: string;
  tag: string;
}

export interface FaqAssurancesProps {
  eyebrow: string;
  title: string;
  description: string;
  ctaLabel: string;
  items: FaqAssuranceItem[];
  topOuterBg?: string;
  bottomOuterBg?: string;
}

const ASSURANCE_ICONS = {
  ownership: KeyRound,
  milestones: Milestone,
  privacy: ShieldCheck,
  bilingual: Languages,
} as const;

/**
 * Dark Volcanic Obsidian Wave Band:
 * Highlights the 4 engagement commitments clients ask about most—source ownership,
 * milestone predictability, NDA/data privacy, and native EN/AR parity—framed by
 * glowing wave transitions and volcanic fissure cards.
 */
export function FaqAssurances({
  eyebrow,
  title,
  description,
  ctaLabel,
  items,
  topOuterBg = "#f7f3f1",
  bottomOuterBg = "#fbf9f7",
}: FaqAssurancesProps) {
  return (
    <section aria-labelledby="faq-assurances-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg={topOuterBg} innerBg="#fbf1ea" />

      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-about-bg" />

        <div className="container-lava relative z-10 space-y-11 sm:space-y-14">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="faq-assurances-title"
              surface="light"
              size="lg"
              className="max-w-2xl"
            />
            <VolcanicPillCta href="/process" label={ctaLabel} variant="glass" />
          </div>

          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {items.map((item, idx) => {
              const Icon = ASSURANCE_ICONS[item.key];
              return (
                <li key={item.key} className="min-w-0">
                  <Reveal mode="block" delay={idx * 70} className="h-full">
                    <article className="faq-pillar-card">
                      <VolcanicFissureArt className="opacity-55" />

                      <div className="relative z-10 flex items-center justify-between gap-3">
                        <span aria-hidden="true" className="faq-pillar-card__icon">
                          <Icon size={20} strokeWidth={1.9} />
                        </span>
                        <span aria-hidden="true" className="hs-card-index-wrap">
                          <span dir="ltr" className="hs-card-index !text-daylight-accent">
                            {item.number}
                          </span>
                          <span className="hs-card-rule !w-7 !bg-[linear-gradient(90deg,rgba(255,146,56,0.68),rgba(255,146,56,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,146,56,0.68),rgba(255,146,56,0.08))]" />
                        </span>
                      </div>

                      <div className="relative z-10 space-y-2">
                        <h3 className="font-display text-lg font-extrabold leading-snug text-[#241b18]">
                          {item.title}
                        </h3>
                        <p className="text-sm leading-relaxed text-[#6b5a52]">{item.body}</p>
                      </div>

                      <div className="relative z-10 mt-auto pt-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/14 px-3 py-1 text-[0.72rem] font-semibold text-daylight-accent-strong">
                          <span
                            aria-hidden="true"
                            className="size-1.5 rounded-full bg-[#ff8a1f]"
                          />
                          <span>{item.tag}</span>
                        </span>
                      </div>
                    </article>
                  </Reveal>
                </li>
              );
            })}
          </ol>
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg={bottomOuterBg} innerBg="#fbf1ea" />
    </section>
  );
}

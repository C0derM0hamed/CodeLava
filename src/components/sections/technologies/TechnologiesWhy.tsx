import {
  Activity,
  BrainCircuit,
  CheckCircle2,
  Code2,
  KeyRound,
  Languages,
  ShieldCheck,
  type LucideIcon,
} from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export type TechPrincipleIconKey =
  | "longevity"
  | "typesafety"
  | "bilingual"
  | "resilience"
  | "ai"
  | "ownership";

export interface TechPrincipleItem {
  key: TechPrincipleIconKey;
  number: string;
  title: string;
  body: string;
  tag: string;
}

export interface TechnologiesWhyProps {
  eyebrow: string;
  title: string;
  description?: string;
  ctaLabel: string;
  ctaHref?: string;
  principles: TechPrincipleItem[];
  commitments: string[];
  topOuterBg?: string;
  bottomOuterBg?: string;
}

const PRINCIPLE_ICONS: Record<TechPrincipleIconKey, LucideIcon> = {
  longevity: ShieldCheck,
  typesafety: Code2,
  bilingual: Languages,
  resilience: Activity,
  ai: BrainCircuit,
  ownership: KeyRound,
};

/**
 * Dark Volcanic Obsidian Wave Band — "Why This Stack" Engineering Principles:
 * Six sculpted dark obsidian cards with glowing lava icon tiles, molten fissure art,
 * mono indices, principle tags, and a bottom studio commitments strip.
 */
export function TechnologiesWhy({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref = "/process",
  principles,
  commitments,
  topOuterBg = "#f7f3f1",
  bottomOuterBg = "#fbf9f7",
}: TechnologiesWhyProps) {
  return (
    <section aria-labelledby="tech-why-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg={topOuterBg} innerBg="#130e14" />

      <div className="hs-volcanic-band__body surface-dark">
        <div aria-hidden="true" className="hs-volcanic-band__grid" />

        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="tech-why-title"
              surface="dark"
              size="lg"
              className="max-w-2xl"
            />
            <VolcanicPillCta href={ctaHref} label={ctaLabel} variant="dark-glass" />
          </div>

          <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {principles.map((item, index) => {
              const Icon = PRINCIPLE_ICONS[item.key];
              return (
                <Reveal
                  as="li"
                  mode="block"
                  delay={(index % 3) * 75}
                  key={item.key}
                  className="min-w-0"
                >
                  <div className="tech-why-card group">
                    <VolcanicFissureArt className="opacity-25 transition-opacity duration-300 group-hover:opacity-75" />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="tech-why-card__icon">
                        <Icon size={20} strokeWidth={1.9} />
                      </span>
                      <span aria-hidden="true" className="hs-card-index-wrap">
                        <span dir="ltr" className="hs-card-index !text-[#ff9838]">
                          {item.number}
                        </span>
                        <span className="hs-card-rule !w-8 !bg-[linear-gradient(90deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))]" />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2.5">
                      <h3 className="font-display text-lg font-bold leading-snug text-white sm:text-[1.15rem]">
                        {item.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#dfd3ca]/82">{item.body}</p>
                    </div>

                    <div className="relative z-10 mt-auto pt-3">
                      <span className="inline-flex items-center rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/14 px-3 py-1 text-xs font-semibold text-[#ffd8b3]">
                        {item.tag}
                      </span>
                    </div>
                  </div>
                </Reveal>
              );
            })}
          </ul>

          {commitments.length > 0 ? (
            <ul className="tech-commit-bar" aria-label={eyebrow}>
              {commitments.map((commitment, idx) => (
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
                  <span>{commitment}</span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      <VolcanicWaveEdge position="bottom" outerBg={bottomOuterBg} innerBg="#120d13" />
    </section>
  );
}

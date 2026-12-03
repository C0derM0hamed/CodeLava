import {
  CheckCircle2,
  FileText,
  Inbox,
  Rocket,
  Video,
  type LucideIcon,
} from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export type ContactNextStepKey = "s1" | "s2" | "s3" | "s4";

export interface ContactNextStepItem {
  key: ContactNextStepKey;
  number: string;
  timing: string;
  title: string;
  body: string;
}

export interface ContactCommitmentItem {
  title: string;
  body: string;
}

export interface ContactNextStepsProps {
  eyebrow: string;
  title: string;
  description?: string;
  ctaLabel: string;
  ctaHref?: string;
  steps: ContactNextStepItem[];
  commitments: ContactCommitmentItem[];
  topOuterBg?: string;
  bottomOuterBg?: string;
}

const STEP_ICONS: Record<ContactNextStepKey, LucideIcon> = {
  s1: Inbox,
  s2: Video,
  s3: FileText,
  s4: Rocket,
};

/**
 * Dark Volcanic Obsidian Wave Band — "What Happens Next" + Reassurance Commitments:
 * Four sculpted dark obsidian step cards with glowing lava icon badges, mono indices,
 * timing pills, molten fissure art, and a 4-column studio commitment strip.
 */
export function ContactNextSteps({
  eyebrow,
  title,
  description,
  ctaLabel,
  ctaHref = "/process",
  steps,
  commitments,
  topOuterBg = "#f7f3f1",
  bottomOuterBg = "#fbf9f7",
}: ContactNextStepsProps) {
  return (
    <section aria-labelledby="contact-next-title" className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" emblem outerBg={topOuterBg} innerBg="#130e14" />

      <div className="hs-volcanic-band__body surface-dark">
        <div aria-hidden="true" className="hs-volcanic-band__grid" />

        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="contact-next-title"
              surface="dark"
              size="lg"
              className="max-w-2xl"
            />
            <VolcanicPillCta href={ctaHref} label={ctaLabel} variant="dark-glass" />
          </div>

          <ol className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {steps.map((step, index) => {
              const Icon = STEP_ICONS[step.key];
              return (
                <Reveal
                  as="li"
                  mode="block"
                  delay={index * 70}
                  key={step.key}
                  className="min-w-0"
                >
                  <article className="cnt-step-card group">
                    <VolcanicFissureArt className="opacity-25 transition-opacity duration-300 group-hover:opacity-75" />

                    <div className="relative z-10 flex items-center justify-between gap-3">
                      <span aria-hidden="true" className="cnt-step-card__icon">
                        <Icon size={20} strokeWidth={1.9} />
                      </span>
                      <span aria-hidden="true" className="hs-card-index-wrap">
                        <span dir="ltr" className="hs-card-index !text-[#ff9838]">
                          {step.number}
                        </span>
                        <span className="hs-card-rule !w-7 !bg-[linear-gradient(90deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.68),rgba(255,138,36,0.08))]" />
                      </span>
                    </div>

                    <div className="relative z-10 space-y-2.5">
                      <h3 className="font-display text-lg font-bold leading-snug text-white">
                        {step.title}
                      </h3>
                      <p className="text-sm leading-relaxed text-[#dfd3ca]/82">{step.body}</p>
                    </div>

                    <div className="relative z-10 mt-auto pt-3">
                      <span className="inline-flex items-center rounded-full border border-[#ff8a1f]/32 bg-[#ff7a14]/14 px-3 py-1 text-xs font-semibold text-[#ffd8b3]">
                        {step.timing}
                      </span>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </ol>

          {commitments.length > 0 ? (
            <ul className="cnt-commit-bar" aria-label={eyebrow}>
              {commitments.map((item, idx) => (
                <li key={idx} className="flex items-start gap-2.5">
                  <CheckCircle2
                    size={17}
                    strokeWidth={2}
                    aria-hidden="true"
                    className="mt-0.5 shrink-0 text-[#ff8f26]"
                  />
                  <div className="min-w-0 space-y-0.5">
                    <p className="text-sm font-semibold text-[#f7ece4]">{item.title}</p>
                    <p className="text-xs leading-relaxed text-[#d6c8be]/76">{item.body}</p>
                  </div>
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

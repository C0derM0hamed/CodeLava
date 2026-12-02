import { VolcanoImage } from "@/components/site/VolcanoImage";
import { Clock, Code2, Layers, Languages, ShieldCheck } from "lucide-react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import {
  ServiceBrushSwoosh,
  ServiceCodeTag,
  ServiceHeroBracket,
  ServicePillCta,
  ServiceWaveEdge,
  splitServiceHeadline,
} from "@/components/sections/services/ServicesPrimitives";
import { Reveal } from "@/experience/fx/Reveal";
import "@/components/sections/services/services.css";
import "./process.css";

export interface ProcessHeroPhaseItem {
  key: string;
  number: string;
  title: string;
  duration: string;
}

export interface ProcessHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  ctaLabel: string;
  stagesLabel: string;
  glanceLabel: string;
  glanceSubtitle: string;
  durationLabel: string;
  phasesCountLabel: string;
  typicalTimelineLabel: string;
  highlights: {
    demos: string;
    ownership: string;
    bilingual: string;
  };
  phases: ProcessHeroPhaseItem[];
}

/**
 * Dark volcanic hero matching Services & Home editorial craft:
 * angled glowing orange bracket, ember-streak eyebrow, two-tone display H1 with italic
 * orange second line + brush swoosh, inline engineering highlights, volcanic pill CTAs,
 * and an obsidian 6-phase delivery roadmap index card.
 */
export function ProcessHero({
  eyebrow,
  title,
  description,
  ctaLabel,
  stagesLabel,
  glanceLabel,
  glanceSubtitle,
  durationLabel,
  phasesCountLabel,
  typicalTimelineLabel,
  highlights,
  phases,
}: ProcessHeroProps) {
  const [heroLine1, heroLine2] = splitServiceHeadline(title);

  const highlightItems = [
    { icon: Layers, label: highlights.demos },
    { icon: Code2, label: highlights.ownership },
    { icon: Languages, label: highlights.bilingual },
  ];

  return (
    <>
      <section data-hero-dark="true" className="svc-hero">
        <VolcanoImage className="svc-hero__volcano" />
        <div aria-hidden="true" className="svc-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Framed Volcanic Hero Copy */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <p className="svc-hero-eyebrow">
                <span className="svc-hero-eyebrow__label">{eyebrow}</span>
                <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
              </p>

              <h1 className="svc-title svc-title--hero svc-heading--dark">
                {heroLine1 ? <span className="svc-title__line1 text-white">{heroLine1}</span> : null}
                {heroLine2 ? (
                  <span className="svc-title__accent-wrap">
                    <span
                      className="svc-title__line2"
                      style={{
                        backgroundImage:
                          "linear-gradient(96deg, #ff9d3b 0%, #ff7a18 52%, #f25800 100%)",
                      }}
                    >
                      {heroLine2}
                    </span>
                    <ServiceBrushSwoosh />
                  </span>
                ) : null}
              </h1>

              {description ? (
                <p className="svc-lead !text-[#ebe0d8]/82">{description}</p>
              ) : null}

              <ul className="svc-highlights" aria-label={eyebrow}>
                {highlightItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <li key={idx} className="svc-highlight">
                      <span aria-hidden="true" className="svc-highlight__icon">
                        <Icon size={18} strokeWidth={2} />
                      </span>
                      <span className="svc-highlight__label">{item.label}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ServicePillCta href="/quote" label={ctaLabel} variant="lava" rings />
                {phases.length > 0 ? (
                  <ServicePillCta
                    href="#phases"
                    label={stagesLabel}
                    variant="dark-glass"
                    direction="down"
                  />
                ) : null}
              </div>
            </div>

            {/* End Column: Obsidian 6-Phase Index Card */}
            {phases.length > 0 ? (
              <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
                <aside className="svc-index-card" aria-label={glanceLabel}>
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
                    <div className="space-y-0.5">
                      <ServiceCodeTag label={glanceLabel} />
                      <p className="pt-1 text-xs text-[#d6c9bf]/75">{glanceSubtitle}</p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-white/14 bg-white/[0.06] px-2.5 py-1 text-xs font-semibold text-[#f4ebe4] tabular-nums">
                        <ShieldCheck size={12} aria-hidden="true" className="text-[#ff9c3c]" />
                        <span>{phasesCountLabel}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a1f]/40 bg-[#ff7a14]/20 px-2.5 py-1 text-xs font-semibold text-[#ffe2c7] tabular-nums">
                        <Clock size={12} aria-hidden="true" className="text-[#ff9c3c]" />
                        <span>{typicalTimelineLabel}</span>
                      </span>
                    </div>
                  </div>

                  <div className="proc-index-rail">
                    {phases.length > 1 ? (
                      <span aria-hidden="true" className="proc-index-rail__line" />
                    ) : null}
                    <ol className="relative space-y-0.5">
                      {phases.map((phase) => (
                        <li key={phase.key}>
                          <a
                            href={`#phase-${phase.key}`}
                            data-cursor="pointer"
                            className="proc-index-row group"
                          >
                            <span dir="ltr" className="proc-index-row__dot">
                              {phase.number}
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="block truncate font-display text-[0.94rem] font-semibold text-[#fbf7f2] transition-colors group-hover:text-[#ffb066]">
                                {phase.title}
                              </span>
                            </span>
                            {phase.duration ? (
                              <span className="proc-index-row__duration hidden sm:inline-flex">
                                <span className="sr-only">{durationLabel}: </span>
                                {phase.duration}
                              </span>
                            ) : null}
                            <span aria-hidden="true" className="proc-index-row__arrow">
                              <ArrowRightIcon
                                size={13}
                                className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                              />
                            </span>
                          </a>
                        </li>
                      ))}
                    </ol>
                  </div>
                </aside>
              </Reveal>
            ) : null}
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />
    </>
  );
}

import { VolcanoImage } from "@/components/site/VolcanoImage";
import { Check, Clock, ShieldCheck, Sparkles, Timer, Zap } from "lucide-react";
import { VolcanicFissureArt } from "@/components/sections/home/HomePrimitives";
import {
  ServiceBrushSwoosh,
  ServiceCodeTag,
  ServiceHeroBracket,
  ServicePillCta,
  ServiceWaveEdge,
  splitServiceHeadline,
} from "@/components/sections/services/ServicesPrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export interface QuoteHeroProps {
  eyebrow: string;
  statusBadge: string;
  title: string;
  description?: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  highlights: {
    reply: string;
    nda: string;
    noObligation: string;
  };
  console: {
    badge: string;
    subtitle: string;
    timeLabel: string;
    timeValue: string;
    replyLabel: string;
    replyValue: string;
    includesLabel: string;
    includes: string[];
    autosave: string;
  };
}

/**
 * Dark Volcanic Quote Hero:
 * Glowing angled bracket, ember-streak eyebrow + proposal turnaround badge, heavy two-tone
 * display H1 with italic fiery orange second line + calligraphic brush swoosh, value pillars,
 * dual volcanic pill CTAs, and an Obsidian Proposal Blueprint Console previewing what the
 * guided brief delivers.
 */
export function QuoteHero({
  eyebrow,
  statusBadge,
  title,
  description,
  primaryCta,
  secondaryCta,
  highlights,
  console: consoleData,
}: QuoteHeroProps) {
  const [line1, line2] = splitServiceHeadline(title);

  const highlightItems = [
    { icon: Zap, label: highlights.reply },
    { icon: ShieldCheck, label: highlights.nda },
    { icon: Sparkles, label: highlights.noObligation },
  ];

  return (
    <>
      <section data-hero-dark="true" aria-labelledby="quote-hero-title" className="qt-hero">
        <VolcanoImage className="qt-hero__volcano" />
        <div aria-hidden="true" className="qt-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Framed Volcanic Hero Copy */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="svc-hero-eyebrow !mb-0">
                  <span className="svc-hero-eyebrow__label">{eyebrow}</span>
                  <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
                </p>

                <span className="qt-hero-status">
                  <span aria-hidden="true" className="qt-hero-status__dot" />
                  <span>{statusBadge}</span>
                </span>
              </div>

              <h1 id="quote-hero-title" className="svc-title svc-title--hero svc-heading--dark">
                {line1 ? <span className="svc-title__line1 text-white">{line1}</span> : null}
                {line2 ? (
                  <span className="svc-title__accent-wrap">
                    <span
                      className="svc-title__line2"
                      style={{
                        backgroundImage:
                          "linear-gradient(96deg, #ff9d3b 0%, #ff7a18 52%, #f25800 100%)",
                      }}
                    >
                      {line2}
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
                        <Icon size={17} strokeWidth={2} />
                      </span>
                      <span className="svc-highlight__label">{item.label}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ServicePillCta
                  href={primaryCta.href}
                  label={primaryCta.label}
                  variant="lava"
                  rings
                  direction={primaryCta.href.startsWith("#") ? "down" : "forward"}
                />
                <ServicePillCta
                  href={secondaryCta.href}
                  label={secondaryCta.label}
                  variant="dark-glass"
                />
              </div>
            </div>

            {/* End Column: Obsidian Proposal Blueprint Console */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <aside className="qt-hero-console" aria-label={consoleData.badge}>
                <VolcanicFissureArt className="opacity-65" />

                <div className="relative z-10 space-y-4">
                  {/* Console Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-3.5">
                    <div className="space-y-1">
                      <ServiceCodeTag label={consoleData.badge} />
                      <p className="text-xs text-[#d6c9bf]/78">{consoleData.subtitle}</p>
                    </div>
                    <span aria-hidden="true" className="hs-work-dots pt-1.5">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                  </div>

                  {/* Brief Time & First Reply Telemetry */}
                  <dl className="grid grid-cols-2 gap-2.5">
                    <div className="qt-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <Timer aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{consoleData.timeLabel}</dt>
                      </div>
                      <dd className="qt-hero-kpi__value tabular-nums">{consoleData.timeValue}</dd>
                    </div>

                    <div className="qt-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <Clock aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{consoleData.replyLabel}</dt>
                      </div>
                      <dd className="qt-hero-kpi__value tabular-nums">{consoleData.replyValue}</dd>
                    </div>
                  </dl>

                  {/* Proposal Deliverables Checklist */}
                  {consoleData.includes.length > 0 ? (
                    <div className="space-y-2 border-t border-white/10 pt-3.5">
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/75 uppercase rtl:tracking-normal rtl:normal-case">
                        {consoleData.includesLabel}
                      </p>
                      <ul className="space-y-2">
                        {consoleData.includes.map((item, idx) => (
                          <li key={idx} className="qt-console-item">
                            <span aria-hidden="true" className="qt-console-item__check">
                              <Check size={12} strokeWidth={2.7} />
                            </span>
                            <span className="text-sm leading-snug font-medium text-[#f5ebe4]">
                              {item}
                            </span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}

                  {/* Auto-save Footer Note */}
                  <div className="flex items-start gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-xs text-[#e6dbd3]/84">
                    <ShieldCheck aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#ff9638]" />
                    <p className="min-w-0 leading-relaxed">{consoleData.autosave}</p>
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />
    </>
  );
}

import { VolcanoImage } from "@/components/site/VolcanoImage";
import Image from "next/image";
import { Languages, ShieldCheck, Sparkles } from "lucide-react";
import {
  ServiceBrushSwoosh,
  ServiceCodeTag,
  ServiceHeroBracket,
  ServicePillCta,
  ServiceWaveEdge,
  splitServiceHeadline,
} from "@/components/sections/services/ServicesPrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export interface AboutHeroHighlight {
  value: string;
  label: string;
}

export interface AboutHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  primaryLabel: string;
  secondaryLabel: string;
  imageAlt: string;
  badgeTag: string;
  regionsTag: string;
  pillars: {
    senior: string;
    bilingual: string;
    ownership: string;
  };
  highlights?: AboutHeroHighlight[];
}

/**
 * Dark volcanic About CodeLava hero:
 * Angled glowing orange bracket, ember streak eyebrow, heavy two-tone headline with
 * italic orange gradient second line + brush swoosh, pillar bar, fiery lava + dark-glass
 * pill CTAs, and an obsidian brand monolith framing the volcano key art + live KPI strip.
 */
export function AboutHero({
  eyebrow,
  title,
  description,
  primaryLabel,
  secondaryLabel,
  imageAlt,
  badgeTag,
  regionsTag,
  pillars,
  highlights = [],
}: AboutHeroProps) {
  const [line1, line2] = splitServiceHeadline(title);

  const pillarItems = [
    { icon: Sparkles, label: pillars.senior },
    { icon: Languages, label: pillars.bilingual },
    { icon: ShieldCheck, label: pillars.ownership },
  ];

  return (
    <>
      <section data-hero-dark="true" aria-labelledby="about-hero-title" className="abt-hero">
        <VolcanoImage className="abt-hero__volcano" />
        <div aria-hidden="true" className="abt-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start: Framed Brand Story Editorial Column */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <p className="svc-hero-eyebrow">
                <span className="svc-hero-eyebrow__label">{eyebrow}</span>
                <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
              </p>

              <h1 id="about-hero-title" className="svc-title svc-title--hero svc-heading--dark">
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
                {pillarItems.map((item, idx) => {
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
                <ServicePillCta href="/quote" label={primaryLabel} variant="lava" rings />
                <ServicePillCta
                  href="#about-story"
                  label={secondaryLabel}
                  variant="dark-glass"
                  direction="down"
                />
              </div>
            </div>

            {/* End: Obsidian Brand Monolith (Volcano Key Art + Live Proof Strip) */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <div className="abt-monolith">
                <div className="mb-3.5 flex flex-wrap items-center justify-between gap-2.5 border-b border-white/12 pb-3.5">
                  <ServiceCodeTag label={badgeTag} />
                  <span className="inline-flex items-center rounded-full border border-[#ff8a1f]/35 bg-[#ff7a14]/15 px-3 py-1 text-xs font-semibold text-[#ffe2c7]">
                    {regionsTag}
                  </span>
                </div>

                <div className="abt-monolith__frame group aspect-[16/10]">
                  <Image
                    src="/brand/logo-key-art.webp"
                    alt={imageAlt}
                    fill
                    priority
                    sizes="(max-width: 1023px) 92vw, 560px"
                    className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.035] motion-reduce:group-hover:scale-100"
                  />
                  <span
                    aria-hidden="true"
                    className="lava-seam-hairline pointer-events-none absolute inset-x-8 bottom-0 z-10 h-[1.5px] opacity-85"
                  />
                </div>

                {highlights.length > 0 ? (
                  <dl className="mt-3.5 grid grid-cols-3 gap-2.5">
                    {highlights.slice(0, 3).map((item) => (
                      <div key={item.label} className="abt-hero-kpi">
                        <dd dir="ltr" className="abt-hero-kpi__value tabular-nums">
                          {item.value}
                        </dd>
                        <dt className="text-[11px] font-medium leading-tight text-[#dfd2c8]/85 sm:text-xs">
                          {item.label}
                        </dt>
                      </div>
                    ))}
                  </dl>
                ) : null}
              </div>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />
    </>
  );
}

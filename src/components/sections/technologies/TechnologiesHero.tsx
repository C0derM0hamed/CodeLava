import { VolcanoImage } from "@/components/site/VolcanoImage";
import type { CSSProperties } from "react";
import { Boxes, Cpu, KeyRound, Languages, Layers, ShieldCheck } from "lucide-react";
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
import type { Technology } from "@/server/queries/types";
import { resolveTechnologyBrand, TechnologyLogo } from "./TechnologyLogo";

export interface TechnologiesHeroLayerLink {
  key: string;
  label: string;
  count: string;
}

export interface TechnologiesHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  badgeTag: string;
  consoleSubtitle: string;
  stackCountBadge?: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  highlights: {
    proven: string;
    bilingual: string;
    ownership: string;
  };
  stats: {
    techCount: string;
    techLabel: string;
    layerCount: string;
    layerLabel: string;
    serviceCount?: string;
    serviceLabel?: string;
  };
  jumpToLayerLabel: string;
  layers: TechnologiesHeroLayerLink[];
  preview: Technology[];
}

/**
 * Dark Volcanic Technologies Hero:
 * Angled glowing orange bracket, ember-streak eyebrow + live stack badge, heavy two-tone
 * display H1 with italic fiery orange second line + calligraphic brush swoosh, value pillars,
 * dual volcanic pill CTAs, and an Obsidian Stack Console with KPI telemetry, luminous brand
 * logo preview grid, and direct jump links to each architectural layer.
 */
export function TechnologiesHero({
  eyebrow,
  title,
  description,
  badgeTag,
  consoleSubtitle,
  stackCountBadge,
  primaryCta,
  secondaryCta,
  highlights,
  stats,
  jumpToLayerLabel,
  layers,
  preview,
}: TechnologiesHeroProps) {
  const [line1, line2] = splitServiceHeadline(title);

  const highlightItems = [
    { icon: ShieldCheck, label: highlights.proven },
    { icon: Languages, label: highlights.bilingual },
    { icon: KeyRound, label: highlights.ownership },
  ];

  // Pick a balanced cross-category showcase of up to 8 flagship technologies for the obsidian console
  const showcasePreview = preview.slice(0, 8);

  return (
    <>
      <section data-hero-dark="true" aria-labelledby="tech-hero-title" className="tech-hero">
        <VolcanoImage className="tech-hero__volcano" />
        <div aria-hidden="true" className="tech-hero__grid" />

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

                {stackCountBadge ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/38 bg-[#3a1d0f]/70 px-3 py-1 font-mono text-[0.72rem] font-semibold text-[#ffe6d2] backdrop-blur-md tabular-nums">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                    />
                    <span>{stackCountBadge}</span>
                  </span>
                ) : null}
              </div>

              <h1 id="tech-hero-title" className="svc-title svc-title--hero svc-heading--dark">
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
                />
                <ServicePillCta
                  href={secondaryCta.href}
                  label={secondaryCta.label}
                  variant="dark-glass"
                  direction={secondaryCta.href.startsWith("#") ? "down" : "forward"}
                />
              </div>
            </div>

            {/* End Column: Obsidian Stack Architecture Console */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <aside className="tech-hero-console" aria-label={badgeTag}>
                <VolcanicFissureArt className="opacity-65" />

                <div className="relative z-10 space-y-4">
                  {/* Console Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-3.5">
                    <div className="space-y-1">
                      <ServiceCodeTag label={badgeTag} />
                      <p className="text-xs text-[#d6c9bf]/75">{consoleSubtitle}</p>
                    </div>
                    <span aria-hidden="true" className="hs-work-dots pt-1.5">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                  </div>

                  {/* Stack KPI Telemetry */}
                  <dl
                    className={
                      stats.serviceCount
                        ? "grid grid-cols-3 gap-2 sm:gap-2.5"
                        : "grid grid-cols-2 gap-3"
                    }
                  >
                    <div className="tech-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[10.5px] font-medium text-[#d8cbc2]/85 sm:text-[11px]">
                        <Cpu aria-hidden="true" className="hidden size-3.5 shrink-0 text-[#ff9638] sm:inline" />
                        <dt className="truncate">{stats.techLabel}</dt>
                      </div>
                      <dd dir="ltr" className="tech-hero-kpi__value tabular-nums">
                        {stats.techCount}
                      </dd>
                    </div>

                    <div className="tech-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[10.5px] font-medium text-[#d8cbc2]/85 sm:text-[11px]">
                        <Layers aria-hidden="true" className="hidden size-3.5 shrink-0 text-[#ff9638] sm:inline" />
                        <dt className="truncate">{stats.layerLabel}</dt>
                      </div>
                      <dd dir="ltr" className="tech-hero-kpi__value tabular-nums">
                        {stats.layerCount}
                      </dd>
                    </div>

                    {stats.serviceCount && stats.serviceLabel ? (
                      <div className="tech-hero-kpi">
                        <div className="flex w-full items-center gap-1.5 text-[10.5px] font-medium text-[#d8cbc2]/85 sm:text-[11px]">
                          <Boxes aria-hidden="true" className="hidden size-3.5 shrink-0 text-[#ff9638] sm:inline" />
                          <dt className="truncate">{stats.serviceLabel}</dt>
                        </div>
                        <dd dir="ltr" className="tech-hero-kpi__value tabular-nums">
                          {stats.serviceCount}
                        </dd>
                      </div>
                    ) : null}
                  </dl>

                  {/* Luminous 8-Tile Flagship Stack Preview */}
                  {showcasePreview.length > 0 ? (
                    <ul
                      aria-hidden="true"
                      className="grid grid-cols-4 gap-2.5"
                    >
                      {showcasePreview.map((technology) => {
                        const brand = resolveTechnologyBrand(technology);
                        return (
                          <li
                            key={technology.id}
                            title={technology.name}
                            className="tech-console-tile"
                            style={{ "--tech-brand": brand } as CSSProperties}
                          >
                            <TechnologyLogo
                              technology={technology}
                              size="sm"
                              surface="dark"
                              className="size-9 rounded-xl"
                            />
                            <span
                              dir="ltr"
                              className="max-w-full truncate text-[0.675rem] font-semibold text-[#e6dbd3]/85"
                            >
                              {technology.name}
                            </span>
                          </li>
                        );
                      })}
                    </ul>
                  ) : null}

                  {/* Direct Architectural Layer Jump Links */}
                  {layers.length > 0 ? (
                    <div className="border-t border-white/10 pt-3.5">
                      <p className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/75 uppercase rtl:tracking-normal rtl:normal-case">
                        {jumpToLayerLabel}
                      </p>
                      <ul className="flex flex-wrap gap-1.5">
                        {layers.map((layer) => (
                          <li key={layer.key}>
                            <a
                              href={`#tech-${layer.key}`}
                              data-cursor="pointer"
                              className="tech-hero-layer-chip"
                            >
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-[#ff8a1f]"
                              />
                              <span>{layer.label}</span>
                              <span
                                dir="ltr"
                                className="font-mono text-[0.68rem] font-semibold text-[#ffb36b]/85 tabular-nums"
                              >
                                {layer.count}
                              </span>
                            </a>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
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

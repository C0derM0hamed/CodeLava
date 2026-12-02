import { VolcanoImage } from "@/components/site/VolcanoImage";
import {
  CalendarClock,
  CheckCircle2,
  FileText,
  Lock,
  ShieldCheck,
  Trash2,
} from "lucide-react";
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
import { Link } from "@/i18n/navigation";

export interface PrivacyHeroProps {
  breadcrumbs: {
    ariaLabel: string;
    home: string;
    current: string;
  };
  eyebrow: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  lastUpdatedIso: string;
  title: string;
  description: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  highlights: {
    noTrackers: string;
    privateFiles: string;
    control: string;
  };
  console: {
    badge: string;
    subtitle: string;
    updatedTitle: string;
    sectionsTitle: string;
    sectionsValue: string;
    summaryTitle: string;
    summaryPoints: string[];
  };
}

/**
 * Dark Volcanic Privacy Hero:
 * Breadcrumbs bar, angled glowing orange bracket, ember-streak eyebrow + Last Updated pill,
 * heavy two-tone display H1 with italic fiery orange second line + calligraphic brush swoosh,
 * trust pillars, dual CTAs, and an Obsidian Document Summary Console transitioning via a
 * glowing </> wave edge into the warm ivory legal reading sheet.
 */
export function PrivacyHero({
  breadcrumbs,
  eyebrow,
  lastUpdatedLabel,
  lastUpdatedDate,
  lastUpdatedIso,
  title,
  description,
  primaryCta,
  secondaryCta,
  highlights,
  console: consoleData,
}: PrivacyHeroProps) {
  const [line1, line2] = splitServiceHeadline(title);

  const highlightItems = [
    { icon: ShieldCheck, label: highlights.noTrackers },
    { icon: Lock, label: highlights.privateFiles },
    { icon: Trash2, label: highlights.control },
  ];

  return (
    <>
      <header data-hero-dark="true" aria-labelledby="privacy-hero-title" className="prv-hero">
        <VolcanoImage className="prv-hero__volcano" />
        <div aria-hidden="true" className="prv-hero__grid" />

        <div className="container-lava relative z-10 space-y-8 sm:space-y-10">
          {/* Top Breadcrumbs Bar */}
          <nav
            aria-label={breadcrumbs.ariaLabel}
            className="border-b border-white/10 pb-4"
          >
            <ol className="flex items-center gap-2 text-xs text-white/60 sm:text-sm">
              <li className="shrink-0">
                <Link href="/" data-cursor="pointer" className="transition-colors hover:text-white">
                  {breadcrumbs.home}
                </Link>
              </li>
              <li aria-hidden="true" className="shrink-0 text-white/25">/</li>
              <li aria-current="page" className="min-w-0 truncate font-semibold text-[#ff9b3d]">
                {breadcrumbs.current}
              </li>
            </ol>
          </nav>

          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Framed Volcanic Hero Copy */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="svc-hero-eyebrow !mb-0">
                  <span className="svc-hero-eyebrow__label">{eyebrow}</span>
                  <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
                </p>

                <span className="prv-updated-pill">
                  <span aria-hidden="true" className="prv-updated-pill__dot" />
                  <span>{lastUpdatedLabel}:</span>
                  <time dateTime={lastUpdatedIso} className="font-bold text-white">
                    {lastUpdatedDate}
                  </time>
                </span>
              </div>

              <h1 id="privacy-hero-title" className="svc-title svc-title--hero svc-heading--dark">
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

              <p className="svc-lead !text-[#ebe0d8]/84">{description}</p>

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
                  direction="down"
                />
                <ServicePillCta
                  href={secondaryCta.href}
                  label={secondaryCta.label}
                  variant="dark-glass"
                  direction={secondaryCta.href.startsWith("#") ? "down" : "forward"}
                />
              </div>
            </div>

            {/* End Column: Obsidian Document Brief Console */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <aside className="prv-hero-console" aria-label={consoleData.badge}>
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

                  {/* Document Metadata KPIs */}
                  <dl className="grid grid-cols-2 gap-2.5">
                    <div className="prv-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <CalendarClock aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{consoleData.updatedTitle}</dt>
                      </div>
                      <dd className="prv-hero-kpi__value tabular-nums">
                        <time dateTime={lastUpdatedIso}>{lastUpdatedDate}</time>
                      </dd>
                    </div>

                    <div className="prv-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <FileText aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{consoleData.sectionsTitle}</dt>
                      </div>
                      <dd className="prv-hero-kpi__value tabular-nums">
                        {consoleData.sectionsValue}
                      </dd>
                    </div>
                  </dl>

                  {/* Plain-Language Summary */}
                  <div className="space-y-2.5 border-t border-white/10 pt-3.5">
                    <p className="text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/75 uppercase rtl:tracking-normal rtl:normal-case">
                      {consoleData.summaryTitle}
                    </p>
                    <ul className="space-y-2.5">
                      {consoleData.summaryPoints.map((point, idx) => (
                        <li
                          key={idx}
                          className="flex items-start gap-2.5 text-xs leading-relaxed text-[#ece2da]/88 rtl:leading-[1.8] sm:text-[0.82rem]"
                        >
                          <CheckCircle2
                            aria-hidden="true"
                            size={15}
                            strokeWidth={2.2}
                            className="mt-0.5 shrink-0 text-[#ff9230]"
                          />
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </header>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Ivory Prose */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#fbf9f7" innerBg="#0c080d" />
    </>
  );
}

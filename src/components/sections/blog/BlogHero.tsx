import { VolcanoImage } from "@/components/site/VolcanoImage";
import { BookOpen, BrainCircuit, Clock, Code2, Languages, Layers } from "lucide-react";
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

export interface BlogHeroProps {
  eyebrow: string;
  title: string;
  description?: string;
  badgeTag: string;
  publishedBadge?: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  highlights: {
    architecture: string;
    bilingual: string;
    ai: string;
  };
  stats?: {
    articleCount: string;
    articleLabel: string;
    topicCount: string;
    topicLabel: string;
    avgMinutes?: string;
    avgMinutesLabel?: string;
    topTopicsLabel?: string;
    topTopics?: Array<{ name: string; href: string }>;
  };
}

/**
 * Dark volcanic Blog Index hero:
 * Angled glowing orange bracket, ember-streak eyebrow, heavy two-tone display H1 with
 * italic fiery orange second line + brush swoosh, pillar highlights, volcanic pill CTAs,
 * and an obsidian editorial dispatch desk card with live counts & clickable topic chips.
 */
export function BlogHero({
  eyebrow,
  title,
  description,
  badgeTag,
  publishedBadge,
  primaryCta,
  secondaryCta,
  highlights,
  stats,
}: BlogHeroProps) {
  const [line1, line2] = splitServiceHeadline(title);

  const highlightItems = [
    { icon: Code2, label: highlights.architecture },
    { icon: Languages, label: highlights.bilingual },
    { icon: BrainCircuit, label: highlights.ai },
  ];

  return (
    <>
      <section data-hero-dark="true" aria-labelledby="blog-hero-title" className="blg-hero">
        <VolcanoImage className="blg-hero__volcano" />
        <div aria-hidden="true" className="blg-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Framed Volcanic Editorial Copy */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="svc-hero-eyebrow !mb-0">
                  <span className="svc-hero-eyebrow__label">{eyebrow}</span>
                  <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
                </p>

                {publishedBadge ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/38 bg-[#3a1d0f]/70 px-3 py-1 font-mono text-[0.72rem] font-semibold text-[#ffe6d2] backdrop-blur-md">
                    <span
                      aria-hidden="true"
                      className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                    />
                    <span>{publishedBadge}</span>
                  </span>
                ) : null}
              </div>

              <h1 id="blog-hero-title" className="svc-title svc-title--hero svc-heading--dark">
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

            {/* End Column: Obsidian Editorial Dispatch Desk */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <aside className="blg-hero-desk" aria-label={badgeTag}>
                <VolcanicFissureArt className="opacity-70" />

                <div className="relative z-10 space-y-5">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/12 pb-4">
                    <ServiceCodeTag label={badgeTag} />
                    <span aria-hidden="true" className="hs-work-dots">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                  </div>

                  {stats ? (
                    <dl
                      className={
                        stats.avgMinutes
                          ? "grid grid-cols-3 gap-2.5"
                          : "grid grid-cols-2 gap-3"
                      }
                    >
                      <div className="blg-hero-kpi">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                          <BookOpen aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                          <dt className="truncate">{stats.articleLabel}</dt>
                        </div>
                        <dd dir="ltr" className="blg-hero-kpi__value tabular-nums">
                          {stats.articleCount}
                        </dd>
                      </div>

                      <div className="blg-hero-kpi">
                        <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                          <Layers aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                          <dt className="truncate">{stats.topicLabel}</dt>
                        </div>
                        <dd dir="ltr" className="blg-hero-kpi__value tabular-nums">
                          {stats.topicCount}
                        </dd>
                      </div>

                      {stats.avgMinutes && stats.avgMinutesLabel ? (
                        <div className="blg-hero-kpi">
                          <div className="flex items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                            <Clock aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                            <dt className="truncate">{stats.avgMinutesLabel}</dt>
                          </div>
                          <dd className="blg-hero-kpi__value tabular-nums">
                            {stats.avgMinutes}
                          </dd>
                        </div>
                      ) : null}
                    </dl>
                  ) : null}

                  {stats?.topTopics && stats.topTopics.length > 0 ? (
                    <div className="border-t border-white/10 pt-4">
                      {stats.topTopicsLabel ? (
                        <p className="mb-2.5 text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/75 uppercase rtl:tracking-normal rtl:normal-case">
                          {stats.topTopicsLabel}
                        </p>
                      ) : null}
                      <ul className="flex flex-wrap gap-2">
                        {stats.topTopics.slice(0, 5).map((topic) => (
                          <li key={topic.name}>
                            <Link
                              href={topic.href}
                              data-cursor="pointer"
                              className="blg-hero-topic-chip"
                            >
                              <span
                                aria-hidden="true"
                                className="size-1.5 rounded-full bg-[#ff8a1f]"
                              />
                              <span>{topic.name}</span>
                            </Link>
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

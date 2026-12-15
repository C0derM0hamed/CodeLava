import Image from "next/image";
import { PhoneStage } from "../work/PhoneStage";
import { deviceFor } from "../work/device";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Achievement, Project, ProjectDetail } from "@/server/queries/types";
import { AchievementsCard } from "./HomeAchievements";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "./HomePrimitives";
import "./home-sections.css";

export interface HomeFeaturedProjectProps {
  locale: AppLocale;
  eyebrow?: string;
  title?: string;
  description?: string;
  /** Used when only achievements are available (no published project). */
  achievementsTitle: string;
  achievementsLabel: string;
  caseStudyLabel: string;
  technologiesLabel: string;
  allWorkLabel: string;
  project: Project | null;
  detail: ProjectDetail | null;
  secondaryProjects?: Project[];
  achievements: Achievement[];
}

/**
 * Selected Work + Impact Milestones:
 * Editorial volcanic header -> flagship 2-panel dark obsidian case study monolith
 * (browser-framed cover showcase + obsidian brief card with real KPIs & stack) ->
 * full-width 4-up porcelain milestones ribbon underneath.
 */
export function HomeFeaturedProject({
  locale,
  eyebrow,
  title,
  description,
  achievementsTitle,
  achievementsLabel,
  caseStudyLabel,
  technologiesLabel,
  allWorkLabel,
  project,
  detail,
  secondaryProjects = [],
  achievements,
}: HomeFeaturedProjectProps) {
  const hasStats = achievements.length > 0;
  if (!project && !hasStats) return null;

  if (!project) {
    return (
      <section aria-labelledby="home-work-title" className="hs-band hs-band--ivory hs-band--seam-top">
        <div className="container-lava space-y-10">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title || achievementsTitle}
            description={description}
            titleId="home-work-title"
          />
          <Reveal mode="block">
            <AchievementsCard achievements={achievements} locale={locale} layout="row" label={achievementsLabel} />
          </Reveal>
        </div>
      </section>
    );
  }

  const technologies = detail?.technologies ?? [];
  const metrics = detail?.metrics?.slice(0, 3) ?? [];
  const features = detail?.features?.slice(0, 3) ?? [];
  const hasDistinctHeader = Boolean(title && title !== project.title);
  const href = `/work/${project.slug}`;
  const metaParts = [
    project.clientName,
    project.industry,
    project.year ? formatNumber(project.year, locale, { useGrouping: false }) : null,
  ].filter(Boolean);

  return (
    <section aria-labelledby="home-work-title" className="hs-band hs-band--ivory hs-band--seam-top">
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        {/* Top split header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title || project.title}
            description={description || project.summary || undefined}
            titleId="home-work-title"
            className="max-w-2xl"
          />

          <div className="flex flex-wrap items-center gap-3 lg:justify-end">
            <VolcanicPillCta href="/work" label={allWorkLabel} variant="glass" />
          </div>
        </div>

        {/* Flagship 2-panel volcanic case study monolith */}
        <div className="hs-work-showcase">
          {/* Start: Framed device showcase stage */}
          <Reveal mode="block" className="hs-work-stage">
            <Link
              href={href}
              data-cursor="view"
              aria-label={`${project.title} — ${caseStudyLabel}`}
              className="hs-work-frame group block focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
            >
              {/* Minimal volcanic studio chrome bar */}
              <div className="hs-work-chrome flex-wrap">
                <div className="flex items-center gap-2.5 min-w-0">
                  {metaParts.length > 0 ? (
                    <>
                      <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ff8a24]" />
                      <span className="truncate font-mono text-[0.72rem] text-white/55">
                        {metaParts.join(" · ")}
                      </span>
                    </>
                  ) : null}
                </div>

                {project.category ? (
                  <CodeEmblemTag label={project.category.name} className="shrink-0" />
                ) : (
                  <CodeEmblemTag className="shrink-0" />
                )}
              </div>

              {/* Cover viewport */}
              <div className="hs-work-media project-media-stage">
                {deviceFor(project) === "phone" && (detail?.gallery.length || project.cover) ? (
                  <PhoneStage screens={detail?.gallery.length ? detail.gallery.map((g) => g.media) : [project.cover!]} title={project.title} max={5} sizes="220px" />
                ) : project.cover ? (
                  <Image
                    src={project.cover.url}
                    alt={project.cover.alt || project.title}
                    fill
                    sizes="(max-width: 1023px) 92vw, 860px"
                    placeholder={project.cover.blurDataUrl ? "blur" : "empty"}
                    blurDataURL={project.cover.blurDataUrl ?? undefined}
                    className="project-media-image"
                  />
                ) : (
                  <div className="home-project-plate surface-dark flex size-full flex-col justify-end gap-1.5 p-8">
                    {project.clientName ? <span className="text-sm text-muted">{project.clientName}</span> : null}
                    <span className="font-display text-2xl font-bold text-text">{project.title}</span>
                  </div>
                )}

              </div>
              <div className="mt-2 flex items-center justify-between gap-3 rounded-2xl border border-white/14 bg-[#120c10]/82 px-4 py-2.5 backdrop-blur-md">
                <div className="min-w-0">
                  {project.highlightMetric ? (
                    <div className="flex items-baseline gap-2 truncate">
                      <span
                        dir="ltr"
                        className="font-mono text-sm font-bold text-[#ff9638] tabular-nums"
                      >
                        {project.highlightMetric.value}
                      </span>
                      <span className="truncate text-xs font-medium text-white/80">
                        {project.highlightMetric.label}
                      </span>
                    </div>
                  ) : (
                    <span className="block truncate text-xs font-semibold text-white/90">
                      {project.title}
                    </span>
                  )}
                </div>
                <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] text-white shadow-[0_0_14px_rgba(255,114,20,0.65)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-108">
                  <ArrowRightIcon size={14} strokeWidth={2.2} />
                </span>
              </div>
            </Link>
          </Reveal>

          {/* End: Dark Obsidian Case Brief Card */}
          <Reveal mode="block" delay={90} className="flex">
            <div className="hs-work-brief w-full">
              <VolcanicFissureArt className="opacity-85" />

              {/* Top meta index + duration/category */}
              <div className="relative z-10 flex items-center justify-between gap-3">
                <span aria-hidden="true" className="hs-card-index-wrap">
                  <span dir="ltr" className="hs-card-index text-[#ff922e]">
                    {formatNumber(1, locale, { minimumIntegerDigits: 2, useGrouping: false, arabicIndic: false })}
                  </span>
                  <span className="hs-card-rule !bg-[linear-gradient(90deg,rgba(255,138,36,0.75),rgba(255,138,36,0.1))] rtl:!bg-[linear-gradient(270deg,rgba(255,138,36,0.75),rgba(255,138,36,0.1))]" />
                </span>
                {detail?.duration ? (
                  <span className="rounded-full border border-[#ff8a24]/35 bg-[#3a1d0f]/70 px-3 py-1 font-mono text-[0.72rem] font-medium text-[#ffe6d2]">
                    {detail.duration}
                  </span>
                ) : null}
              </div>

              {/* Project dossier header (never duplicates the top section title/summary) */}
              <div className="relative z-10 space-y-2.5">
                {hasDistinctHeader ? (
                  <>
                    <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-white rtl:tracking-normal sm:text-[1.6rem]">
                      {project.title}
                    </h3>
                    {project.summary ? (
                      <p className="text-sm leading-relaxed text-[#dfd5ce]/85 sm:text-[0.95rem]">
                        {project.summary}
                      </p>
                    ) : null}
                  </>
                ) : (
                  <>
                    {project.industry ? (
                      <p className="text-xs font-semibold tracking-wider text-[#ff9b3d] uppercase rtl:tracking-normal">
                        {project.industry}
                      </p>
                    ) : null}
                    <h3 className="font-display text-2xl font-bold leading-snug tracking-tight text-white rtl:tracking-normal sm:text-[1.55rem]">
                      {project.clientName || project.category?.name || project.title}
                    </h3>
                    {features.length > 0 ? (
                      <ul className="space-y-1.5 pt-1">
                        {features.map((feat) => (
                          <li key={feat.title} className="flex items-start gap-2.5 text-sm leading-snug text-[#e6dbd3]/88">
                            <span
                              aria-hidden="true"
                              className="mt-1.5 size-1.5 shrink-0 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                            />
                            <span>{feat.title}</span>
                          </li>
                        ))}
                      </ul>
                    ) : null}
                  </>
                )}
              </div>

              {/* Project KPIs from detail.metrics */}
              {metrics.length > 0 ? (
                <div
                  className={
                    metrics.length === 1
                      ? "relative z-10 grid grid-cols-1 gap-2.5"
                      : metrics.length === 2
                        ? "relative z-10 grid grid-cols-2 gap-2.5"
                        : "relative z-10 grid grid-cols-2 gap-2.5 sm:grid-cols-3"
                  }
                >
                  {metrics.map((m, idx) => (
                    <div
                      key={`${m.value}-${m.label}`}
                      className={`hs-work-kpi ${metrics.length === 3 && idx === 2 ? "col-span-2 sm:col-span-1" : ""}`}
                    >
                      <span dir="ltr" className="hs-work-kpi__value tabular-nums">
                        {m.value}
                      </span>
                      <span className="text-[0.75rem] leading-snug text-[#d4c8c0]">
                        {m.label}
                      </span>
                    </div>
                  ))}
                </div>
              ) : null}

              {/* Stack pills */}
              {technologies.length > 0 ? (
                <ul className="relative z-10 flex flex-wrap gap-2" aria-label={technologiesLabel}>
                  {technologies.slice(0, 6).map((tech) => (
                    <li key={tech.slug}>
                      <span
                        dir="ltr"
                        className="inline-flex items-center gap-1.5 rounded-full border border-white/12 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#f5ece6] backdrop-blur-sm"
                      >
                        {tech.icon ? (
                          <Image
                            src={tech.icon.url}
                            alt=""
                            width={13}
                            height={13}
                            className="size-3.5 object-contain"
                          />
                        ) : (
                          <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
                        )}
                        <span>{tech.name}</span>
                      </span>
                    </li>
                  ))}
                </ul>
              ) : null}

              {/* Primary CTA */}
              <div className="relative z-10 mt-auto flex flex-wrap items-center gap-3 pt-2">
                <VolcanicPillCta href={href} label={caseStudyLabel} variant="lava" />
              </div>
            </div>
          </Reveal>
        </div>

        {/* Secondary Multi-Project KPI Showcase Row */}
        {secondaryProjects.length > 0 ? (
          <ul
            className={
              secondaryProjects.length === 2
                ? "grid grid-cols-1 gap-5 md:grid-cols-2"
                : "grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3"
            }
          >
            {secondaryProjects.slice(0, 3).map((item, index) => {
              const itemHref = `/work/${item.slug}`;
              const idxLabel = formatNumber(index + 2, locale, {
                minimumIntegerDigits: 2,
                useGrouping: false,
                arabicIndic: false,
              });
              const metaLabel = [item.clientName, item.industry]
                .filter(Boolean)
                .slice(0, 2)
                .join(" · ");

              return (
                <Reveal as="li" mode="block" delay={index * 70} key={item.id} className="min-w-0">
                  <Link
                    href={itemHref}
                    data-cursor="view"
                    aria-label={`${item.title} — ${caseStudyLabel}`}
                    className="hs-work-subcard group"
                  >
                    <div className="hs-work-subcard__media">
                      {item.cover ? (
                        <Image
                          src={item.cover.url}
                          alt={item.cover.alt || item.title}
                          fill
                          sizes="(max-width: 767px) 92vw, (max-width: 1023px) 46vw, 400px"
                          placeholder={item.cover.blurDataUrl ? "blur" : "empty"}
                          blurDataURL={item.cover.blurDataUrl ?? undefined}
                          className="object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                        />
                      ) : (
                        <div className="flex size-full flex-col justify-end gap-1 bg-gradient-to-br from-[#211512] via-[#140e12] to-[#0d090d] p-5">
                          {item.clientName ? (
                            <span className="text-xs text-white/65">{item.clientName}</span>
                          ) : null}
                          <span className="font-display text-lg font-bold text-white">{item.title}</span>
                        </div>
                      )}
                      {item.category ? (
                        <CodeEmblemTag
                          label={item.category.name}
                          className="absolute inset-block-start-3 inset-inline-start-3 z-10 backdrop-blur-md"
                        />
                      ) : null}
                    </div>

                    <div className="flex flex-1 flex-col gap-3 p-5 sm:p-6">
                      {item.highlightMetric ? (
                        <div className="inline-flex w-fit max-w-full items-center gap-2 rounded-full border border-[#ff8a24]/30 bg-[#fff3ea] px-3 py-1">
                          <span
                            dir="ltr"
                            className="font-mono text-xs font-bold text-[#d94d00] tabular-nums"
                          >
                            {item.highlightMetric.value}
                          </span>
                          <span className="truncate text-xs font-semibold text-[#1e2536]">
                            {item.highlightMetric.label}
                          </span>
                        </div>
                      ) : item.industry || item.clientName ? (
                        <div className="inline-flex w-fit max-w-full items-center rounded-full border border-[#151c2c]/12 bg-[#f7f2ee] px-3 py-1 text-xs font-semibold text-[#3f4556]">
                          <span className="truncate">{item.industry || item.clientName}</span>
                        </div>
                      ) : null}

                      <h3 className="font-display text-lg font-bold leading-snug text-[#151c2c] transition-colors group-hover:text-[#d94d00]">
                        {item.title}
                      </h3>

                      {item.summary ? (
                        <p className="line-clamp-2 text-sm leading-relaxed text-[#4f5668]">
                          {item.summary}
                        </p>
                      ) : null}

                      <div className="mt-auto flex items-center justify-between gap-3 pt-2">
                        <div className="flex min-w-0 items-center gap-2.5">
                          <span dir="ltr" className="hs-card-index">
                            {idxLabel}
                          </span>
                          {metaLabel ? (
                            <span className="truncate text-xs font-medium text-[#687082]">
                              {metaLabel}
                            </span>
                          ) : null}
                        </div>
                        <span aria-hidden="true" className="hs-round-arrow">
                          <ArrowRightIcon
                            size={15}
                            strokeWidth={2}
                            className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                          />
                        </span>
                      </div>
                    </div>
                  </Link>
                </Reveal>
              );
            })}
          </ul>
        ) : null}

        {/* Full-width Milestones Ribbon */}
        {hasStats ? (
          <Reveal mode="block" delay={140}>
            <AchievementsCard
              achievements={achievements}
              locale={locale}
              layout="row"
              label={achievementsLabel}
            />
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}

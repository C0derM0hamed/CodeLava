import type { CSSProperties } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { ProjectDetail } from "@/server/queries";
import { volcanoImage } from "@/components/site/VolcanoImage";
import { CodeEmblemTag, VolcanicSwoosh, VolcanicWaveEdge } from "../home/HomePrimitives";
import { CaseStudyMediaFrame } from "./CaseStudyMediaFrame";
import { deviceFor } from "./device";

export interface CaseStudyHeroProps {
  locale: AppLocale;
  project: ProjectDetail;
  isDraft: boolean;
  labels: {
    home: string;
    work: string;
    backToWork: string;
    breadcrumbsAria: string;
    playVideo: string;
    pauseVideo: string;
    draftPreview?: string;
    visitSite?: string;
    openInNewTab?: string;
  };
}

function splitCaseTitle(title: string): [string, string | null] {
  const clean = title.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length < 3) return [clean, null];
  const tailCount = Math.max(1, Math.min(3, Math.round(words.length * 0.4)));
  return [
    words.slice(0, words.length - tailCount).join(" "),
    words.slice(words.length - tailCount).join(" "),
  ];
}

export function CaseStudyHero({
  locale,
  project,
  isDraft,
  labels,
}: CaseStudyHeroProps) {
  const isRtl = locale === "ar";
  const yearLabel = project.year
    ? formatNumber(project.year, locale, { useGrouping: false })
    : null;
  const [titleLead, titleAccent] = splitCaseTitle(project.title);
  const chromeMeta = [project.clientName, project.industry, yearLabel]
    .filter(Boolean)
    .join(" · ");

  return (
    <div className="relative">
      <section
        data-hero-dark="true"
        className="wk-hero pt-[calc(var(--header-h)+clamp(2rem,3.5vw,3.5rem))] pb-12 sm:pb-16"
      >
        {/* Ambient photographic volcanic warmth at top-end */}
        <div aria-hidden="true" className="wk-hero__photo opacity-20">
          <Image
            src={volcanoImage}
            alt=""
            fill
            sizes="(max-width: 1024px) 100vw, 68vw"
            className="object-cover object-[50%_30%] rtl:-scale-x-100"
          />
        </div>
        <div aria-hidden="true" className="wk-hero__grid" />

        <div className="container-lava relative z-10 space-y-8 sm:space-y-11">
          {/* Top Bar: Breadcrumbs + Dark-Glass Back Pill */}
          <div
            className="wk-enter flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5"
            style={{ "--wk-delay": "20ms" } as CSSProperties}
          >
            <nav aria-label={labels.breadcrumbsAria} className="min-w-0 flex-1">
              <ol className="flex items-center gap-2 overflow-hidden text-xs text-white/55 sm:text-sm">
                <li className="shrink-0">
                  <Link href="/" data-cursor="pointer" className="transition-colors hover:text-white">
                    {labels.home}
                  </Link>
                </li>
                <li aria-hidden="true" className="shrink-0 text-white/25">/</li>
                <li className="shrink-0">
                  <Link href="/work" data-cursor="pointer" className="transition-colors hover:text-white">
                    {labels.work}
                  </Link>
                </li>
                <li aria-hidden="true" className="shrink-0 text-white/25">/</li>
                <li aria-current="page" className="min-w-0 truncate font-semibold text-[#ff9b3d]">
                  {project.title}
                </li>
              </ol>
            </nav>

            <Link
              href="/work"
              data-cursor="pointer"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-white/16 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md transition-[border-color,background-color,color,transform] active:scale-[0.98] motion-reduce:active:scale-100 hover:border-[#ff8a24]/60 hover:bg-[#ff8a24]/15 hover:text-white sm:text-sm"
            >
              <ArrowLeft
                aria-hidden="true"
                className="rtl-flip size-3.5 text-[#ff9638] transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
              />
              <span>{labels.backToWork}</span>
            </Link>
          </div>

          {/* Editorial Title & Summary Split */}
          <div className="grid items-end gap-7 lg:grid-cols-12 lg:gap-12">
            <div className="space-y-5 lg:col-span-8">
              <div
                className="wk-enter flex flex-wrap items-center gap-2.5"
                style={{ "--wk-delay": "65ms" } as CSSProperties}
              >
                {project.category ? (
                  <Link
                    href={`/work?category=${encodeURIComponent(project.category.slug)}`}
                    data-cursor="pointer"
                    className="transition-transform hover:-translate-y-0.5"
                  >
                    <CodeEmblemTag
                      label={project.category.name}
                      className="border-[#ff8a24]/40 bg-[#3a1d0f]/75 text-[#ffe6d2]"
                    />
                  </Link>
                ) : null}

                {yearLabel ? (
                  <span className="inline-flex items-center rounded-full border border-white/14 bg-white/[0.06] px-3 py-1 font-mono text-xs font-semibold text-white/85 tabular-nums backdrop-blur-md">
                    {yearLabel}
                  </span>
                ) : null}

                {project.clientCountryName ? (
                  <span className="inline-flex items-center rounded-full border border-white/14 bg-white/[0.06] px-3 py-1 text-xs font-medium text-white/80 backdrop-blur-md">
                    {project.clientCountryName}
                  </span>
                ) : null}

                {isDraft ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200">
                    {labels.draftPreview || (isRtl ? "معاينة مسودة" : "Draft preview")}
                  </span>
                ) : null}
              </div>

              <h1
                className="wk-enter wk-hero__title wk-hero__title--case"
                style={{ "--wk-delay": "110ms" } as CSSProperties}
              >
                <span>{titleLead}</span>
                {titleAccent ? (
                  <>
                    {" "}
                    <span className="relative inline-block max-w-full align-top">
                      <span className="wk-hero__title-accent">{titleAccent}</span>
                      <VolcanicSwoosh className="!mt-1.5 !ms-0 !w-[min(92%,15rem)]" />
                    </span>
                  </>
                ) : null}
              </h1>
            </div>

            {project.summary || project.liveUrl ? (
              <div
                className="wk-enter space-y-5 lg:col-span-4 lg:pb-1"
                style={{ "--wk-delay": "165ms" } as CSSProperties}
              >
                {project.summary ? (
                  <p className="border-s-2 border-[#ff821a] ps-4 text-base leading-relaxed text-[#e6dbd3]/84 sm:text-[1.03rem]">
                    {project.summary}
                  </p>
                ) : null}

                {project.liveUrl && labels.visitSite ? (
                  <div className="ps-4">
                    <a
                      href={project.liveUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      data-cursor="pointer"
                      aria-label={
                        labels.openInNewTab
                          ? `${labels.visitSite} (${labels.openInNewTab})`
                          : labels.visitSite
                      }
                      className="group inline-flex items-center gap-2 rounded-full border border-[#ff8a24]/50 bg-[#2a150c]/80 px-4 py-2 text-xs font-semibold text-[#ffe6d2] backdrop-blur-md transition-[border-color,background-color,color,transform] active:scale-[0.98] motion-reduce:active:scale-100 hover:border-[#ff9c3c] hover:bg-[#ff7a18] hover:text-white sm:text-sm"
                    >
                      <span>{labels.visitSite}</span>
                      <ArrowUpRight
                        aria-hidden="true"
                        className="rtl-flip size-3.5 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5"
                      />
                    </a>
                  </div>
                ) : null}
              </div>
            ) : null}
          </div>

          {/* Cinematic Obsidian Cover / Video Showcase Stage */}
          <div className="wk-enter" style={{ "--wk-delay": "210ms" } as CSSProperties}>
            <CaseStudyMediaFrame
              title={project.title}
              cover={project.cover}
              video={project.video}
              phoneScreens={
                deviceFor(project) === "phone"
                  ? [project.cover, ...project.gallery.map((g) => g.media)].filter(
                      (m, i, all): m is NonNullable<typeof m> => !!m && all.findIndex((o) => o?.id === m.id) === i,
                    )
                  : undefined
              }
              chromeMeta={chromeMeta || undefined}
              categoryName={project.category?.name}
              playLabel={labels.playVideo}
              pauseLabel={labels.pauseVideo}
            />
          </div>
        </div>
      </section>

      <VolcanicWaveEdge position="bottom" emblem outerBg="#fbf9f7" innerBg="#100c11" />
    </div>
  );
}

import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { Project, ProjectDetail } from "@/server/queries";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
} from "../home/HomePrimitives";

export interface CaseStudyNavigationProps {
  locale: AppLocale;
  related: Project[];
  prev: ProjectDetail["prev"];
  next: ProjectDetail["next"];
  labels: {
    relatedEyebrow?: string;
    relatedTitle: string;
    previousLabel: string;
    nextLabel: string;
    openCaseStudy: string;
    sequenceNavAria?: string;
  };
}

export function CaseStudyNavigation({
  locale,
  related,
  prev,
  next,
  labels,
}: CaseStudyNavigationProps) {
  const isRtl = locale === "ar";
  const isSingleRelated = related.length === 1;
  const relatedColsClass = isSingleRelated
    ? "grid-cols-1"
    : related.length === 2
      ? "grid-cols-1 md:grid-cols-2"
      : "grid-cols-1 md:grid-cols-3";

  return (
    <div className="hs-band hs-band--pearl hs-band--seam-top space-y-14 sm:space-y-20">
      {related.length > 0 ? (
        <section
          id="related"
          aria-labelledby="case-related-title"
          className="scroll-mt-[calc(var(--header-h)+2.5rem)]"
        >
          <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
            <VolcanicHeading
              eyebrow={labels.relatedEyebrow || (isRtl ? "أعمال مشابهة" : "Continue exploring")}
              title={labels.relatedTitle}
              titleId="case-related-title"
            />

            <ul className={`grid gap-6 ${relatedColsClass}`}>
              {related.map((item, idx) => {
                const yearText = item.year
                  ? formatNumber(item.year, locale, { useGrouping: false })
                  : null;
                const cardNo = formatNumber(idx + 1, locale, {
                  minimumIntegerDigits: 2,
                  useGrouping: false,
                });

                return (
                  <li key={item.id} className="flex">
                    <Link
                      href={`/work/${item.slug}`}
                      data-cursor="view"
                      className={
                        isSingleRelated
                          ? "wk-card group !grid w-full grid-cols-1 items-center gap-6 p-3.5 sm:p-4 lg:grid-cols-12 lg:gap-8 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                          : "wk-card group w-full p-3 sm:p-3.5 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-focus"
                      }
                    >
                      <SilkContourArt className="opacity-85" />

                      <div
                        className={
                          isSingleRelated
                            ? "wk-card__media project-media-stage relative z-10 aspect-[16/10] w-full lg:col-span-6"
                            : "wk-card__media project-media-stage relative z-10 aspect-[16/10] w-full"
                        }
                      >
                        {item.cover ? (
                          <Image
                            src={item.cover.url}
                            alt={item.cover.alt || item.title}
                            width={item.cover.width ?? 1200}
                            height={item.cover.height ?? 750}
                            sizes={isSingleRelated ? "(max-width: 1024px) 100vw, 48vw" : "(max-width: 768px) 100vw, 33vw"}
                            placeholder={item.cover.blurDataUrl ? "blur" : "empty"}
                            blurDataURL={item.cover.blurDataUrl ?? undefined}
                            className="h-full w-full object-contain transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.045] motion-reduce:group-hover:scale-100"
                          />
                        ) : null}

                        <div
                          aria-hidden="true"
                          className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#100a0e]/45 via-transparent to-[#100a0e]/15"
                        />

                        {item.category ? (
                          <div className="pointer-events-none absolute start-3 top-3">
                            <CodeEmblemTag label={item.category.name} />
                          </div>
                        ) : null}
                      </div>

                      <div
                        className={
                          isSingleRelated
                            ? "relative z-10 flex h-full flex-col justify-between gap-4 px-2 py-2 sm:px-3 lg:col-span-6 lg:py-4"
                            : "relative z-10 flex flex-1 flex-col gap-3 px-2 pt-4 pb-1 sm:px-3"
                        }
                      >
                        <div className="space-y-3">
                          {yearText || item.industry ? (
                            <p className="flex flex-wrap items-center gap-2 text-xs font-medium text-[#6b7080]">
                              {item.industry ? <span>{item.industry}</span> : null}
                              {item.industry && yearText ? <span aria-hidden="true">·</span> : null}
                              {yearText ? <span className="tabular-nums">{yearText}</span> : null}
                            </p>
                          ) : null}

                          <h3
                            className={
                              isSingleRelated
                                ? "font-display text-2xl font-extrabold leading-snug text-[#151c2c] transition-colors group-hover:text-daylight-accent sm:text-3xl"
                                : "font-display text-lg font-bold leading-snug text-[#151c2c] transition-colors group-hover:text-daylight-accent sm:text-xl"
                            }
                          >
                            {item.title}
                          </h3>

                          {item.summary ? (
                            <p
                              className={
                                isSingleRelated
                                  ? "max-w-xl text-sm leading-relaxed text-[#4e5568] sm:text-base"
                                  : "line-clamp-2 text-sm leading-relaxed text-[#4e5568]"
                              }
                            >
                              {item.summary}
                            </p>
                          ) : null}

                          {isSingleRelated && item.highlightMetric ? (
                            <div className="inline-flex items-baseline gap-2.5 rounded-2xl border border-[#ff8a24]/25 bg-[#fff5ec] px-4 py-2">
                              <span dir="ltr" className="font-mono text-base font-extrabold text-[#e45500] tabular-nums">
                                {item.highlightMetric.value}
                              </span>
                              <span className="text-xs font-semibold text-[#5a504a]">
                                {item.highlightMetric.label}
                              </span>
                            </div>
                          ) : null}
                        </div>

                        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[rgba(21,28,44,0.08)] pt-4">
                          <span aria-hidden="true" className="hs-card-index-wrap">
                            <span dir="ltr" className="hs-card-index">
                              {cardNo}
                            </span>
                            <span className="hs-card-rule" />
                          </span>

                          <div className="inline-flex items-center gap-2">
                            <span className="text-xs font-semibold text-[#444b5d] transition-colors group-hover:text-daylight-accent">
                              {labels.openCaseStudy}
                            </span>
                            <span aria-hidden="true" className="hs-round-arrow">
                              <ArrowRightIcon
                                size={15}
                                strokeWidth={2}
                                className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                              />
                            </span>
                          </div>
                        </div>
                      </div>
                    </Link>
                  </li>
                );
              })}
            </ul>
          </div>
        </section>
      ) : null}

      {prev || next ? (
        <nav
          aria-label={
            labels.sequenceNavAria || (isRtl ? "التنقل بين المشاريع" : "Project sequence navigation")
          }
          className="relative z-10"
        >
          <div className="container-lava">
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {prev ? (
                <Link
                  href={`/work/${prev.slug}`}
                  data-cursor="pointer"
                  className={`wk-card group flex flex-col justify-between gap-6 p-6 sm:p-8 ${next ? "lg:col-span-5" : "lg:col-span-12"}`}
                >
                  <SilkContourArt className="opacity-85" />
                  <span className="relative z-10 flex items-center justify-between gap-3">
                    <span className="inline-flex items-center gap-2 text-xs font-bold tracking-[0.14em] text-[#6b7080] uppercase rtl:tracking-normal rtl:normal-case">
                      <ArrowLeft
                        aria-hidden="true"
                        className="rtl-flip size-4 text-[#e45500] transition-transform duration-300 group-hover:-translate-x-1 rtl:group-hover:translate-x-1"
                      />
                      <span>{labels.previousLabel}</span>
                    </span>
                    <span aria-hidden="true" className="hs-round-arrow">
                      <ArrowLeft className="rtl-flip size-4" />
                    </span>
                  </span>

                  <span className="relative z-10 font-display text-xl font-extrabold leading-snug text-[#151c2c] transition-colors group-hover:text-daylight-accent sm:text-2xl">
                    {prev.title}
                  </span>
                </Link>
              ) : null}

              {next ? (
                <Link
                  href={`/work/${next.slug}`}
                  data-cursor="view"
                  className={`wk-next-card group flex flex-col justify-between gap-7 p-6 sm:p-9 ${prev ? "lg:col-span-7" : "lg:col-span-12"}`}
                >
                  <VolcanicFissureArt className="opacity-85" />

                  <span className="relative z-10 flex items-center justify-between gap-4">
                    <span className="hs-eyebrow !mb-0">
                      <span aria-hidden="true" className="hs-eyebrow__rule" />
                      <span className="hs-eyebrow__text !text-[#241b18]">{labels.nextLabel}</span>
                    </span>

                    <span className="grid size-12 shrink-0 place-items-center rounded-full bg-[image:var(--gradient-cta-daylight)] text-white shadow-[0_0_20px_rgba(255,114,20,0.65)] transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-108">
                      <ArrowRightIcon
                        size={18}
                        strokeWidth={2.1}
                        className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                      />
                    </span>
                  </span>

                  <span className="relative z-10 font-display text-2xl font-extrabold leading-tight text-[#241b18] transition-colors duration-300 group-hover:text-[#ac4715] sm:text-3xl">
                    {next.title}
                  </span>
                </Link>
              ) : null}
            </div>
          </div>
        </nav>
      ) : null}
    </div>
  );
}

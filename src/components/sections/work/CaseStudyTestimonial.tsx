import Image from "next/image";
import { ArrowUpRight, Quote } from "lucide-react";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { VolcanicFissureArt, VolcanicHeading } from "../home/HomePrimitives";
import type { CaseStudyTestimonialData } from "./types";

export interface CaseStudyTestimonialProps {
  locale: AppLocale;
  testimonial: CaseStudyTestimonialData;
  headingTitle: string;
  eyebrowLabel?: string;
  sectionIndex?: string;
  openInNewTabLabel: string;
}

export function CaseStudyTestimonial({
  locale,
  testimonial,
  headingTitle,
  eyebrowLabel,
  openInNewTabLabel,
}: CaseStudyTestimonialProps) {
  if (!testimonial) return null;

  const isRtl = locale === "ar";
  const sourceLabels: Record<string, string> = isRtl
    ? {
        upwork: "Upwork",
        mostaql: "مستقل",
        khamsat: "خمسات",
        fiverr: "Fiverr",
        bahr: "بحر",
        freelancer: "Freelancer",
        clutch: "Clutch",
        direct: "عميل مباشر",
        other: "مصدر آخر",
      }
    : {
        upwork: "Upwork",
        mostaql: "Mostaql",
        khamsat: "Khamsat",
        fiverr: "Fiverr",
        bahr: "Bahr",
        freelancer: "Freelancer",
        clutch: "Clutch",
        direct: "Direct client",
        other: "Other source",
      };

  const sourceName = sourceLabels[testimonial.source] ?? testimonial.source;
  const ratingText =
    typeof testimonial.rating === "number"
      ? `${formatNumber(testimonial.rating, locale, { minimumFractionDigits: 1, maximumFractionDigits: 1 })} / ${formatNumber(5, locale)}`
      : null;

  return (
    <section
      id="testimonial"
      aria-labelledby="case-testimonial-title"
      className="hs-band hs-band--ivory scroll-mt-[calc(var(--header-h)+2.5rem)]"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        <VolcanicHeading
          eyebrow={eyebrowLabel || (isRtl ? "رأي العميل" : "Client voice")}
          title={headingTitle}
          titleId="case-testimonial-title"
        />

        <div className="hs-reviews-spotlight p-7 sm:p-10 lg:p-12">
          <VolcanicFissureArt className="opacity-75" />

          <div className="relative z-10 grid grid-cols-1 gap-8 lg:grid-cols-12 lg:items-center">
            <blockquote className="space-y-6 lg:col-span-8">
              <span
                aria-hidden="true"
                className="inline-grid size-12 place-items-center rounded-2xl border border-[#ff8a24]/40 bg-gradient-to-br from-[#fff1e6] to-[#ffe2cc] text-[#ac4715] shadow-[0_0_20px_-4px_rgba(255,118,22,0.55)]"
              >
                <Quote className="rtl-flip size-5" />
              </span>

              <p
                lang={testimonial.quoteLocale}
                dir="auto"
                className="font-display text-xl font-semibold leading-relaxed text-[#241b18] sm:text-2xl lg:text-[1.65rem] lg:leading-[1.5]"
              >
                {testimonial.quote}
              </p>
            </blockquote>

            <div className="flex flex-col justify-between gap-6 border-t border-[#ad7254]/12 pt-6 lg:col-span-4 lg:border-s lg:border-t-0 lg:ps-8 lg:pt-0">
              <div className="flex items-center gap-3.5">
                {testimonial.avatar ? (
                  <Image
                    src={testimonial.avatar.url}
                    alt={testimonial.authorName}
                    width={56}
                    height={56}
                    sizes="56px"
                    className="size-14 shrink-0 rounded-full border-2 border-[#ff8a24]/50 object-cover"
                  />
                ) : (
                  <div
                    aria-hidden="true"
                    className="grid size-14 shrink-0 place-items-center rounded-full border border-[#ff8a24]/45 bg-gradient-to-br from-[#fff1e6] to-[#ffe2cc] font-display text-lg font-bold text-[#ac4715]"
                  >
                    {testimonial.authorName.slice(0, 1).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 space-y-0.5">
                  <p className="truncate font-display text-base font-bold text-[#241b18]">
                    {testimonial.authorName}
                  </p>
                  {testimonial.authorRole ? (
                    <p className="text-xs font-medium text-[#6b5a52]">
                      {testimonial.authorRole}
                    </p>
                  ) : null}
                  {testimonial.company || testimonial.countryName ? (
                    <p className="text-xs text-[#6b5a52]">
                      {[testimonial.company, testimonial.countryName].filter(Boolean).join(" · ")}
                    </p>
                  ) : null}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                {ratingText ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/45 bg-[#fff1e6] px-3.5 py-1 text-xs font-bold text-[#ac4715]">
                    <span dir="ltr" className="tabular-nums">
                      ★ {ratingText}
                    </span>
                  </span>
                ) : null}

                {testimonial.sourceUrl ? (
                  <a
                    href={testimonial.sourceUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="pointer"
                    aria-label={`${sourceName} (${openInNewTabLabel})`}
                    className="group inline-flex items-center gap-1.5 rounded-full border border-[#ad7254]/16 bg-white/[0.06] px-3.5 py-1 text-xs font-semibold text-[#241b18] transition-colors hover:border-[#ff8a24]/60 hover:bg-[#ff8a24]/15 hover:text-[#241b18]"
                  >
                    <span>{sourceName}</span>
                    <ArrowUpRight
                      aria-hidden="true"
                      className="rtl-flip size-3.5 text-[#ac4715] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5"
                    />
                  </a>
                ) : null}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

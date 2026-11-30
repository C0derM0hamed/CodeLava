import { BracketOrnament } from "../blog/ArticleCover";
import { SilkContourArt, VolcanicPillCta } from "../home/HomePrimitives";
import type { AppLocale } from "@/i18n/routing";

export interface WorkEmptyStateProps {
  mode: "empty" | "filtered";
  locale: AppLocale;
  message: string;
  clearFiltersLabel: string;
  discussProjectLabel: string;
  contactLabel: string;
}

export function WorkEmptyState({
  mode,
  locale,
  message,
  clearFiltersLabel,
  discussProjectLabel,
  contactLabel,
}: WorkEmptyStateProps) {
  const isRtl = locale === "ar";
  const subCopy =
    mode === "filtered"
      ? isRtl
        ? "يمكنك العودة لعرض جميع المشاريع المنشورة أو مناقشة تحدٍّ مشابه مع فريقنا."
        : "Clear the active filter to browse all published projects, or tell us about yours."
      : isRtl
        ? "نُجهّز حاليًا نشر دراسات الحالة التفصيلية. إذا كان لديك مشروع قيد التخطيط، يسعدنا التحدّث معك مباشرة."
        : "We’re preparing our detailed case studies. Planning a build now? Let’s talk through your scope.";

  return (
    <div className="wk-card mx-auto flex max-w-2xl flex-col items-center gap-5 px-6 py-14 text-center sm:px-12 sm:py-20">
      <SilkContourArt />
      <span className="relative z-10 grid size-20 place-items-center rounded-2xl border border-[#ff8a24]/25 bg-gradient-to-br from-[#fff4eb] to-[#ffe6d4] shadow-xs">
        <BracketOrnament className="w-12" />
      </span>
      <h2 className="relative z-10 font-display text-2xl font-bold text-[#151c2c] sm:text-3xl">
        {message}
      </h2>
      <p className="relative z-10 max-w-[46ch] text-base leading-relaxed text-[#4e5568]">
        {subCopy}
      </p>
      <div className="relative z-10 mt-3 flex flex-wrap items-center justify-center gap-3.5">
        {mode === "filtered" ? (
          <>
            <VolcanicPillCta href="/work" label={clearFiltersLabel} variant="obsidian" />
            <VolcanicPillCta href="/quote" label={discussProjectLabel} variant="glass" />
          </>
        ) : (
          <>
            <VolcanicPillCta href="/quote" label={discussProjectLabel} variant="obsidian" />
            <VolcanicPillCta href="/contact" label={contactLabel} variant="glass" />
          </>
        )}
      </div>
    </div>
  );
}

import { X } from "lucide-react";
import { Link } from "@/i18n/navigation";
import { cn } from "@/components/ui/cn";
import type { AppLocale } from "@/i18n/routing";
import type { FilterPillOption } from "../process/kit";

export interface WorkFilterBarProps {
  locale: AppLocale;
  categoryOptions: FilterPillOption[];
  industryOptions?: FilterPillOption[];
  serviceOptions?: FilterPillOption[];
  activeCategory: string;
  activeIndustry?: string;
  activeService?: string;
  activeServiceTitle?: string;
  clearServiceHref?: string;
  showCategories: boolean;
  showIndustries?: boolean;
  showServices?: boolean;
  categoryLabel?: string;
  industryLabel?: string;
  serviceLabel?: string;
  categoryAriaLabel: string;
  industryAriaLabel?: string;
  serviceAriaLabel?: string;
  showingText: string;
  clearLabel: string;
  clearHref?: string;
}

export function WorkFilterBar({
  locale,
  categoryOptions,
  industryOptions = [],
  activeCategory,
  activeIndustry = "",
  activeService = "",
  activeServiceTitle,
  clearServiceHref,
  showCategories,
  showIndustries = false,
  categoryLabel,
  industryLabel,
  serviceLabel,
  categoryAriaLabel,
  industryAriaLabel,
  showingText,
  clearLabel,
  clearHref = "/work",
}: WorkFilterBarProps) {
  if (!showCategories && !showIndustries && !activeService) return null;

  const isRtl = locale === "ar";
  const hasFilter = Boolean(activeCategory || activeIndustry || activeService);

  return (
    <section className="relative z-10 bg-[#fbf9f7] pt-5 pb-4 sm:pt-7 sm:pb-6">
      <div className="container-lava">
        <div className="wk-filter-console p-4 sm:p-6">
          <div className="flex flex-col gap-4">
            {showCategories ? (
              <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-5">
                <span className="shrink-0 text-[11px] font-bold tracking-[0.16em] text-[#5c6273] uppercase rtl:tracking-normal rtl:normal-case lg:w-24">
                  {categoryLabel || (isRtl ? "الفئة" : "Category")}
                </span>
                <nav aria-label={categoryAriaLabel} className="min-w-0 flex-1">
                  <ul className="wk-filter-rail">
                    {categoryOptions.map((option) => {
                      const active = option.value === activeCategory;
                      return (
                        <li key={option.value || "all-cat"} className="shrink-0">
                          <Link
                            href={option.href}
                            aria-current={active ? "true" : undefined}
                            data-cursor="pointer"
                            className={cn(
                              "wk-filter-pill",
                              active && "wk-filter-pill--active-obsidian",
                            )}
                          >
                            <span>{option.label}</span>
                            {option.count !== undefined ? (
                              <span
                                dir="ltr"
                                className={cn(
                                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                                  active
                                    ? "bg-[#ff8a1f]/20 text-[#ffb56b]"
                                    : "bg-[#f3ece7] text-[#6b7080]",
                                )}
                              >
                                {option.count}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            ) : null}

            {showCategories && showIndustries ? (
              <div className="h-px w-full bg-[rgba(21,28,44,0.08)]" aria-hidden="true" />
            ) : null}

            {showIndustries ? (
              <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-5">
                <span className="shrink-0 text-[11px] font-bold tracking-[0.16em] text-[#5c6273] uppercase rtl:tracking-normal rtl:normal-case lg:w-24">
                  {industryLabel || (isRtl ? "القطاع" : "Industry")}
                </span>
                <nav aria-label={industryAriaLabel || (isRtl ? "التصفية حسب القطاع" : "Filter by industry")} className="min-w-0 flex-1">
                  <ul className="wk-filter-rail">
                    {industryOptions.map((option) => {
                      const active = option.value === activeIndustry;
                      return (
                        <li key={option.value || "all-ind"} className="shrink-0">
                          <Link
                            href={option.href}
                            aria-current={active ? "true" : undefined}
                            data-cursor="pointer"
                            className={cn(
                              "wk-filter-pill",
                              active && "wk-filter-pill--active-ember",
                            )}
                          >
                            <span>{option.label}</span>
                            {option.count !== undefined ? (
                              <span
                                dir="ltr"
                                className={cn(
                                  "rounded-full px-1.5 py-0.5 font-mono text-[10px] font-semibold tabular-nums",
                                  active
                                    ? "bg-[#f25c05]/14 text-[#c84600]"
                                    : "bg-[#f3ece7] text-[#6b7080]",
                                )}
                              >
                                {option.count}
                              </span>
                            ) : null}
                          </Link>
                        </li>
                      );
                    })}
                  </ul>
                </nav>
              </div>
            ) : null}

            <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[rgba(21,28,44,0.08)] pt-3.5">
              <div className="flex flex-wrap items-center gap-3">
                <p
                  role="status"
                  className="inline-flex items-center gap-2 text-xs font-semibold text-[#444b5d] tabular-nums sm:text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="size-2 rounded-full bg-[#ff7a18] shadow-[0_0_10px_rgba(255,122,24,0.8)]"
                  />
                  <span>{showingText}</span>
                </p>

                {activeService && activeServiceTitle && clearServiceHref ? (
                  <Link
                    href={clearServiceHref}
                    data-cursor="pointer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/40 bg-[#fff4eb] px-3 py-1 text-xs font-semibold text-[#c84600] transition-colors hover:bg-[#ffe9d6]"
                  >
                    <span className="text-[#8a5534]">
                      {serviceLabel || (isRtl ? "القسم" : "Service")}:
                    </span>
                    <span>{activeServiceTitle}</span>
                    <X aria-hidden="true" className="size-3.5" />
                  </Link>
                ) : null}
              </div>

              {hasFilter ? (
                <Link
                  href={clearHref}
                  data-cursor="pointer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/45 bg-[#19100d] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_8px_18px_-10px_rgba(242,92,5,0.5)] transition-[border-color,background-color,transform] active:scale-[0.98] motion-reduce:active:scale-100 hover:border-[#ff9c3c] hover:bg-[#24150f]"
                >
                  <X aria-hidden="true" className="size-3.5 text-[#ff9638]" />
                  <span>{clearLabel}</span>
                </Link>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

import { X } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { Link } from "@/i18n/navigation";

export interface BlogTopicOption {
  value: string;
  label: string;
  count?: string;
  href: string;
}

/**
 * Volcanic porcelain topic filter console:
 * Single smooth scrollable rail on narrow mobile (zero horizontal page overflow),
 * wrapping editorial pill bar on tablet/desktop, plus live result status & clear action.
 */
export function BlogTopicFilter({
  options,
  value,
  ariaLabel,
  topicLabel,
  showingText,
  clearLabel,
  className,
}: {
  options: BlogTopicOption[];
  value: string;
  ariaLabel: string;
  topicLabel?: string;
  showingText?: string;
  clearLabel?: string;
  className?: string;
}) {
  const hasFilter = Boolean(value);

  return (
    <div className={cn("blg-filter-console p-4 sm:p-6", className)}>
      <div className="flex flex-col gap-4">
        <div className="flex flex-col gap-2.5 lg:flex-row lg:items-center lg:gap-5">
          {topicLabel ? (
            <span className="shrink-0 text-[11px] font-bold tracking-[0.16em] text-[#5c6273] uppercase rtl:tracking-normal rtl:normal-case lg:w-24">
              {topicLabel}
            </span>
          ) : null}

          <nav aria-label={ariaLabel} className="min-w-0 flex-1">
            <ul className="blg-filter-rail">
              {options.map((option) => {
                const active = option.value === value;
                return (
                  <li key={option.value || "all"} className="shrink-0">
                    <Link
                      href={option.href}
                      aria-current={active ? "true" : undefined}
                      data-cursor="pointer"
                      className={cn(
                        "blg-filter-pill",
                        active && "blg-filter-pill--active",
                      )}
                    >
                      {active ? (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                        />
                      ) : null}
                      <span>{option.label}</span>
                      {option.count !== undefined ? (
                        <span
                          dir="ltr"
                          className={cn(
                            "rounded-full px-1.5 py-0.5 font-mono text-[10px] leading-none font-semibold tabular-nums",
                            active
                              ? "bg-[#ff8a1f]/20 text-[#ffba73]"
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

        {showingText || hasFilter ? (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#151c2c]/8 pt-3.5">
            {showingText ? (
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
            ) : (
              <span />
            )}

            {hasFilter && clearLabel ? (
              <Link
                href="/blog"
                data-cursor="pointer"
                className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/45 bg-[#19100d] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_8px_18px_-10px_rgba(242,92,5,0.5)] transition-[border-color,background-color,transform] active:scale-[0.98] motion-reduce:active:scale-100 hover:border-[#ff9c3c] hover:bg-[#24150f]"
              >
                <X aria-hidden="true" className="size-3.5 text-[#ff9638]" />
                <span>{clearLabel}</span>
              </Link>
            ) : null}
          </div>
        ) : null}
      </div>
    </div>
  );
}

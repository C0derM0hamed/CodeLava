import { Counter } from "@/experience/fx/Counter";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import { CodeEmblemTag, VolcanicFissureArt } from "../home/HomePrimitives";
import type { WorkMetricItem } from "./types";

export interface CaseStudyMetricsBandProps {
  locale: AppLocale;
  metrics: WorkMetricItem[];
  eyebrowLabel?: string;
}

type ParsedMetric =
  | { kind: "numeric"; prefix: string; value: number; decimals: number; suffix: string }
  | { kind: "static"; text: string };

function parseMetricValue(raw: string): ParsedMetric {
  const trimmed = raw.trim();
  const match = /^([^\d.-]*)(-?\d+(?:\.\d+)?)(.*)$/.exec(trimmed);
  if (!match) return { kind: "static", text: trimmed };

  const [, prefix, numStr, suffix] = match;
  if (/\d/.test(suffix)) {
    return { kind: "static", text: trimmed };
  }

  const value = Number(numStr);
  if (!Number.isFinite(value)) return { kind: "static", text: trimmed };

  const decimalPart = numStr.split(".")[1];
  const decimals = decimalPart ? decimalPart.length : 0;

  return { kind: "numeric", prefix, value, decimals, suffix };
}

export function CaseStudyMetricsBand({
  locale,
  metrics,
  eyebrowLabel,
}: CaseStudyMetricsBandProps) {
  if (metrics.length === 0) return null;

  const isRtl = locale === "ar";
  const label = eyebrowLabel || (isRtl ? "نتائج قابلة للقياس" : "Measured outcomes");

  const gridColsClass =
    metrics.length === 1
      ? "sm:grid-cols-1"
      : metrics.length === 2
        ? "sm:grid-cols-2"
        : metrics.length === 3
          ? "sm:grid-cols-3"
          : "sm:grid-cols-2 lg:grid-cols-4";

  return (
    <section aria-label={label} className="bg-[#fbf9f7] pt-4 pb-14 sm:pt-6 sm:pb-20">
      <div className="container-lava">
        <div className="wk-metrics-slab px-6 pt-6 pb-7 sm:px-10 sm:pt-8 sm:pb-10">
          <VolcanicFissureArt className="opacity-70" />

          <div className="relative z-10 mb-2 flex flex-wrap items-center justify-between gap-3 border-b border-[#ad7254]/10 pb-5">
            <p className="hs-eyebrow !mb-0">
              <span aria-hidden="true" className="hs-eyebrow__rule" />
              <span className="hs-eyebrow__text !text-[#241b18]">{label}</span>
            </p>
            <CodeEmblemTag label="KPI · IMPACT" className="hidden sm:inline-flex" />
          </div>

          <div
            className={`relative z-10 grid grid-cols-1 divide-y divide-[#ad7254]/10 sm:divide-x sm:divide-y-0 rtl:sm:divide-x-reverse ${gridColsClass}`}
          >
            {metrics.map((metric, idx) => {
              const parsed = parseMetricValue(metric.value);
              const idxLabel = formatNumber(idx + 1, locale, {
                minimumIntegerDigits: 2,
                useGrouping: false,
              });
              return (
                <div
                  key={`${metric.label}-${idx}`}
                  className="flex flex-col justify-between gap-3 py-6 sm:px-8 sm:py-8 sm:first:ps-0 sm:last:pe-0"
                >
                  <span
                    aria-hidden="true"
                    dir="ltr"
                    className="font-mono text-xs font-semibold text-[#ac4715] tabular-nums"
                  >
                    {idxLabel}
                  </span>

                  {/* Isolate LTR around mathematical signs/units (+31%, 2.4x, 0.7s) */}
                  <div className="wk-metric-num">
                    <span dir="ltr" className="inline-block tabular-nums">
                      {parsed.kind === "numeric" ? (
                        <Counter
                          value={parsed.value}
                          decimals={parsed.decimals}
                          prefix={parsed.prefix}
                          suffix={parsed.suffix}
                          locale={locale}
                          useLocaleDigits={false}
                        />
                      ) : (
                        parsed.text
                      )}
                    </span>
                  </div>

                  <p className="max-w-[26ch] text-sm font-medium leading-relaxed text-[#6b5a52]">
                    {metric.label}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

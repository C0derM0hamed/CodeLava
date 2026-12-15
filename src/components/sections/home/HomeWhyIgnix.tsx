import { Check, Minus, X } from "lucide-react";
import { Reveal } from "@/experience/fx/Reveal";
import { VolcanicHeading, VolcanicPillCta } from "./HomePrimitives";
import "./home-sections.css";

export interface WhyComparisonRow {
  key: string;
  label: string;
  freelancers: string;
  agencies: string;
  ignix: string;
}

export interface HomeWhyIgnixProps {
  eyebrow?: string;
  title: string;
  description?: string;
  ctaLabel: string;
  criterionHeading: string;
  columns: {
    freelancers: string;
    agencies: string;
    ignix: string;
  };
  recommendedBadge: string;
  rows: WhyComparisonRow[];
}

/**
 * Bilingual "Why Ignix" comparison matrix:
 * contrasts Disconnected Freelancers vs. Traditional Agencies vs. Ignix
 * across KPI alignment, delivery velocity, full-stack coverage, transparency, and 100% code ownership.
 */
export function HomeWhyIgnix({
  eyebrow,
  title,
  description,
  ctaLabel,
  criterionHeading,
  columns,
  recommendedBadge,
  rows,
}: HomeWhyIgnixProps) {
  if (rows.length === 0) return null;

  return (
    <section aria-labelledby="home-why-title" className="hs-band hs-band--ivory hs-band--seam-top">
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        {/* Top split header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="home-why-title"
            className="max-w-2xl"
          />
          <div className="shrink-0">
            <VolcanicPillCta href="/quote" label={ctaLabel} variant="obsidian" />
          </div>
        </div>

        {/* Desktop 4-column semantic comparison table */}
        <Reveal mode="block" className="hidden lg:block">
          <div className="hs-why-table-shell">
            <table className="w-full border-collapse text-start">
              <thead>
                <tr className="border-b border-[#151c2c]/10">
                  <th
                    scope="col"
                    className="w-[20%] px-6 py-5 text-start font-mono text-xs font-semibold uppercase tracking-[0.12em] text-[#5c6375] rtl:tracking-normal"
                  >
                    {criterionHeading}
                  </th>
                  <th
                    scope="col"
                    className="w-[25%] px-6 py-5 text-start font-display text-base font-semibold text-[#444b5d]"
                  >
                    {columns.freelancers}
                  </th>
                  <th
                    scope="col"
                    className="w-[25%] px-6 py-5 text-start font-display text-base font-semibold text-[#444b5d]"
                  >
                    {columns.agencies}
                  </th>
                  <th
                    scope="col"
                    className="hs-why-col-ignix hs-why-col-ignix--head w-[30%] px-6 py-5 text-start"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-display text-lg font-bold text-white">{columns.ignix}</span>
                      <span className="rounded-full border border-[#ff8a24]/45 bg-[#ff8a24]/15 px-2.5 py-0.5 text-[0.7rem] font-semibold text-[#ffb36b]">
                        {recommendedBadge}
                      </span>
                    </div>
                  </th>
                </tr>
              </thead>
              <tbody>
                {rows.map((row, index) => {
                  const isLast = index === rows.length - 1;
                  return (
                    <tr
                      key={row.key}
                      className={isLast ? undefined : "border-b border-[#151c2c]/8"}
                    >
                      <th
                        scope="row"
                        className="px-6 py-5 align-top text-start font-display text-[0.95rem] font-bold text-[#151c2c]"
                      >
                        {row.label}
                      </th>
                      <td className="px-6 py-5 align-top text-sm leading-relaxed text-[#5c6375]">
                        <div className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#151c2c]/6 text-[#747a89]"
                          >
                            <X size={12} strokeWidth={2.4} />
                          </span>
                          <span>{row.freelancers}</span>
                        </div>
                      </td>
                      <td className="px-6 py-5 align-top text-sm leading-relaxed text-[#5c6375]">
                        <div className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#151c2c]/6 text-[#747a89]"
                          >
                            <Minus size={12} strokeWidth={2.4} />
                          </span>
                          <span>{row.agencies}</span>
                        </div>
                      </td>
                      <td
                        className={
                          isLast
                            ? "hs-why-col-ignix hs-why-col-ignix--tail px-6 py-5 align-top text-sm font-medium leading-relaxed text-[#fbf7f2]"
                            : "hs-why-col-ignix px-6 py-5 align-top text-sm font-medium leading-relaxed text-[#fbf7f2]"
                        }
                      >
                        <div className="flex items-start gap-2.5">
                          <span
                            aria-hidden="true"
                            className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#ff7a18] text-white shadow-[0_0_10px_rgba(255,122,24,0.55)]"
                          >
                            <Check size={12} strokeWidth={2.8} />
                          </span>
                          <span>{row.ignix}</span>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </Reveal>

        {/* Mobile & Tablet stacked comparison cards (zero horizontal scroll) */}
        <ul className="grid gap-4 lg:hidden">
          {rows.map((row, index) => (
            <Reveal as="li" mode="block" delay={index * 55} key={row.key} className="hs-why-mobile-card">
              <h3 className="font-display text-base font-bold text-[#151c2c]">{row.label}</h3>

              <div className="mt-3 space-y-2.5">
                <div className="flex items-start gap-2.5 rounded-xl bg-[#f7f2ee]/75 px-3.5 py-2.5 text-sm text-[#5c6375]">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#151c2c]/8 text-[#747a89]"
                  >
                    <X size={12} strokeWidth={2.4} />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-[#747a89] rtl:tracking-normal">
                      {columns.freelancers}
                    </span>
                    <span className="mt-0.5 block leading-snug">{row.freelancers}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl bg-[#f7f2ee]/75 px-3.5 py-2.5 text-sm text-[#5c6375]">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#151c2c]/8 text-[#747a89]"
                  >
                    <Minus size={12} strokeWidth={2.4} />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-[#747a89] rtl:tracking-normal">
                      {columns.agencies}
                    </span>
                    <span className="mt-0.5 block leading-snug">{row.agencies}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5 rounded-xl border border-[#ff8a24]/35 bg-[#140e12] px-3.5 py-3 text-sm text-[#fbf7f2]">
                  <span
                    aria-hidden="true"
                    className="mt-0.5 inline-grid size-5 shrink-0 place-items-center rounded-full bg-[#ff7a18] text-white shadow-[0_0_10px_rgba(255,122,24,0.55)]"
                  >
                    <Check size={12} strokeWidth={2.8} />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[0.7rem] font-semibold uppercase tracking-wider text-[#ffb36b] rtl:tracking-normal">
                      {columns.ignix}
                    </span>
                    <span className="mt-0.5 block font-medium leading-snug">{row.ignix}</span>
                  </div>
                </div>
              </div>
            </Reveal>
          ))}
        </ul>
      </div>
    </section>
  );
}

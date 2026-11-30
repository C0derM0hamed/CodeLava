"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Check, Clock, Flag, Users } from "lucide-react";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { cn } from "@/components/ui/cn";
import "@/components/sections/home/home-sections.css";
import "./process.css";

export interface ProcessPhase {
  key: string;
  /** Localized ordinal, e.g. "01" / "٠١". */
  number: string;
  stepLabel: string;
  title: string;
  duration: string;
  owner: string;
  summary: string;
  activities: string[];
  deliverables: string[];
  exitGate: string;
  /** Server-rendered icon element. */
  icon: ReactNode;
}

export interface ProcessTimelineProps {
  eyebrow: string;
  title: string;
  description: string;
  phasesCountLabel: string;
  typicalTimelineLabel: string;
  navigatorTitle: string;
  navigatorLead: string;
  startPhaseCta: string;
  activitiesLabel: string;
  deliverablesLabel: string;
  exitGateLabel: string;
  durationLabel: string;
  phases: ProcessPhase[];
}

/**
 * Rich 6-phase delivery timeline on Warm Pearl (#f7f3f1):
 * - Scroll-lit vertical molten conduit driven by CSS variables (zero scroll re-renders)
 * - Sticky desktop obsidian progress navigator + horizontal mobile quick-jump pills
 * - Detailed porcelain phase dossier cards with activities, deliverables & exit sign-off gates
 */
export function ProcessTimeline({
  eyebrow,
  title,
  description,
  phasesCountLabel,
  typicalTimelineLabel,
  navigatorTitle,
  navigatorLead,
  startPhaseCta,
  activitiesLabel,
  deliverablesLabel,
  exitGateLabel,
  durationLabel,
  phases,
}: ProcessTimelineProps) {
  const listRef = useRef<HTMLOListElement | null>(null);
  const [activeKey, setActiveKey] = useState<string>(phases[0]?.key ?? "");

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;
    const items = Array.from(list.querySelectorAll<HTMLElement>("[data-phase]"));
    if (items.length === 0) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const lightAll = () => {
      for (const item of items) {
        item.style.setProperty("--seg", "1");
        item.dataset.active = "true";
      }
    };

    let frame = 0;
    const update = () => {
      frame = 0;
      const focusLine = window.innerHeight * 0.42;
      const conduitLine = window.innerHeight * 0.72;
      let currentKey = items[0]?.dataset.phase ?? "";

      items.forEach((item, idx) => {
        const rect = item.getBoundingClientRect();
        const rawProgress = Math.min(
          1,
          Math.max(0, (conduitLine - rect.top - 28) / Math.max(1, rect.height - 28)),
        );
        const progress = idx === 0 ? Math.max(0.32, rawProgress) : rawProgress;
        item.style.setProperty("--seg", progress.toFixed(3));
        item.dataset.active = idx === 0 || conduitLine >= rect.top + 28 ? "true" : "false";

        if (rect.top <= focusLine) {
          currentKey = item.dataset.phase ?? currentKey;
        }
      });

      setActiveKey((prev) => (prev === currentKey ? prev : currentKey));
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    if (reduced.matches) {
      lightAll();
      return;
    }

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      if (frame) cancelAnimationFrame(frame);
    };
  }, [phases.length]);

  const activeIndex = Math.max(
    0,
    phases.findIndex((p) => p.key === activeKey),
  );
  const progressPct = phases.length > 0 ? Math.round(((activeIndex + 1) / phases.length) * 100) : 0;

  return (
    <section
      id="phases"
      aria-labelledby="process-timeline-title"
      className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava space-y-[var(--space-heading)]">
        {/* Split Header */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="process-timeline-title"
            size="lg"
          />

          <div className="inline-flex w-fit flex-wrap items-center gap-3 rounded-full border border-[#151c2c]/10 bg-white/90 px-5 py-2.5 shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)]">
            <span aria-hidden="true" className="font-mono text-xs font-bold text-[#c2470a]">
              &lt;/&gt;
            </span>
            <span className="text-sm font-semibold text-[#151c2c] tabular-nums">
              {phasesCountLabel}
            </span>
            <span aria-hidden="true" className="h-4 w-px bg-[#151c2c]/14" />
            <span className="text-sm font-semibold text-[#c2470a] tabular-nums">
              {typicalTimelineLabel}
            </span>
          </div>
        </div>

        {/* Mobile Quick-Jump Strip */}
        <nav aria-label={navigatorTitle} className="proc-jump-bar lg:hidden">
          {phases.map((phase) => {
            const isActive = phase.key === activeKey;
            return (
              <a
                key={phase.key}
                href={`#phase-${phase.key}`}
                data-cursor="pointer"
                onClick={() => setActiveKey(phase.key)}
                className={cn("proc-jump-pill", isActive && "proc-jump-pill--active")}
              >
                <span dir="ltr" className="proc-jump-pill__num tabular-nums">
                  {phase.number}
                </span>
                <span>{phase.title}</span>
              </a>
            );
          })}
        </nav>

        {/* Two-Column Timeline Body */}
        <div className="proc-timeline-layout">
          {/* Desktop Sticky Obsidian Progress Navigator */}
          <aside
            aria-label={navigatorTitle}
            className="hidden lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block lg:self-start"
          >
            <div className="proc-nav-card">
              <VolcanicFissureArt className="opacity-45" />

              <div className="relative z-10 flex items-center justify-between gap-3">
                <CodeEmblemTag label={navigatorTitle} />
                <span
                  dir="ltr"
                  className="font-mono text-xs font-bold text-[#ffb066] tabular-nums"
                >
                  {progressPct}%
                </span>
              </div>

              <p className="relative z-10 mt-3 text-xs leading-relaxed text-[#dfd5ce]/78">
                {navigatorLead}
              </p>

              {/* Molten Progress Bar */}
              <div
                aria-hidden="true"
                className="relative z-10 mt-3.5 h-1.5 overflow-hidden rounded-full bg-white/10"
              >
                <div
                  className="h-full rounded-full bg-[linear-gradient(90deg,#ffb347_0%,#ff8a1f_55%,#f25500_100%)] transition-[width] duration-500 ease-[var(--ease-out-expo)]"
                  style={{ width: `${progressPct}%` }}
                />
              </div>

              <ol className="relative z-10 mt-4 space-y-1">
                {phases.map((phase) => {
                  const isActive = phase.key === activeKey;
                  return (
                    <li key={phase.key}>
                      <a
                        href={`#phase-${phase.key}`}
                        data-cursor="pointer"
                        onClick={() => setActiveKey(phase.key)}
                        aria-current={isActive ? "step" : undefined}
                        className={cn("proc-nav-item", isActive && "proc-nav-item--active")}
                      >
                        <span dir="ltr" className="proc-nav-item__num">
                          {phase.number}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate font-display text-sm font-semibold">
                            {phase.title}
                          </span>
                          <span className="block truncate text-[0.72rem] text-[#d6c9bf]/70">
                            {phase.duration}
                          </span>
                        </span>
                      </a>
                    </li>
                  );
                })}
              </ol>

              <div className="relative z-10 mt-5 border-t border-white/10 pt-4">
                <VolcanicPillCta
                  href="/quote"
                  label={startPhaseCta}
                  variant="lava"
                  className="w-full [&>.hs-pill-cta]:w-full"
                />
              </div>
            </div>
          </aside>

          {/* Right Column: 6 Scroll-Lit Phase Dossier Cards */}
          <ol ref={listRef} className="relative m-0 list-none p-0">
            {phases.map((phase, index) => {
              const isLast = index === phases.length - 1;
              return (
                <li
                  key={phase.key}
                  id={`phase-${phase.key}`}
                  data-phase={phase.key}
                  data-active={index === 0 ? "true" : "false"}
                  className="proc-step-item"
                >
                  {/* Desktop Node Icon */}
                  <span aria-hidden="true" className="proc-step-node">
                    {phase.icon}
                  </span>

                  {/* Desktop Scroll-Lit Molten Conduit */}
                  {!isLast ? (
                    <span aria-hidden="true" className="proc-step-conduit">
                      <span className="proc-step-conduit__track" />
                      <span className="proc-step-conduit__fill" />
                      <span className="proc-step-conduit__glow" />
                    </span>
                  ) : null}

                  {/* Phase Dossier Card */}
                  <article className="proc-phase-card">
                    <SilkContourArt />
                    <span aria-hidden="true" dir="ltr" className="proc-phase-watermark hidden sm:block">
                      {phase.number}
                    </span>

                    {/* Card Top Meta Row */}
                    <div className="relative z-10 flex flex-wrap items-center gap-2 sm:pe-20">
                      <span className="proc-phase-badge">
                        <span aria-hidden="true" className="size-1.5 rounded-full bg-[#f25c05]" />
                        <span>{phase.stepLabel}</span>
                      </span>

                      <span className="proc-phase-meta-pill">
                        <Clock aria-hidden="true" className="size-3.5 text-[#e45500]" />
                        <span className="sr-only">{durationLabel}: </span>
                        <span>{phase.duration}</span>
                      </span>

                      <span className="proc-phase-meta-pill">
                        <Users aria-hidden="true" className="size-3.5 text-[#6b7282]" />
                        <span>{phase.owner}</span>
                      </span>
                    </div>

                    {/* Title + Mobile Icon + Summary */}
                    <div className="relative z-10 mt-4 flex items-start gap-3 sm:pe-20">
                      <span
                        aria-hidden="true"
                        className="inline-grid size-10 shrink-0 place-items-center rounded-xl border border-[#ff8a1f]/25 bg-[#fff3ea] text-[#e45500] sm:hidden"
                      >
                        {phase.icon}
                      </span>
                      <div className="min-w-0">
                        <h3 className="font-display text-xl font-extrabold leading-snug text-[#151c2c] sm:text-[1.45rem]">
                          {phase.title}
                        </h3>
                        <p className="mt-2 max-w-[60ch] text-[0.94rem] leading-relaxed text-[#474e61]">
                          {phase.summary}
                        </p>
                      </div>
                    </div>

                    {/* Two-Column Activities & Deliverables Grid */}
                    <div className="relative z-10 mt-5 grid gap-4 md:grid-cols-2">
                      {/* Activities */}
                      <div className="flex flex-col gap-2.5 rounded-[18px] border border-[#151c2c]/[0.07] bg-white/80 p-4">
                        <h4 className="font-mono text-[0.72rem] font-bold tracking-[0.14em] text-[#6b7282] uppercase rtl:font-sans rtl:tracking-normal rtl:normal-case">
                          {activitiesLabel}
                        </h4>
                        <ul className="space-y-2.5">
                          {phase.activities.map((activity, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-[0.875rem] leading-relaxed text-[#2b3244]"
                            >
                              <span
                                aria-hidden="true"
                                className="mt-2 size-1.5 shrink-0 rounded-full bg-[#ff8a1f]"
                              />
                              <span>{activity}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      {/* Deliverables */}
                      <div className="proc-phase-deliverables flex flex-col gap-2.5">
                        <h4 className="font-mono text-[0.72rem] font-bold tracking-[0.14em] text-[#c2470a] uppercase rtl:font-sans rtl:tracking-normal rtl:normal-case">
                          {deliverablesLabel}
                        </h4>
                        <ul className="space-y-2.5">
                          {phase.deliverables.map((item, idx) => (
                            <li
                              key={idx}
                              className="flex items-start gap-2.5 text-[0.875rem] font-medium leading-relaxed text-[#151c2c]"
                            >
                              <span aria-hidden="true" className="proc-phase-check">
                                <Check size={12} strokeWidth={2.5} />
                              </span>
                              <span>{item}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>

                    {/* Sign-Off Gate Footer */}
                    <div className="proc-phase-gate relative z-10">
                      <span className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide text-[#c2470a] uppercase rtl:tracking-normal rtl:normal-case">
                        <Flag aria-hidden="true" className="size-3.5" />
                        <span>{exitGateLabel}:</span>
                      </span>
                      <span className="text-[0.84rem] font-medium text-[#2c3345]">
                        {phase.exitGate}
                      </span>
                    </div>
                  </article>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </section>
  );
}

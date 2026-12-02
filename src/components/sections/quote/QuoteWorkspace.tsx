import type { ReactNode } from "react";
import {
  ArrowUpRight,
  CalendarClock,
  CheckCircle2,
  Clock,
  Coins,
  Layers,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export interface QuoteDeliverableItem {
  key: "scope" | "timeline" | "budget";
  title: string;
  body: string;
}

export interface QuoteQuickChannel {
  key: "email" | "whatsapp";
  label: string;
  value: string;
  href: string;
  ltr?: boolean;
}

export interface QuoteWorkspaceProps {
  eyebrow: string;
  title: string;
  description?: string;
  autosaveBadge: string;
  formTag: string;
  formTitle: string;
  formDescription?: string;
  formSla: string;
  wizardSlot: ReactNode;
  trust: {
    badge: string;
    title: string;
    deliverables: QuoteDeliverableItem[];
    responseLabel: string;
    responseTitle: string;
    responseBody: string;
    ndaLabel: string;
    ndaTitle: string;
    ndaBody: string;
    extraPillars: string[];
  };
  quickHelp: {
    title: string;
    body: string;
    ctaLabel: string;
    channels: QuoteQuickChannel[];
  };
}

const DELIVERABLE_ICONS = {
  scope: Layers,
  timeline: CalendarClock,
  budget: Coins,
} as const;

const QUICK_CHANNEL_ICONS = {
  email: Mail,
  whatsapp: MessageCircle,
} as const;

/**
 * Warm Pearl Quote Workspace Band:
 * Editorial VolcanicHeading + 12-column asymmetric split:
 * - Start (8 cols): Sculpted porcelain Quote Wizard card preserving 100% of QuoteForm logic
 * - End (4 cols, sticky on desktop): Obsidian "What You Get / Response Time / NDA" trust panel
 *   plus a warm porcelain quick-question card with direct contact links.
 */
export function QuoteWorkspace({
  eyebrow,
  title,
  description,
  autosaveBadge,
  formTag,
  formTitle,
  formDescription,
  formSla,
  wizardSlot,
  trust,
  quickHelp,
}: QuoteWorkspaceProps) {
  return (
    <section
      id="quote-wizard"
      aria-labelledby="quote-workspace-title"
      className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        {/* Top Editorial Header + Auto-save Status Pill */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="quote-workspace-title"
            size="lg"
            className="max-w-2xl"
          />

          <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#151c2c]/10 bg-white/90 px-4 py-2.5 shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)]">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-[#ff7a18] shadow-[0_0_8px_#ff7a18]"
            />
            <span className="text-sm font-semibold text-[#151c2c]">{autosaveBadge}</span>
          </div>
        </div>

        {/* 12-Col Asymmetric Split: Wizard (8) + Sticky Trust & Quick Contact Panel (4) */}
        <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
          {/* Primary Column: Sculpted Porcelain Quote Wizard */}
          <div className="min-w-0 lg:col-span-8">
            <section aria-labelledby="quote-wizard-card-title" className="qt-wizard-card">
              <SilkContourArt className="opacity-65" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#151c2c]/10 pb-6">
                  <div className="min-w-0 space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#ff8a1f]/28 bg-[#fff5ed] px-3 py-1 text-xs font-bold text-[#c2470a]">
                      <span aria-hidden="true" className="font-mono text-[0.72rem]">
                        &lt;/&gt;
                      </span>
                      <span>{formTag}</span>
                    </div>
                    <h2
                      id="quote-wizard-card-title"
                      className="font-display text-2xl font-extrabold tracking-tight text-[#151c2c] sm:text-[1.75rem]"
                    >
                      {formTitle}
                    </h2>
                    {formDescription ? (
                      <p className="max-w-[58ch] text-sm leading-relaxed text-[#4f5669] sm:text-[0.95rem]">
                        {formDescription}
                      </p>
                    ) : null}
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#151c2c]/10 bg-[#f7f3f1] px-3 py-1.5 text-xs font-semibold text-[#31384a] tabular-nums">
                    <Clock aria-hidden="true" className="size-3.5 text-[#e45500]" />
                    <span>{formSla}</span>
                  </span>
                </div>

                {/* Preserved Multi-Step QuoteForm with all validation, draft persistence & server actions */}
                <div className="mt-7">{wizardSlot}</div>
              </div>
            </section>
          </div>

          {/* Sticky End Column: Trust Panel (What You Get, Response Time, NDA) + Quick Contact */}
          <aside
            aria-labelledby="quote-trust-title"
            className="flex min-w-0 flex-col gap-6 lg:sticky lg:top-[calc(var(--header-h)+1.75rem)] lg:col-span-4"
          >
            {/* Dark Obsidian Trust & Proposal Dossier */}
            <Reveal mode="block" className="min-w-0">
              <div className="qt-trust-card">
                <VolcanicFissureArt className="opacity-65" />

                <div className="relative z-10 space-y-5">
                  <div className="space-y-2.5">
                    <CodeEmblemTag label={trust.badge} />
                    <h2
                      id="quote-trust-title"
                      className="font-display text-xl font-extrabold leading-snug text-[#241b18]"
                    >
                      {trust.title}
                    </h2>
                  </div>

                  {/* What You Get Deliverables */}
                  <ul className="space-y-2.5">
                    {trust.deliverables.map((item) => {
                      const Icon = DELIVERABLE_ICONS[item.key];
                      return (
                        <li key={item.key} className="qt-trust-deliverable">
                          <span aria-hidden="true" className="qt-trust-deliverable__icon">
                            <Icon size={17} strokeWidth={2} />
                          </span>
                          <div className="min-w-0 space-y-0.5">
                            <p className="font-display text-sm font-bold text-[#241b18]">
                              {item.title}
                            </p>
                            <p className="text-xs leading-relaxed text-[#6b5a52]">
                              {item.body}
                            </p>
                          </div>
                        </li>
                      );
                    })}
                  </ul>

                  {/* Response Time & NDA Pillars */}
                  <div className="space-y-2.5 border-t border-[#ad7254]/12 pt-4">
                    <div className="qt-trust-pillar">
                      <span aria-hidden="true" className="qt-trust-deliverable__icon">
                        <Clock size={17} strokeWidth={2} />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-[11px] font-bold tracking-[0.14em] text-[#ac4715] uppercase rtl:tracking-normal rtl:normal-case">
                          {trust.responseLabel}
                        </p>
                        <p className="font-display text-sm font-bold text-[#241b18]">
                          {trust.responseTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-[#6b5a52]">
                          {trust.responseBody}
                        </p>
                      </div>
                    </div>

                    <div className="qt-trust-pillar">
                      <span aria-hidden="true" className="qt-trust-deliverable__icon">
                        <ShieldCheck size={17} strokeWidth={2} />
                      </span>
                      <div className="min-w-0 space-y-0.5">
                        <p className="text-[11px] font-bold tracking-[0.14em] text-[#ac4715] uppercase rtl:tracking-normal rtl:normal-case">
                          {trust.ndaLabel}
                        </p>
                        <p className="font-display text-sm font-bold text-[#241b18]">
                          {trust.ndaTitle}
                        </p>
                        <p className="text-xs leading-relaxed text-[#6b5a52]">
                          {trust.ndaBody}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* Compact Reassurance Footnote */}
                  {trust.extraPillars.length > 0 ? (
                    <ul className="flex flex-wrap gap-x-4 gap-y-2 border-t border-daylight-line pt-3.5 text-xs font-medium text-daylight-body">
                      {trust.extraPillars.map((label, idx) => (
                        <li key={idx} className="inline-flex items-center gap-1.5">
                          <CheckCircle2
                            size={13}
                            strokeWidth={2.2}
                            aria-hidden="true"
                            className="shrink-0 text-[#ac4715]"
                          />
                          <span>{label}</span>
                        </li>
                      ))}
                    </ul>
                  ) : null}
                </div>
              </div>
            </Reveal>

            {/* Light Porcelain Quick-Question / Contact Switcher Card */}
            <Reveal mode="block" delay={80} className="min-w-0">
              <div className="qt-contact-card space-y-4">
                <div className="space-y-1.5">
                  <h3 className="font-display text-lg font-extrabold leading-snug text-[#151c2c]">
                    {quickHelp.title}
                  </h3>
                  <p className="text-sm leading-relaxed text-[#52596b]">{quickHelp.body}</p>
                </div>

                {quickHelp.channels.length > 0 ? (
                  <ul className="grid gap-2.5">
                    {quickHelp.channels.map((channel) => {
                      const Icon = QUICK_CHANNEL_ICONS[channel.key];
                      const isHttp = channel.href.startsWith("http");
                      return (
                        <li key={channel.key} className="min-w-0">
                          <a
                            href={channel.href}
                            data-cursor="pointer"
                            {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                            className="qt-quick-link group"
                          >
                            <span aria-hidden="true" className="qt-quick-link__icon">
                              <Icon size={16} strokeWidth={1.95} />
                            </span>
                            <span className="min-w-0 flex-1 text-start">
                              <span className="block text-[11px] font-semibold text-[#646b7d]">
                                {channel.label}
                              </span>
                              <span className="block truncate font-display text-sm font-bold text-[#151c2c] transition-colors group-hover:text-[#c2470a]">
                                {channel.ltr ? (
                                  <bdi dir="ltr" className="inline-block tabular-nums">
                                    {channel.value}
                                  </bdi>
                                ) : (
                                  channel.value
                                )}
                              </span>
                            </span>
                            <ArrowUpRight
                              aria-hidden="true"
                              className="rtl-flip size-4 shrink-0 text-[#72798c] transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-[#c2470a] rtl:group-hover:-translate-x-0.5"
                            />
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}

                <div className="pt-1">
                  <VolcanicPillCta
                    href="/contact"
                    label={quickHelp.ctaLabel}
                    variant="glass"
                  />
                </div>
              </div>
            </Reveal>
          </aside>
        </div>
      </div>
    </section>
  );
}

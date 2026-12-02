import type { ReactNode } from "react";
import {
  ArrowUpRight,
  Building2,
  CheckCircle2,
  Clock,
  Globe,
  Landmark,
  Mail,
  MapPin,
  MessageCircle,
  Phone,
  Zap,
} from "lucide-react";
import {
  CodeEmblemTag,
  SilkContourArt,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { SocialIcon, type SocialNetwork } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";

export type ContactChannelKind = "email" | "phone" | "whatsapp" | "hours" | "response" | "map";

export interface ContactChannelItem {
  key: string;
  kind: ContactChannelKind;
  label: string;
  value: string;
  hint?: string;
  href?: string;
  ltr?: boolean;
  badge?: string;
}

export interface ContactOfficeItem {
  key: "riyadh" | "cairo" | "global";
  city: string;
  region: string;
  detail: string;
  mapHref?: string;
  mapLabel?: string;
}

export interface ContactSocialItem {
  key: string;
  label: string;
  href: string;
  network?: SocialNetwork;
}

export interface ContactWorkspaceProps {
  eyebrow: string;
  title: string;
  description?: string;
  slaBadge: string;
  formTag: string;
  formTitle: string;
  formDescription?: string;
  formSlaValue: string;
  formTrust: string[];
  formSlot: ReactNode;
  channelsEyebrow: string;
  channelsTitle: string;
  channelsAriaLabel: string;
  channels: ContactChannelItem[];
  officesEyebrow: string;
  officesTitle: string;
  addressSummary?: string;
  offices: ContactOfficeItem[];
  socialsLabel: string;
  socialsAriaLabel: string;
  socials: ContactSocialItem[];
  quoteCard: {
    tag: string;
    title: string;
    body: string;
    ctaLabel: string;
  };
}

const CHANNEL_ICONS = {
  email: Mail,
  phone: Phone,
  whatsapp: MessageCircle,
  hours: Clock,
  response: Zap,
  map: MapPin,
} as const;

const OFFICE_ICONS = {
  riyadh: Landmark,
  cairo: Building2,
  global: Globe,
} as const;

/**
 * Warm Pearl Contact Workspace Band:
 * Editorial VolcanicHeading + 12-column split:
 * - Start (7 cols): Sculpted porcelain Contact Form card preserving 100% of ContactForm logic
 * - End (5 cols): Direct channels stack, Offices & regions presence, Social pills,
 *   and a Dark Obsidian Magma switcher card leading to the guided Quote Wizard.
 */
export function ContactWorkspace({
  eyebrow,
  title,
  description,
  slaBadge,
  formTag,
  formTitle,
  formDescription,
  formSlaValue,
  formTrust,
  formSlot,
  channelsEyebrow,
  channelsTitle,
  channelsAriaLabel,
  channels,
  officesEyebrow,
  officesTitle,
  addressSummary,
  offices,
  socialsLabel,
  socialsAriaLabel,
  socials,
  quoteCard,
}: ContactWorkspaceProps) {
  return (
    <section
      id="contact-form"
      aria-labelledby="contact-workspace-title"
      className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        {/* Top Editorial Header + Response SLA Pill */}
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={description}
            titleId="contact-workspace-title"
            size="lg"
            className="max-w-2xl"
          />

          <div className="inline-flex w-fit items-center gap-2.5 rounded-full border border-[#151c2c]/10 bg-white/90 px-4 py-2.5 shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)]">
            <span
              aria-hidden="true"
              className="size-2 shrink-0 rounded-full bg-[#ff7a18] shadow-[0_0_8px_#ff7a18]"
            />
            <span className="text-sm font-semibold text-[#151c2c]">{slaBadge}</span>
          </div>
        </div>

        {/* 12-Col Asymmetric Split: Form (7) + Channels / Offices / Quote Card (5) */}
        <div className="grid items-start gap-[var(--space-split)] lg:grid-cols-12">
          {/* Primary Column: Sculpted Porcelain Contact Form */}
          <div className="min-w-0 lg:col-span-7">
            <section aria-labelledby="contact-form-title" className="cnt-form-card">
              <SilkContourArt className="opacity-65" />

              <div className="relative z-10">
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-[#151c2c]/10 pb-6">
                  <div className="min-w-0 space-y-2">
                    <div className="inline-flex items-center gap-2 rounded-full border border-[#ff8a1f]/25 bg-[#fff5ed] px-3 py-1 text-xs font-bold text-[#c2470a]">
                      <span aria-hidden="true" className="font-mono text-[0.72rem]">
                        &lt;/&gt;
                      </span>
                      <span>{formTag}</span>
                    </div>
                    <h2
                      id="contact-form-title"
                      className="font-display text-2xl font-extrabold tracking-tight text-[#151c2c] sm:text-[1.75rem]"
                    >
                      {formTitle}
                    </h2>
                    {formDescription ? (
                      <p className="max-w-[56ch] text-sm leading-relaxed text-[#4f5669] sm:text-[0.95rem]">
                        {formDescription}
                      </p>
                    ) : null}
                  </div>

                  <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-[#151c2c]/10 bg-[#f7f3f1] px-3 py-1.5 text-xs font-semibold text-[#31384a] tabular-nums">
                    <Clock aria-hidden="true" className="size-3.5 text-[#e45500]" />
                    <span>{formSlaValue}</span>
                  </span>
                </div>

                {/* Preserved ContactForm with all validation & server actions intact */}
                <div className="mt-7">{formSlot}</div>

                {/* Compact Trust Footer inside the form card */}
                {formTrust.length > 0 ? (
                  <ul className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2.5 border-t border-[#151c2c]/8 pt-5 text-xs font-medium text-[#545b6e] sm:text-[0.8125rem]">
                    {formTrust.map((item, idx) => (
                      <li key={idx} className="inline-flex items-center gap-1.5">
                        <CheckCircle2
                          aria-hidden="true"
                          size={14}
                          strokeWidth={2.2}
                          className="shrink-0 text-[#e45500]"
                        />
                        <span>{item}</span>
                      </li>
                    ))}
                  </ul>
                ) : null}
              </div>
            </section>
          </div>

          {/* Secondary Column: Direct Channels + Dark Obsidian Quote Switcher */}
          <div className="flex min-w-0 flex-col gap-6 lg:col-span-5">
            {/* Direct Contact Channels Card */}
            {channels.length > 0 ? (
              <Reveal mode="block" className="min-w-0">
                <section aria-label={channelsAriaLabel} className="cnt-side-card">
                  <div className="mb-4 space-y-1">
                    <p className="text-[11px] font-bold tracking-[0.18em] text-[#c2470a] uppercase rtl:tracking-normal rtl:normal-case">
                      {channelsEyebrow}
                    </p>
                    <h3 className="font-display text-lg font-extrabold text-[#151c2c]">
                      {channelsTitle}
                    </h3>
                  </div>

                  <ul className="grid gap-3">
                    {channels.map((channel) => {
                      const Icon = CHANNEL_ICONS[channel.kind];
                      const isHttp = Boolean(channel.href?.startsWith("http"));
                      const inner = (
                        <>
                          <span aria-hidden="true" className="cnt-channel-item__icon">
                            <Icon size={18} strokeWidth={1.9} />
                          </span>
                          <span className="min-w-0 flex-1 text-start">
                            <span className="flex flex-wrap items-center gap-2 text-xs font-semibold text-[#5c6375]">
                              <span>{channel.label}</span>
                              {channel.badge ? (
                                <span className="rounded-full border border-[#ff8a1f]/32 bg-[#fff2e6] px-2 py-0.5 text-[10.5px] font-bold text-[#c2470a]">
                                  {channel.badge}
                                </span>
                              ) : null}
                            </span>
                            <span className="mt-0.5 block break-words font-display text-[0.98rem] font-bold leading-snug text-[#151c2c] transition-colors group-hover:text-[#c2470a]">
                              {channel.ltr ? (
                                <bdi dir="ltr" className="inline-block tabular-nums">
                                  {channel.value}
                                </bdi>
                              ) : (
                                channel.value
                              )}
                            </span>
                            {channel.hint ? (
                              <span className="mt-0.5 block text-xs text-[#646b7d]">
                                {channel.hint}
                              </span>
                            ) : null}
                          </span>
                          {channel.href ? (
                            <span aria-hidden="true" className="cnt-channel-item__arrow">
                              <ArrowUpRight className="rtl-flip size-4 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
                            </span>
                          ) : null}
                        </>
                      );

                      return (
                        <li key={channel.key} className="min-w-0">
                          {channel.href ? (
                            <a
                              href={channel.href}
                              data-cursor="pointer"
                              {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                              className="cnt-channel-item group"
                            >
                              {inner}
                            </a>
                          ) : (
                            <div className="cnt-channel-item">{inner}</div>
                          )}
                        </li>
                      );
                    })}
                  </ul>
                </section>
              </Reveal>
            ) : null}

            {/* Dark Obsidian Magma Switcher Card -> Guided Quote Wizard */}
            <Reveal mode="block" delay={90} className="min-w-0">
              <aside className="cnt-quote-card">
                <VolcanicFissureArt className="opacity-70" />
                <div className="relative z-10 flex flex-col items-start gap-4">
                  <CodeEmblemTag label={quoteCard.tag} />
                  <div className="space-y-1.5">
                    <h3 className="font-display text-xl font-extrabold leading-snug text-[#241b18]">
                      {quoteCard.title}
                    </h3>
                    <p className="text-sm leading-relaxed text-[#6b5a52]">
                      {quoteCard.body}
                    </p>
                  </div>
                  <VolcanicPillCta
                    href="/quote"
                    label={quoteCard.ctaLabel}
                    variant="lava"
                    className="mt-1"
                  />
                </div>
              </aside>
            </Reveal>
          </div>
        </div>

        {/* Full-Width 3-Column Offices & Regions + Socials Dock */}
        {offices.length > 0 ? (
          <Reveal mode="block" className="min-w-0">
            <section aria-labelledby="contact-offices-title" className="cnt-offices-dock">
              <div className="mb-6 flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
                <div className="space-y-1">
                  <p className="text-[11px] font-bold tracking-[0.18em] text-[#c2470a] uppercase rtl:tracking-normal rtl:normal-case">
                    {officesEyebrow}
                  </p>
                  <h3
                    id="contact-offices-title"
                    className="font-display text-xl font-extrabold text-[#151c2c] sm:text-2xl"
                  >
                    {officesTitle}
                  </h3>
                </div>
                {addressSummary ? (
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#151c2c]/10 bg-[#f7f3f1] px-3.5 py-1.5 text-xs font-semibold text-[#31384a] sm:text-[0.8125rem]">
                    <MapPin aria-hidden="true" className="size-3.5 shrink-0 text-[#e45500]" />
                    <span>{addressSummary}</span>
                  </span>
                ) : null}
              </div>

              <ul className="grid gap-4 md:grid-cols-3">
                {offices.map((office) => {
                  const Icon = OFFICE_ICONS[office.key];
                  return (
                    <li key={office.key} className="min-w-0">
                      <div className="cnt-office-item">
                        <div className="flex flex-wrap items-start justify-between gap-2">
                          <div className="flex items-center gap-2.5">
                            <span
                              aria-hidden="true"
                              className="inline-grid size-9 shrink-0 place-items-center rounded-[11px] border border-[#ff8a1f]/24 bg-[#fff3ea] text-[#d94e04]"
                            >
                              <Icon size={16} strokeWidth={2} />
                            </span>
                            <div className="min-w-0">
                              <p className="font-display text-base font-bold text-[#151c2c]">
                                {office.city}
                              </p>
                              <p className="text-xs font-semibold text-[#c2470a]">
                                {office.region}
                              </p>
                            </div>
                          </div>

                          {office.mapHref && office.mapLabel ? (
                            <a
                              href={office.mapHref}
                              target="_blank"
                              rel="noopener noreferrer"
                              data-cursor="pointer"
                              className="inline-flex items-center gap-1 rounded-full border border-[#151c2c]/12 bg-white px-2.5 py-1 text-[11.5px] font-semibold text-[#2d3447] transition-colors hover:border-[#ff8a1f]/55 hover:text-[#c2470a]"
                            >
                              <span>{office.mapLabel}</span>
                              <ArrowUpRight className="rtl-flip size-3" aria-hidden="true" />
                            </a>
                          ) : null}
                        </div>
                        <p className="text-sm leading-relaxed text-[#52596b]">
                          {office.detail}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ul>

              {socials.length > 0 ? (
                <div className="mt-6 flex flex-col gap-3 border-t border-[#151c2c]/10 pt-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="text-xs font-bold tracking-[0.16em] text-[#5c6375] uppercase rtl:tracking-normal rtl:normal-case">
                    {socialsLabel}
                  </p>
                  <ul className="flex flex-wrap gap-2" aria-label={socialsAriaLabel}>
                    {socials.map(({ key, label, href, network }) => (
                      <li key={key}>
                        <a
                          href={href}
                          target="_blank"
                          rel="noopener noreferrer"
                          data-cursor="pointer"
                          className="cnt-social-pill"
                        >
                          {network ? (
                            <SocialIcon network={network} size={15} />
                          ) : (
                            <Globe size={15} aria-hidden="true" />
                          )}
                          <span>{label}</span>
                        </a>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}
            </section>
          </Reveal>
        ) : null}
      </div>
    </section>
  );
}

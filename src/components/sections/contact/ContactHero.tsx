import { VolcanoImage } from "@/components/site/VolcanoImage";
import {
  ArrowUpRight,
  Clock,
  Globe2,
  Languages,
  Mail,
  MessageCircle,
  Phone,
  ShieldCheck,
  Zap,
} from "lucide-react";
import { VolcanicFissureArt } from "@/components/sections/home/HomePrimitives";
import {
  ServiceBrushSwoosh,
  ServiceCodeTag,
  ServiceHeroBracket,
  ServicePillCta,
  ServiceWaveEdge,
  splitServiceHeadline,
} from "@/components/sections/services/ServicesPrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export interface ContactHeroQuickChannel {
  key: "email" | "phone" | "whatsapp";
  label: string;
  value: string;
  href: string;
  ltr?: boolean;
  badge?: string;
}

export interface ContactHeroProps {
  eyebrow: string;
  statusBadge: string;
  title: string;
  description?: string;
  primaryCta: { href: string; label: string };
  secondaryCta: { href: string; label: string };
  highlights: {
    reply: string;
    nda: string;
    bilingual: string;
  };
  console: {
    badge: string;
    subtitle: string;
    responseLabel: string;
    responseValue: string;
    zonesLabel: string;
    zonesValue: string;
    channelsLabel: string;
    hoursLabel: string;
    hoursValue?: string;
    quickChannels: ContactHeroQuickChannel[];
  };
}

const CHANNEL_ICON = {
  email: Mail,
  phone: Phone,
  whatsapp: MessageCircle,
} as const;

/**
 * Dark Volcanic Contact Hero:
 * Angled glowing orange bracket, ember-streak eyebrow + live reply-time badge, heavy two-tone
 * display H1 with italic fiery orange second line + calligraphic brush swoosh, value pillars,
 * dual volcanic pill CTAs, and an Obsidian Direct-Desk Console with instant channel links.
 */
export function ContactHero({
  eyebrow,
  statusBadge,
  title,
  description,
  primaryCta,
  secondaryCta,
  highlights,
  console: consoleData,
}: ContactHeroProps) {
  const [line1, line2] = splitServiceHeadline(title);

  const highlightItems = [
    { icon: Zap, label: highlights.reply },
    { icon: ShieldCheck, label: highlights.nda },
    { icon: Languages, label: highlights.bilingual },
  ];

  return (
    <>
      <section data-hero-dark="true" aria-labelledby="contact-hero-title" className="cnt-hero">
        <VolcanoImage className="cnt-hero__volcano" />
        <div aria-hidden="true" className="cnt-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Framed Volcanic Hero Copy */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="svc-hero-eyebrow !mb-0">
                  <span className="svc-hero-eyebrow__label">{eyebrow}</span>
                  <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
                </p>

                <span className="cnt-hero-status">
                  <span aria-hidden="true" className="cnt-hero-status__dot" />
                  <span>{statusBadge}</span>
                </span>
              </div>

              <h1 id="contact-hero-title" className="svc-title svc-title--hero svc-heading--dark">
                {line1 ? <span className="svc-title__line1 text-white">{line1}</span> : null}
                {line2 ? (
                  <span className="svc-title__accent-wrap">
                    <span
                      className="svc-title__line2"
                      style={{
                        backgroundImage:
                          "linear-gradient(96deg, #ff9d3b 0%, #ff7a18 52%, #f25800 100%)",
                      }}
                    >
                      {line2}
                    </span>
                    <ServiceBrushSwoosh />
                  </span>
                ) : null}
              </h1>

              {description ? (
                <p className="svc-lead !text-[#ebe0d8]/82">{description}</p>
              ) : null}

              <ul className="svc-highlights" aria-label={eyebrow}>
                {highlightItems.map((item, idx) => {
                  const Icon = item.icon;
                  return (
                    <li key={idx} className="svc-highlight">
                      <span aria-hidden="true" className="svc-highlight__icon">
                        <Icon size={17} strokeWidth={2} />
                      </span>
                      <span className="svc-highlight__label">{item.label}</span>
                    </li>
                  );
                })}
              </ul>

              <div className="mt-8 flex flex-wrap items-center gap-4">
                <ServicePillCta
                  href={primaryCta.href}
                  label={primaryCta.label}
                  variant="lava"
                  rings
                  direction={primaryCta.href.startsWith("#") ? "down" : "forward"}
                />
                <ServicePillCta
                  href={secondaryCta.href}
                  label={secondaryCta.label}
                  variant="dark-glass"
                />
              </div>
            </div>

            {/* End Column: Obsidian Direct-Desk Console */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <aside className="cnt-hero-console" aria-label={consoleData.badge}>
                <VolcanicFissureArt className="opacity-65" />

                <div className="relative z-10 space-y-4">
                  {/* Console Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-3.5">
                    <div className="space-y-1">
                      <ServiceCodeTag label={consoleData.badge} />
                      <p className="text-xs text-[#d6c9bf]/78">{consoleData.subtitle}</p>
                    </div>
                    <span aria-hidden="true" className="hs-work-dots pt-1.5">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                  </div>

                  {/* Response & Timezone Telemetry */}
                  <dl className="grid grid-cols-2 gap-2.5">
                    <div className="cnt-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <Clock aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{consoleData.responseLabel}</dt>
                      </div>
                      <dd className="cnt-hero-kpi__value tabular-nums">
                        {consoleData.responseValue}
                      </dd>
                    </div>

                    <div className="cnt-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <Globe2 aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{consoleData.zonesLabel}</dt>
                      </div>
                      <dd className="cnt-hero-kpi__value">
                        {consoleData.zonesValue}
                      </dd>
                    </div>
                  </dl>

                  {/* Instant Direct Channels */}
                  {consoleData.quickChannels.length > 0 ? (
                    <div className="space-y-2 border-t border-white/10 pt-3.5">
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/75 uppercase rtl:tracking-normal rtl:normal-case">
                        {consoleData.channelsLabel}
                      </p>
                      <ul className="space-y-2">
                        {consoleData.quickChannels.map((channel) => {
                          const Icon = CHANNEL_ICON[channel.key];
                          const isHttp = channel.href.startsWith("http");
                          return (
                            <li key={channel.key}>
                              <a
                                href={channel.href}
                                data-cursor="pointer"
                                {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                                className="cnt-console-link group"
                              >
                                <span aria-hidden="true" className="cnt-console-link__icon">
                                  <Icon size={17} strokeWidth={1.95} />
                                </span>
                                <span className="min-w-0 flex-1 text-start">
                                  <span className="flex items-center gap-2 text-[11px] font-semibold text-[#d6c9bf]/75">
                                    <span>{channel.label}</span>
                                    {channel.badge ? (
                                      <span className="rounded-full border border-[#ff8a1f]/40 bg-[#ff7a14]/20 px-2 py-0.5 text-[10px] font-bold text-[#ffd8b3]">
                                        {channel.badge}
                                      </span>
                                    ) : null}
                                  </span>
                                  <span className="mt-0.5 block truncate font-display text-sm font-semibold text-white">
                                    {channel.ltr ? (
                                      <bdi dir="ltr" className="inline-block tabular-nums">
                                        {channel.value}
                                      </bdi>
                                    ) : (
                                      channel.value
                                    )}
                                  </span>
                                </span>
                                <span aria-hidden="true" className="cnt-console-link__arrow">
                                  <ArrowUpRight className="rtl-flip size-4 transition-transform duration-250 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5" />
                                </span>
                              </a>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {/* Studio Hours Footer */}
                  {consoleData.hoursValue ? (
                    <div className="flex items-start gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-xs text-[#e6dbd3]/82">
                      <Clock aria-hidden="true" className="mt-0.5 size-3.5 shrink-0 text-[#ff9638]" />
                      <div className="min-w-0">
                        <span className="font-semibold text-white">{consoleData.hoursLabel}: </span>
                        <span>{consoleData.hoursValue}</span>
                      </div>
                    </div>
                  ) : null}
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />
    </>
  );
}

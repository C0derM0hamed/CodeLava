import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  ShieldCheck,
} from "lucide-react";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";

export interface PrivacyDirectChannel {
  key: "email" | "whatsapp";
  label: string;
  value: string;
  href: string;
  ltr?: boolean;
}

export interface PrivacyContactCardProps {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  cardTag: string;
  cardTitle: string;
  cardBody: string;
  email?: string;
  emailCtaLabel: string;
  contactCtaLabel: string;
  faqCtaLabel: string;
  directChannels?: PrivacyDirectChannel[];
}

/**
 * Warm Ivory Footer-Blended Privacy Contact Band:
 * Editorial VolcanicHeading paired with a sculpted obsidian volcanic contact card
 * dedicated to privacy questions, data access/deletion requests, and NDA inquiries.
 */
export function PrivacyContactCard({
  eyebrow,
  title,
  description,
  highlights,
  cardTag,
  cardTitle,
  cardBody,
  email,
  emailCtaLabel,
  contactCtaLabel,
  faqCtaLabel,
  directChannels = [],
}: PrivacyContactCardProps) {
  return (
    <section
      id="privacy-contact"
      aria-labelledby="privacy-contact-title"
      className="hs-band prv-contact-band scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava relative z-10">
        <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
          {/* Start Column: Heading + Highlights */}
          <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-5">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="privacy-contact-title"
              size="lg"
            />

            {highlights.length > 0 ? (
              <ul className="flex flex-wrap gap-2.5 pt-1">
                {highlights.map((item, idx) => (
                  <li
                    key={idx}
                    className="inline-flex items-center gap-2 rounded-full border border-[#151c2c]/10 bg-white/92 px-3.5 py-1.5 text-xs font-semibold text-[#2e3547] shadow-[0_8px_18px_-14px_rgba(32,20,18,0.16)]"
                  >
                    <CheckCircle2
                      size={14}
                      strokeWidth={2.2}
                      aria-hidden="true"
                      className="shrink-0 text-[#e45500]"
                    />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            ) : null}
          </div>

          {/* End Column: Sculpted Obsidian Privacy Contact Card */}
          <Reveal mode="block" className="min-w-0 lg:col-span-7">
            <aside className="prv-contact-card" aria-labelledby="privacy-contact-card-title">
              <VolcanicFissureArt className="opacity-70" />

              <div className="relative z-10 flex flex-col items-start gap-5">
                <div className="flex w-full flex-wrap items-center justify-between gap-3">
                  <CodeEmblemTag label={cardTag} />
                  <span
                    aria-hidden="true"
                    className="inline-grid size-11 place-items-center rounded-2xl border border-[#ff8a1f]/38 bg-[#ff7a14]/18 text-[#ac4715]"
                  >
                    <ShieldCheck size={22} strokeWidth={1.85} />
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h3
                    id="privacy-contact-card-title"
                    className="font-display text-2xl font-extrabold leading-snug text-[#241b18] sm:text-[1.7rem]"
                  >
                    {cardTitle}
                  </h3>
                  <p className="max-w-[54ch] text-sm leading-relaxed text-[#6b5a52] rtl:leading-[1.88] sm:text-[0.96rem]">
                    {cardBody}
                  </p>
                </div>

                {/* Primary & Secondary CTAs */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  {email ? (
                    <div className="hs-pill-cta-wrap">
                      <span aria-hidden="true" className="hs-pill-cta-ring hs-pill-cta-ring--inner" />
                      <span aria-hidden="true" className="hs-pill-cta-ring hs-pill-cta-ring--outer" />
                      <a
                        href={`mailto:${email}`}
                        data-cursor="pointer"
                        className="hs-pill-cta hs-pill-cta--lava group"
                      >
                        <span>{emailCtaLabel}</span>
                        <span aria-hidden="true" className="hs-pill-cta__circle">
                          <ArrowRightIcon
                            size={18}
                            strokeWidth={2}
                            className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                          />
                        </span>
                      </a>
                    </div>
                  ) : (
                    <VolcanicPillCta href="/contact" label={contactCtaLabel} variant="lava" rings />
                  )}

                  <VolcanicPillCta
                    href={email ? "/contact" : "/faq"}
                    label={email ? contactCtaLabel : faqCtaLabel}
                    variant="glass"
                  />
                </div>

                {/* Live Direct Channel Chips */}
                {directChannels.length > 0 ? (
                  <div className="mt-1 flex w-full flex-wrap items-center gap-2.5 border-t border-[#ad7254]/12 pt-4">
                    {directChannels.map((channel) => {
                      const Icon = channel.key === "email" ? Mail : MessageCircle;
                      const isHttp = channel.href.startsWith("http");
                      return (
                        <a
                          key={channel.key}
                          href={channel.href}
                          data-cursor="pointer"
                          {...(isHttp ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                          className="prv-channel-chip group"
                        >
                          <Icon size={14} aria-hidden="true" className="shrink-0 text-[#ac4715]" />
                          <span className="text-[#6b5a52]">{channel.label}:</span>
                          <span className="truncate font-semibold text-[#241b18]">
                            {channel.ltr ? (
                              <bdi dir="ltr" className="tabular-nums">
                                {channel.value}
                              </bdi>
                            ) : (
                              channel.value
                            )}
                          </span>
                          <ArrowUpRight
                            aria-hidden="true"
                            className="rtl-flip size-3.5 shrink-0 text-[#ac4715] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5"
                          />
                        </a>
                      );
                    })}
                  </div>
                ) : null}
              </div>
            </aside>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

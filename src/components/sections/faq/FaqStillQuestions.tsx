import {
  ArrowUpRight,
  CheckCircle2,
  Mail,
  MessageCircle,
  MessageCircleQuestion,
} from "lucide-react";
import {
  CodeEmblemTag,
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicPillCta,
} from "@/components/sections/home/HomePrimitives";
import { Reveal } from "@/experience/fx/Reveal";

export interface FaqDirectChannel {
  key: "email" | "whatsapp";
  label: string;
  value: string;
  href: string;
  ltr?: boolean;
}

export interface FaqStillQuestionsProps {
  eyebrow: string;
  title: string;
  description: string;
  highlights: string[];
  cardTag: string;
  cardTitle: string;
  cardBody: string;
  contactLabel: string;
  quoteLabel: string;
  directChannels?: FaqDirectChannel[];
}

/**
 * Warm Ivory Footer-Blended Support Band:
 * Editorial VolcanicHeading on the start side paired with a sculpted obsidian volcanic
 * "Still Have Questions?" card on the end side linking to /contact and /quote plus live
 * direct channels, blending cleanly into var(--bg) right above the shared CtaBanner.
 */
export function FaqStillQuestions({
  eyebrow,
  title,
  description,
  highlights,
  cardTag,
  cardTitle,
  cardBody,
  contactLabel,
  quoteLabel,
  directChannels = [],
}: FaqStillQuestionsProps) {
  return (
    <section
      id="still-have-questions"
      aria-labelledby="faq-still-title"
      className="hs-band faq-still-band scroll-mt-[calc(var(--header-h)+1rem)]"
    >
      <div className="container-lava relative z-10">
        <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
          {/* Start Column: Editorial Heading + Trust Highlights */}
          <div className="flex min-w-0 flex-col items-start gap-6 lg:col-span-5">
            <VolcanicHeading
              eyebrow={eyebrow}
              title={title}
              description={description}
              titleId="faq-still-title"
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

          {/* End Column: Signature Obsidian "Still Have Questions?" Card */}
          <Reveal mode="block" className="min-w-0 lg:col-span-7">
            <aside className="faq-still-card" aria-labelledby="faq-still-card-title">
              <VolcanicFissureArt className="opacity-70" />

              <div className="relative z-10 flex flex-col items-start gap-5">
                <div className="flex w-full flex-wrap items-center justify-between gap-3">
                  <CodeEmblemTag label={cardTag} />
                  <span
                    aria-hidden="true"
                    className="inline-grid size-11 place-items-center rounded-2xl border border-[#ff8a1f]/38 bg-[#ff7a14]/18 text-[#ac4715]"
                  >
                    <MessageCircleQuestion size={22} strokeWidth={1.85} />
                  </span>
                </div>

                <div className="space-y-2.5">
                  <h3
                    id="faq-still-card-title"
                    className="font-display text-2xl font-extrabold leading-snug text-[#241b18] sm:text-[1.7rem]"
                  >
                    {cardTitle}
                  </h3>
                  <p className="max-w-[54ch] text-sm leading-relaxed text-[#6b5a52] sm:text-[0.96rem]">
                    {cardBody}
                  </p>
                </div>

                {/* Primary & Secondary Volcanic Pill CTAs: Contact + Quote */}
                <div className="flex flex-wrap items-center gap-3.5 pt-1">
                  <VolcanicPillCta href="/contact" label={contactLabel} variant="lava" rings />
                  <VolcanicPillCta href="/quote" label={quoteLabel} variant="glass" />
                </div>

                {/* Optional Live Direct Contact Chips */}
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
                          className="faq-still-channel group"
                        >
                          <Icon size={14} aria-hidden="true" className="shrink-0 text-[#ac4715]" />
                          <span className="text-[#6b5a52]">{channel.label}:</span>
                          <span className="font-semibold text-[#241b18]">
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
                            className="rtl-flip size-3.5 text-[#ac4715] transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 rtl:group-hover:-translate-x-0.5"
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

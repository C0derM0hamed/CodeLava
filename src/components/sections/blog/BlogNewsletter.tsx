"use client";

import { useState, type FormEvent } from "react";
import { CheckCircle2, Mail, Sparkles } from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
  VolcanicWaveEdge,
} from "@/components/sections/home/HomePrimitives";
import { ServiceCodeTag } from "@/components/sections/services/ServicesPrimitives";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";

export interface BlogNewsletterProps {
  eyebrow: string;
  title: string;
  description: string;
  badgeTag: string;
  emailLabel: string;
  emailPlaceholder: string;
  submitLabel: string;
  successTitle: string;
  /** Template containing "{email}" */
  successBodyTemplate: string;
  invalidEmailLabel: string;
  orQuoteLabel: string;
  quoteLinkLabel: string;
  promises: string[];
  topOuterBg?: string;
  bottomOuterBg?: string;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Dark volcanic obsidian wave band — Editorial Monthly Dispatch & Newsletter CTA:
 * Alternates light article grid with a deep volcanic band framed by glowing wave edges,
 * ending smoothly on #f6f5f3 right above SiteFooter's shared CtaBanner.
 */
export function BlogNewsletter({
  eyebrow,
  title,
  description,
  badgeTag,
  emailLabel,
  emailPlaceholder,
  submitLabel,
  successTitle,
  successBodyTemplate,
  invalidEmailLabel,
  orQuoteLabel,
  quoteLinkLabel,
  promises,
  topOuterBg = "#fbf9f7",
  bottomOuterBg = "#f6f5f3",
}: BlogNewsletterProps) {
  const [email, setEmail] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [subscribedEmail, setSubscribedEmail] = useState<string | null>(null);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const cleaned = email.trim();
    if (!EMAIL_RE.test(cleaned)) {
      setError(invalidEmailLabel);
      return;
    }
    setError(null);
    setSubscribedEmail(cleaned);
    setEmail("");
  }

  return (
    <div className="hs-volcanic-band">
      <VolcanicWaveEdge position="top" outerBg={topOuterBg} innerBg="#fbf1ea" />

      <section aria-labelledby="blog-newsletter-title" className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-about-bg" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Start Column: Editorial Pitch */}
            <div className="space-y-6 lg:col-span-6">
              <VolcanicHeading
                eyebrow={eyebrow}
                title={title}
                description={description}
                titleId="blog-newsletter-title"
                surface="light"
                size="lg"
              />

              {promises.length > 0 ? (
                <ul className="flex flex-wrap gap-2.5 pt-1">
                  {promises.map((promise) => (
                    <li
                      key={promise}
                      className="inline-flex items-center gap-2 rounded-full border border-[#ff8a24]/25 bg-white/70 px-3.5 py-1.5 text-xs font-medium text-[#6b5a52] backdrop-blur-sm"
                    >
                      <Sparkles aria-hidden="true" className="size-3.5 text-daylight-accent" />
                      <span>{promise}</span>
                    </li>
                  ))}
                </ul>
              ) : null}
            </div>

            {/* End Column: Sculpted Obsidian Dispatch Form Card */}
            <div className="min-w-0 lg:col-span-6">
              <div className="blg-newsletter-card">
                <VolcanicFissureArt className="opacity-75" />

                <div className="relative z-10 space-y-5">
                  <div className="flex items-center justify-between gap-3 border-b border-[#ff8a24]/25 pb-4">
                    <ServiceCodeTag label={badgeTag} />
                    <span className="inline-flex size-9 items-center justify-center rounded-full border border-[#ff8a24]/35 bg-[#ff7a14]/15 text-daylight-accent">
                      <Mail aria-hidden="true" className="size-4" />
                    </span>
                  </div>

                  {subscribedEmail ? (
                    <div
                      role="status"
                      className="rounded-2xl border border-[#ff8a24]/40 bg-[#ff7a14]/14 p-5 text-[#3a2c26]"
                    >
                      <div className="flex items-start gap-3">
                        <CheckCircle2
                          aria-hidden="true"
                          className="mt-0.5 size-5 shrink-0 text-daylight-accent"
                        />
                        <div className="space-y-1">
                          <p className="font-display text-base font-bold text-[#241b18]">
                            {successTitle}
                          </p>
                          <p className="text-sm leading-relaxed text-[#6b5a52]">
                            {successBodyTemplate.replace("{email}", subscribedEmail)}
                          </p>
                        </div>
                      </div>
                    </div>
                  ) : (
                    <form onSubmit={handleSubmit} noValidate className="space-y-3">
                      <label htmlFor="blog-newsletter-email" className="sr-only">
                        {emailLabel}
                      </label>
                      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
                        <input
                          id="blog-newsletter-email"
                          type="email"
                          dir="ltr"
                          autoComplete="email"
                          required
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            if (error) setError(null);
                          }}
                          placeholder={emailPlaceholder}
                          aria-invalid={error ? "true" : undefined}
                          aria-describedby={error ? "blog-newsletter-error" : undefined}
                          className="blg-newsletter-input min-w-0 flex-1 rtl:text-right"
                        />

                        <button
                          type="submit"
                          data-cursor="pointer"
                          className="blg-newsletter-submit group shrink-0"
                        >
                          <span>{submitLabel}</span>
                          <span
                            aria-hidden="true"
                            className="grid size-9 place-items-center rounded-full bg-[#fff1e6] text-daylight-accent-strong transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:scale-105"
                          >
                            <ArrowRightIcon
                              size={16}
                              strokeWidth={2}
                              className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                            />
                          </span>
                        </button>
                      </div>

                      {error ? (
                        <p
                          id="blog-newsletter-error"
                          role="alert"
                          className="px-2 text-xs font-medium text-daylight-accent-strong"
                        >
                          {error}
                        </p>
                      ) : null}
                    </form>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#ff8a24]/25 pt-4 text-xs text-[#6b5a52] sm:text-sm">
                    <span>{orQuoteLabel}</span>
                    <Link
                      href="/quote"
                      data-cursor="pointer"
                      className="group inline-flex items-center gap-1.5 font-semibold text-daylight-accent transition-colors hover:text-daylight-accent-strong"
                    >
                      <span>{quoteLinkLabel}</span>
                      <ArrowRightIcon
                        size={14}
                        strokeWidth={2}
                        className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                      />
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <VolcanicWaveEdge position="bottom" emblem outerBg={bottomOuterBg} innerBg="#fbf1ea" />
    </div>
  );
}

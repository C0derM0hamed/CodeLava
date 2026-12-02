import { ChevronDown, List, Mail, ShieldCheck } from "lucide-react";
import { VolcanicFissureArt } from "@/components/sections/home/HomePrimitives";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { PrivacyToc, type PrivacyTocItem } from "./PrivacyToc";

export interface PrivacyClause {
  id: string;
  number: string;
  heading?: string;
  html?: string;
  paragraphs?: readonly string[];
  bullets?: readonly string[];
}

export interface PrivacyDocumentProps {
  entries: PrivacyClause[];
  tocLabel: string;
  lastUpdatedLabel: string;
  lastUpdatedDate: string;
  lastUpdatedIso: string;
  sidebarCard: {
    eyebrow: string;
    title: string;
    body: string;
    ctaLabel: string;
    email?: string;
  };
}

/**
 * Warm Ivory Editorial Privacy Document:
 * Sticky scroll-spy TOC + compact obsidian privacy contact card on the start rail,
 * paired with a comfortable porcelain legal reading sheet tuned for EN & Arabic RTL typography.
 */
export function PrivacyDocument({
  entries,
  tocLabel,
  lastUpdatedLabel,
  lastUpdatedDate,
  lastUpdatedIso,
  sidebarCard,
}: PrivacyDocumentProps) {
  const tocItems: PrivacyTocItem[] = entries
    .filter((entry): entry is PrivacyClause & { heading: string } => Boolean(entry.heading))
    .map(({ id, number, heading }) => ({ id, number, heading }));

  return (
    <section
      id="policy-sections"
      className="hs-band hs-band--ivory !py-12 sm:!py-16 lg:!py-20 scroll-mt-[var(--header-h)]"
    >
      <div className="container-lava relative z-10">
        <div className="grid items-start gap-8 lg:grid-cols-12 lg:gap-12 xl:gap-14">
          {/* Sticky Editorial Outline & Quick Privacy Contact Rail */}
          <aside className="min-w-0 lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:col-span-4">
            <div className="space-y-5">
              {/* Mobile / Tablet Collapsible TOC */}
              {tocItems.length > 0 ? (
                <details className="prv-rail-card group !p-0 lg:hidden">
                  <summary className="flex cursor-pointer list-none items-center justify-between gap-3 px-5 py-4 font-display text-sm font-bold text-[#151c2c] [&::-webkit-details-marker]:hidden">
                    <span className="inline-flex items-center gap-2.5">
                      <List aria-hidden="true" className="size-4 text-[#e45500]" />
                      <span>{tocLabel}</span>
                    </span>
                    <ChevronDown
                      aria-hidden="true"
                      className="size-4 text-[#636a7b] transition-transform duration-200 group-open:rotate-180"
                    />
                  </summary>
                  <div className="border-t border-[#151c2c]/10 px-5 py-4">
                    <PrivacyToc items={tocItems} label={tocLabel} hideHeading />
                  </div>
                </details>
              ) : null}

              {/* Desktop Sticky TOC */}
              {tocItems.length > 0 ? (
                <div className="prv-rail-card hidden lg:block">
                  <PrivacyToc items={tocItems} label={tocLabel} />
                </div>
              ) : null}

              {/* Desktop Compact Obsidian Privacy Contact Card */}
              <div className="prv-rail-cta hidden lg:block">
                <VolcanicFissureArt className="opacity-70" />
                <div className="relative z-10 space-y-3">
                  <p className="hs-eyebrow !mb-0">
                    <span aria-hidden="true" className="hs-eyebrow__rule !w-6" />
                    <span className="hs-eyebrow__text !text-[11px] !text-[#ac4715]">
                      {sidebarCard.eyebrow}
                    </span>
                  </p>

                  <h2 className="font-display text-lg font-bold leading-snug text-[#241b18]">
                    {sidebarCard.title}
                  </h2>

                  <p className="text-xs leading-relaxed text-[#6b5a52] rtl:leading-[1.88] sm:text-sm">
                    {sidebarCard.body}
                  </p>

                  {sidebarCard.email ? (
                    <a
                      href={`mailto:${sidebarCard.email}`}
                      data-cursor="pointer"
                      className="inline-flex max-w-full items-center gap-2 rounded-full border border-[#ad7254]/14 bg-white/[0.06] px-3.5 py-1.5 text-xs font-semibold text-[#ac4715] transition-colors hover:border-[#ff8a1f]/60 hover:bg-[#ff8a1f]/18 hover:text-[#241b18]"
                    >
                      <Mail aria-hidden="true" className="size-3.5 shrink-0 text-[#ac4715]" />
                      <bdi dir="ltr" className="truncate">
                        {sidebarCard.email}
                      </bdi>
                    </a>
                  ) : null}

                  <div className="pt-1">
                    <a
                      href="#privacy-contact"
                      data-cursor="pointer"
                      className="group inline-flex w-full items-center justify-between gap-2 rounded-full border border-[#ff9a3c]/50 bg-[linear-gradient(100deg,#ff8a1f_0%,#f25c00_64%,#d94600_100%)] py-2 ps-4 pe-2 text-xs font-semibold text-white shadow-[0_12px_26px_-12px_rgba(242,82,0,0.65)] transition-transform duration-200 hover:-translate-y-0.5 sm:text-sm"
                    >
                      <span>{sidebarCard.ctaLabel}</span>
                      <span
                        aria-hidden="true"
                        className="grid size-8 shrink-0 place-items-center rounded-full bg-[#fff1e6] text-[#ac4715]"
                      >
                        <ArrowRightIcon
                          size={14}
                          strokeWidth={2}
                          className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                        />
                      </span>
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Primary Legal Reading Sheet */}
          <article className="prv-doc-card min-w-0 lg:col-span-8">
            <div className="divide-y divide-[#151c2c]/10">
              {entries.map((entry) => (
                <section key={entry.id} id={entry.id} className="prv-clause">
                  {entry.heading ? (
                    <div className="flex items-start gap-3.5 sm:items-center">
                      <span aria-hidden="true" dir="ltr" className="prv-clause-index">
                        {entry.number}
                      </span>
                      <h2 className="prv-clause-title">{entry.heading}</h2>
                    </div>
                  ) : null}

                  {entry.html ? (
                    <div
                      className="work-prose prv-prose mt-5"
                      dangerouslySetInnerHTML={{ __html: entry.html }}
                    />
                  ) : (
                    <div className="work-prose prv-prose mt-5">
                      {entry.paragraphs?.map((paragraph, idx) => (
                        <p key={idx}>{paragraph}</p>
                      ))}
                      {entry.bullets && entry.bullets.length > 0 ? (
                        <ul>
                          {entry.bullets.map((bullet, idx) => (
                            <li key={idx}>{bullet}</li>
                          ))}
                        </ul>
                      ) : null}
                    </div>
                  )}
                </section>
              ))}
            </div>

            {/* Document Footer Meta Strip */}
            <div className="mt-10 flex flex-wrap items-center justify-between gap-4 border-t border-[#151c2c]/10 pt-6">
              <p className="inline-flex items-center gap-2 rounded-full border border-[#151c2c]/10 bg-[#faf6f3] px-4 py-1.5 text-xs font-medium text-[#52596a]">
                <ShieldCheck aria-hidden="true" className="size-3.5 shrink-0 text-[#e45500]" />
                <span>{lastUpdatedLabel}:</span>
                <time dateTime={lastUpdatedIso} className="font-semibold text-[#151c2c]">
                  {lastUpdatedDate}
                </time>
              </p>

              <a
                href="#privacy-contact"
                data-cursor="pointer"
                className="inline-flex items-center gap-2 text-sm font-semibold text-[#d44d00] transition-colors hover:text-[#a83b00]"
              >
                <span>{sidebarCard.ctaLabel}</span>
                <ArrowRightIcon size={15} strokeWidth={2} />
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>
  );
}

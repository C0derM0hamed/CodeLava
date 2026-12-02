import { ChevronDown, List, Tag } from "lucide-react";
import { VolcanicFissureArt } from "@/components/sections/home/HomePrimitives";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";
import type { ArticleDetail } from "@/server/queries/types";
import "@/components/sections/work/work-prose.css";
import "./blog-prose.css";
import { ArticleAuthorCard } from "./ArticleAuthorCard";
import { ArticleToc, type TocItem } from "./ArticleToc";
import { ShareLinks, type ShareLinksProps } from "./ShareLinks";

export interface ArticleBodyProps {
  html: string;
  toc: TocItem[];
  tocLabel: string;
  tags: string[];
  tagsLabel: string;
  author: ArticleDetail["author"];
  authorLabels: {
    writtenBy: string;
    aboutTeam: string;
    socialLabelTemplate: string;
  };
  sidebarCta: {
    eyebrow: string;
    title: string;
    body: string;
    buttonLabel: string;
  };
  share: ShareLinksProps;
  updatedLabel?: string;
}

export function ArticleBody({
  html,
  toc,
  tocLabel,
  tags,
  tagsLabel,
  author,
  authorLabels,
  sidebarCta,
  share,
  updatedLabel,
}: ArticleBodyProps) {
  const outline = toc.filter((item) => item.level >= 2 && item.level <= 3);

  return (
    <section className="hs-band hs-band--ivory !py-12 sm:!py-16 lg:!py-20">
      <div className="container-lava relative z-10">
        <div className="grid gap-10 lg:grid-cols-12 lg:gap-12 xl:gap-14">
          {/* Primary Reading Column */}
          <div className="min-w-0 lg:col-span-8">
            {/* Mobile / Tablet Collapsible TOC */}
            {outline.length >= 2 ? (
              <details className="blg-rail-card group mb-8 !p-0 lg:hidden">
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
                  <ArticleToc items={outline} label={tocLabel} hideHeading />
                </div>
              </details>
            ) : null}

            {/* Comfortable Editorial Prose (HTML sanitized via renderMarkdown allow-list) */}
            <div
              id="article-body"
              className="work-prose article-prose"
              dangerouslySetInnerHTML={{ __html: html }}
            />

            {/* End-of-article Topics & Updated Timestamp */}
            {tags.length > 0 || updatedLabel ? (
              <div className="mt-12 flex flex-wrap items-center justify-between gap-4 border-t border-[#151c2c]/10 pt-6">
                {tags.length > 0 ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5c6273]">
                      <Tag aria-hidden="true" className="size-3.5 text-[#e45500]" />
                      <span>{tagsLabel}:</span>
                    </span>
                    {tags.map((tag) => (
                      <Link
                        key={tag}
                        href={`/blog?tag=${encodeURIComponent(tag)}`}
                        data-cursor="pointer"
                        className="rounded-full border border-[#151c2c]/12 bg-white px-3 py-1 text-xs font-semibold text-[#3f4556] transition-colors hover:border-[#ff8a24]/60 hover:text-[#d44d00]"
                      >
                        {tag}
                      </Link>
                    ))}
                  </div>
                ) : null}

                {updatedLabel ? (
                  <p className="inline-flex items-center gap-2 rounded-full border border-[#151c2c]/10 bg-white px-4 py-1.5 text-xs font-medium text-[#5c6273] shadow-[0_6px_16px_-12px_rgba(21,28,44,0.16)]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
                    <span>{updatedLabel}</span>
                  </p>
                ) : null}
              </div>
            ) : null}

            {/* Sculpted Volcanic Author Card */}
            {author ? (
              <ArticleAuthorCard
                author={author}
                writtenByLabel={authorLabels.writtenBy}
                aboutTeamLabel={authorLabels.aboutTeam}
                socialLabelTemplate={authorLabels.socialLabelTemplate}
              />
            ) : null}
          </div>

          {/* Sticky Editorial Utility Rail */}
          <aside className="min-w-0 lg:col-span-4">
            <div className="space-y-5 lg:sticky lg:top-[calc(var(--header-h)+2rem)]">
              {outline.length >= 2 ? (
                <div className="blg-rail-card hidden lg:block">
                  <ArticleToc items={outline} label={tocLabel} />
                </div>
              ) : null}

              <div className="blg-rail-card">
                <ShareLinks {...share} />
              </div>

              <div className="blg-rail-cta">
                <VolcanicFissureArt className="opacity-70" />
                <div className="relative z-10 space-y-3">
                  <p className="hs-eyebrow !mb-0">
                    <span aria-hidden="true" className="hs-eyebrow__rule !w-6" />
                    <span className="hs-eyebrow__text !text-[11px] !text-[#ac4715]">
                      {sidebarCta.eyebrow}
                    </span>
                  </p>
                  <h2 className="font-display text-lg font-bold leading-snug text-[#241b18]">
                    {sidebarCta.title}
                  </h2>
                  <p className="text-xs leading-relaxed text-[#6b5a52] rtl:leading-[1.85] sm:text-sm">
                    {sidebarCta.body}
                  </p>
                  <div className="pt-1">
                    <Link
                      href="/quote"
                      data-cursor="pointer"
                      className="group inline-flex w-full items-center justify-between gap-2 rounded-full border border-[#ff9a3c]/50 bg-[linear-gradient(100deg,#ff8a1f_0%,#f25c00_64%,#d94600_100%)] py-2 ps-4 pe-2 text-xs font-semibold text-white shadow-[0_12px_26px_-12px_rgba(242,82,0,0.65)] transition-transform duration-200 hover:-translate-y-0.5 sm:text-sm"
                    >
                      <span>{sidebarCta.buttonLabel}</span>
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
                    </Link>
                  </div>
                </div>
              </div>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}

import { VolcanoImage } from "@/components/site/VolcanoImage";
import Image from "next/image";
import { ArrowLeft } from "lucide-react";
import { CodeEmblemTag, VolcanicSwoosh } from "@/components/sections/home/HomePrimitives";
import { initials } from "@/components/sections/home/utils";
import { ServiceWaveEdge } from "@/components/sections/services/ServicesPrimitives";
import { Link } from "@/i18n/navigation";
import type { ArticleDetail } from "@/server/queries/types";
import { ArticleMeta } from "./ArticleCard";
import { ArticleCover } from "./ArticleCover";

export interface ArticleHeaderProps {
  article: ArticleDetail;
  isDraft: boolean;
  updatedLabel?: string;
  labels: {
    home: string;
    blog: string;
    back: string;
    breadcrumbs: string;
    draft: string;
  };
}

/** Splits an article headline so the closing phrase glows in the signature italic orange gradient. */
function splitArticleHeadline(title: string): [string, string | null] {
  const clean = title.trim();
  const words = clean.split(/\s+/).filter(Boolean);
  if (words.length < 4) return [clean, null];
  const tailCount = Math.max(2, Math.min(3, Math.round(words.length * 0.34)));
  return [
    words.slice(0, words.length - tailCount).join(" "),
    words.slice(words.length - tailCount).join(" "),
  ];
}

/**
 * Dark volcanic Article Detail Hero:
 * Breadcrumbs + dark-glass back pill, clickable </> topic badges, two-tone display H1 with
 * italic fiery orange closing accent + swoosh, author avatar & publish/reading meta bar,
 * and sculpted obsidian cover media showcase transitioning via glowing </> wave edge to warm ivory.
 */
export function ArticleHeader({
  article,
  isDraft,
  updatedLabel,
  labels,
}: ArticleHeaderProps) {
  const [titleLead, titleAccent] = splitArticleHeadline(article.title);
  const primaryCategory = article.tags[0];

  return (
    <>
      <header data-hero-dark="true" className="blg-hero blg-hero--article">
        <VolcanoImage className="blg-hero__volcano opacity-20" />
        <div aria-hidden="true" className="blg-hero__grid" />

        <div className="container-lava relative z-10 space-y-8 sm:space-y-10">
          {/* Top Bar: Breadcrumbs + Dark-Glass Back Pill */}
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-5">
            <nav aria-label={labels.breadcrumbs} className="min-w-0 flex-1">
              <ol className="flex items-center gap-2 overflow-hidden text-xs text-white/58 sm:text-sm">
                <li className="shrink-0">
                  <Link href="/" data-cursor="pointer" className="transition-colors hover:text-white">
                    {labels.home}
                  </Link>
                </li>
                <li aria-hidden="true" className="shrink-0 text-white/25">/</li>
                <li className="shrink-0">
                  <Link href="/blog" data-cursor="pointer" className="transition-colors hover:text-white">
                    {labels.blog}
                  </Link>
                </li>
                <li aria-hidden="true" className="shrink-0 text-white/25">/</li>
                <li aria-current="page" className="min-w-0 truncate font-semibold text-[#ff9b3d]">
                  {article.title}
                </li>
              </ol>
            </nav>

            <Link
              href="/blog"
              data-cursor="pointer"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full border border-white/16 bg-white/[0.06] px-4 py-1.5 text-xs font-semibold text-white/90 backdrop-blur-md transition-all hover:border-[#ff8a24]/60 hover:bg-[#ff8a24]/15 hover:text-white sm:text-sm"
            >
              <ArrowLeft
                aria-hidden="true"
                className="rtl-flip size-3.5 text-[#ff9638] transition-transform duration-300 group-hover:-translate-x-0.5 rtl:group-hover:translate-x-0.5"
              />
              <span>{labels.back}</span>
            </Link>
          </div>

          {/* Editorial Title & Meta Container */}
          <div className="mx-auto flex max-w-4xl flex-col gap-6">
            {article.tags.length > 0 || isDraft ? (
              <ul className="flex flex-wrap items-center gap-2">
                {isDraft ? (
                  <li>
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-400/40 bg-amber-500/20 px-3 py-1 text-xs font-semibold text-amber-200">
                      {labels.draft}
                    </span>
                  </li>
                ) : null}
                {article.tags.map((tag, idx) => (
                  <li key={tag}>
                    <Link
                      href={`/blog?tag=${encodeURIComponent(tag)}`}
                      data-cursor="pointer"
                      className="inline-block transition-transform duration-200 hover:-translate-y-0.5"
                    >
                      {idx === 0 ? (
                        <CodeEmblemTag
                          label={tag}
                          className="border-[#ff8a24]/45 bg-[#3a1d0f]/75 text-[#ffe6d2]"
                        />
                      ) : (
                        <span className="inline-flex items-center rounded-full border border-white/14 bg-white/[0.06] px-3 py-1 text-xs font-medium text-[#efe5de] backdrop-blur-md transition-colors hover:border-[#ff8a24]/50 hover:text-white">
                          {tag}
                        </span>
                      )}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : null}

            <div>
              <h1 className="blg-article-title">
                <span>{titleLead}</span>
                {titleAccent ? (
                  <>
                    {" "}
                    <span className="blg-article-title__accent">{titleAccent}</span>
                  </>
                ) : null}
              </h1>
              <VolcanicSwoosh className="!mt-2.5 !ms-0 !w-[min(62%,15rem)]" />
            </div>

            {article.excerpt ? (
              <p className="max-w-[60ch] border-s-2 border-[#ff821a] ps-4 text-base leading-relaxed text-[#e6dbd3]/86 rtl:leading-[1.9] sm:text-lg">
                {article.excerpt}
              </p>
            ) : null}

            {/* Author & Reading Meta Bar */}
            <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-4 border-t border-white/10 pt-5">
              {article.author ? (
                <div className="flex min-w-0 items-center gap-3.5">
                  <span className="relative grid size-11 shrink-0 place-items-center overflow-hidden rounded-full border border-[#ff8a24]/48 bg-[#25150f] font-display text-sm font-bold text-[#ffb870] shadow-[0_0_0_3px_rgba(255,122,24,0.16)]">
                    {article.author.photo ? (
                      <Image
                        src={article.author.photo.url}
                        alt={article.author.photo.alt || article.author.name}
                        fill
                        sizes="48px"
                        className="object-cover object-top"
                      />
                    ) : (
                      <span aria-hidden="true">{initials(article.author.name)}</span>
                    )}
                  </span>
                  <div className="min-w-0 leading-snug">
                    <span className="block truncate text-sm font-semibold text-white">
                      {article.author.name}
                    </span>
                    {article.author.role ? (
                      <span className="block truncate text-xs text-[#d6c9bf]/82">
                        {article.author.role}
                      </span>
                    ) : null}
                  </div>
                </div>
              ) : null}

              <div className="flex flex-wrap items-center gap-2.5">
                <ArticleMeta
                  article={article}
                  tone="dark"
                  className="rounded-full border border-white/14 bg-white/[0.06] px-4 py-2 text-xs backdrop-blur-md"
                />
                {updatedLabel ? (
                  <span className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a24]/35 bg-[#3a1d0f]/70 px-3.5 py-2 text-xs font-medium text-[#ffe6d2]">
                    <span aria-hidden="true" className="size-1.5 rounded-full bg-[#ff8a1f]" />
                    <span>{updatedLabel}</span>
                  </span>
                ) : null}
              </div>
            </div>
          </div>

          {/* Sculpted Obsidian Cover Showcase */}
          {article.cover ? (
            <div className="mx-auto max-w-5xl pt-2">
              <div className="blg-cover-stage">
                <div className="hs-work-chrome">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <span aria-hidden="true" className="hs-work-dots">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                    <span dir="ltr" className="truncate font-mono text-[0.72rem] text-white/58">
                      codelava://insights/{article.slug}
                    </span>
                  </div>
                  {primaryCategory ? (
                    <CodeEmblemTag label={primaryCategory} className="shrink-0" />
                  ) : (
                    <CodeEmblemTag className="shrink-0" />
                  )}
                </div>

                <ArticleCover
                  cover={article.cover}
                  title={article.title}
                  sizes="(max-width: 1280px) 94vw, 1024px"
                  priority
                  className="aspect-[16/9] max-h-[560px] rounded-[19px]"
                />
              </div>
            </div>
          ) : null}
        </div>
      </header>

      {/* Luminous Wave Transition with </> Emblem: Dark Article Hero -> Warm Ivory Prose */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#fbf9f7" innerBg="#0c080d" />
    </>
  );
}

import Image from "next/image";
import { VolcanicFissureArt } from "@/components/sections/home/HomePrimitives";
import { initials, isSafeHttpUrl } from "@/components/sections/home/utils";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  SocialIcon,
  detectSocialNetwork,
} from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";
import type { ArticleDetail } from "@/server/queries/types";

const SOCIAL_NAMES: Record<string, string> = {
  linkedin: "LinkedIn",
  github: "GitHub",
  x: "X",
  behance: "Behance",
  dribbble: "Dribbble",
  website: "Website",
  upwork: "Upwork",
  mostaql: "Mostaql",
};

export interface ArticleAuthorCardProps {
  author: NonNullable<ArticleDetail["author"]>;
  writtenByLabel: string;
  aboutTeamLabel: string;
  /** Template "{name} on {network}" */
  socialLabelTemplate: string;
}

/**
 * Sculpted dark obsidian editorial author card positioned at the end of an article:
 * framed portrait photo (or monogram fallback), orange eyebrow + role, bio copy,
 * glowing circular social links, and a link to meet the CodeLava team.
 */
export function ArticleAuthorCard({
  author,
  writtenByLabel,
  aboutTeamLabel,
  socialLabelTemplate,
}: ArticleAuthorCardProps) {
  const links = Object.entries(author.socials ?? {}).filter(
    (entry): entry is [string, string] => isSafeHttpUrl(entry[1]),
  );

  return (
    <aside aria-label={writtenByLabel} className="blg-author-card mt-12">
      <VolcanicFissureArt className="opacity-75" />

      <div className="relative z-10 flex flex-col gap-5 sm:flex-row sm:items-start sm:gap-6">
        {/* Framed Author Portrait */}
        <div className="blg-author-avatar size-20 shrink-0 sm:size-24">
          {author.photo ? (
            <Image
              src={author.photo.url}
              alt={author.photo.alt || author.name}
              fill
              sizes="112px"
              placeholder={author.photo.blurDataUrl ? "blur" : "empty"}
              blurDataURL={author.photo.blurDataUrl ?? undefined}
              className="object-cover object-top"
            />
          ) : (
            <span
              aria-hidden="true"
              className="grid size-full place-items-center font-display text-2xl font-extrabold text-[#ac4715]"
            >
              {initials(author.name)}
            </span>
          )}
        </div>

        {/* Author Editorial Bio */}
        <div className="min-w-0 flex-1 space-y-2.5">
          <p className="hs-eyebrow !mb-1">
            <span aria-hidden="true" className="hs-eyebrow__rule !w-6" />
            <span className="hs-eyebrow__text !text-[11px] !text-[#ac4715]">
              {writtenByLabel}
            </span>
          </p>

          <div>
            <h2 className="font-display text-xl font-bold leading-snug text-[#241b18] sm:text-2xl">
              {author.name}
            </h2>
            {author.role ? (
              <p className="mt-0.5 text-sm font-semibold text-[#ac4715]">{author.role}</p>
            ) : null}
          </div>

          {author.bio ? (
            <p className="max-w-[54ch] text-sm leading-relaxed text-[#6b5a52] rtl:leading-[1.86]">
              {author.bio}
            </p>
          ) : null}

          <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#ad7254]/10 pt-4">
            {links.length > 0 ? (
              <ul className="flex flex-wrap items-center gap-2">
                {links.map(([key, href]) => {
                  const network = detectSocialNetwork(key) ?? detectSocialNetwork(href);
                  const name = SOCIAL_NAMES[key] ?? key;
                  return (
                    <li key={key}>
                      <a
                        href={href}
                        target="_blank"
                        rel="noopener noreferrer"
                        data-cursor="pointer"
                        aria-label={socialLabelTemplate
                          .replace("{name}", author.name)
                          .replace("{network}", name)}
                        className="blg-author-social focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
                      >
                        {network ? (
                          <SocialIcon network={network} size={15} />
                        ) : (
                          <ArrowUpRightIcon size={15} />
                        )}
                      </a>
                    </li>
                  );
                })}
              </ul>
            ) : (
              <span />
            )}

            <Link
              href="/about"
              data-cursor="pointer"
              className="group inline-flex items-center gap-1.5 text-xs font-semibold text-[#ac4715] transition-colors hover:text-[#ac4715] sm:text-sm"
            >
              <span>{aboutTeamLabel}</span>
              <ArrowRightIcon
                size={14}
                strokeWidth={2}
                className="transition-transform duration-200 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
              />
            </Link>
          </div>
        </div>
      </div>
    </aside>
  );
}

import Image from "next/image";
import { Users } from "lucide-react";
import {
  SilkContourArt,
  VolcanicHeading,
} from "@/components/sections/home/HomePrimitives";
import { initials, isSafeHttpUrl } from "@/components/sections/home/utils";
import { ArrowUpRightIcon, SocialIcon, detectSocialNetwork } from "@/components/ui/Icons";
import { Reveal } from "@/experience/fx/Reveal";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import type { TeamMember } from "@/server/queries/types";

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

export interface AboutTeamProps {
  locale: AppLocale;
  eyebrow: string;
  title: string;
  lead?: string;
  badgeLabel: string;
  /** "{name} on {network}" */
  linkLabel: string;
  members: TeamMember[];
}

/**
 * Warm Pearl band — Team & Leadership:
 * Displays live DB leadership/team members in sculpted volcanic porcelain cards with
 * dark obsidian portrait frames, corner mono indices, role highlights, bios, and
 * glowing circular social links. Hides cleanly when empty.
 */
export function AboutTeam({
  locale,
  eyebrow,
  title,
  lead,
  badgeLabel,
  linkLabel,
  members,
}: AboutTeamProps) {
  if (members.length === 0) return null;

  const formatIdx = (n: number) =>
    formatNumber(n, locale, { minimumIntegerDigits: 2, useGrouping: false });

  return (
    <section
      aria-labelledby="about-team-title"
      className="hs-band hs-band--pearl hs-band--seam-top"
    >
      <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end lg:justify-between">
          <VolcanicHeading
            eyebrow={eyebrow}
            title={title}
            description={lead}
            titleId="about-team-title"
            size="lg"
            className="max-w-2xl"
          />
          <span className="inline-flex w-fit items-center gap-2 rounded-full border border-[#151c2c]/12 bg-white/90 px-4 py-2 text-xs font-semibold text-[#151c2c] shadow-[0_10px_24px_-14px_rgba(32,20,18,0.14)] sm:text-sm">
            <Users size={15} strokeWidth={2} aria-hidden="true" className="text-[#e45500]" />
            <span>{badgeLabel}</span>
          </span>
        </div>

        <ul className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {members.map((member, index) => {
            const links = Object.entries(member.socials ?? {}).filter(
              (entry): entry is [string, string] => isSafeHttpUrl(entry[1]),
            );

            return (
              <Reveal
                as="li"
                mode="block"
                delay={(index % 4) * 70}
                key={member.id}
                className="min-w-0"
              >
                <article className="abt-team-card group">
                  <SilkContourArt className="opacity-75" />

                  <div className="relative z-10 p-3 pb-0">
                    <div className="abt-team-portrait aspect-[4/3.6] sm:aspect-[4/4.1]">
                      {member.photo ? (
                        <Image
                          src={member.photo.url}
                          alt={member.photo.alt || member.name}
                          fill
                          sizes="(max-width: 640px) 92vw, (max-width: 1280px) 46vw, 310px"
                          placeholder={member.photo.blurDataUrl ? "blur" : "empty"}
                          blurDataURL={member.photo.blurDataUrl ?? undefined}
                          className="object-cover object-top transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04] motion-reduce:group-hover:scale-100"
                        />
                      ) : (
                        <span
                          aria-hidden="true"
                          className="grid size-full place-items-center font-display text-5xl font-extrabold text-[#ac4715]"
                        >
                          {initials(member.name)}
                        </span>
                      )}

                      <span
                        dir="ltr"
                        aria-hidden="true"
                        className="absolute start-3 top-3 z-10 inline-flex items-center rounded-full border border-[#ad7254]/15 bg-[#fff8f2]/95 px-2.5 py-0.5 font-mono text-[0.7rem] font-semibold text-[#ac4715] backdrop-blur-md tabular-nums"
                      >
                        {formatIdx(index + 1)}
                      </span>

                      <span
                        aria-hidden="true"
                        className="lava-seam-hairline pointer-events-none absolute inset-x-0 bottom-0 h-[2px] opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                      />
                    </div>
                  </div>

                  <div className="relative z-10 flex flex-1 flex-col gap-2 p-5 sm:p-6">
                    <h3 className="font-display text-lg font-bold leading-snug text-[#151c2c]">
                      {member.name}
                    </h3>
                    {member.role ? (
                      <p className="text-sm font-semibold text-[#c2470a]">{member.role}</p>
                    ) : null}
                    {member.bio ? (
                      <p className="pt-1 text-sm leading-relaxed text-[#4d5467]">{member.bio}</p>
                    ) : null}

                    {links.length > 0 ? (
                      <ul className="mt-auto flex flex-wrap gap-2 border-t border-[#151c2c]/8 pt-4">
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
                                aria-label={linkLabel
                                  .replace("{name}", member.name)
                                  .replace("{network}", name)}
                                className="abt-team-social focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-focus"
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
                    ) : null}
                  </div>
                </article>
              </Reveal>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

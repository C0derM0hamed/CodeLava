import { SilkContourArt, VolcanicPillCta } from "@/components/sections/home/HomePrimitives";
import { BracketOrnament } from "./ArticleCover";

export interface BlogEmptyProps {
  title: string;
  lead?: string;
  primary?: { href: string; label: string };
  secondary?: { href: string; label: string };
}

/** Volcanic porcelain empty state: no placeholder posts, clean editorial invitation. */
export function BlogEmpty({ title, lead, primary, secondary }: BlogEmptyProps) {
  return (
    <div className="blg-rail-card relative mx-auto flex max-w-2xl flex-col items-center gap-5 px-6 py-14 text-center sm:px-12 sm:py-20">
      <SilkContourArt className="opacity-70" />
      <span className="relative z-10 grid size-20 place-items-center rounded-2xl border border-[#ff8a24]/35 bg-[#fff4ec] shadow-[0_12px_28px_-14px_rgba(242,92,5,0.3)]">
        <BracketOrnament className="w-12" />
      </span>
      <h2 className="relative z-10 font-display text-2xl font-bold text-[#151c2c] sm:text-3xl">
        {title}
      </h2>
      {lead ? (
        <p className="relative z-10 max-w-[44ch] text-sm leading-relaxed text-[#4f5668] sm:text-base">
          {lead}
        </p>
      ) : null}
      {primary || secondary ? (
        <div className="relative z-10 mt-2 flex flex-wrap items-center justify-center gap-3.5">
          {primary ? (
            <VolcanicPillCta href={primary.href} label={primary.label} variant="obsidian" />
          ) : null}
          {secondary ? (
            <VolcanicPillCta href={secondary.href} label={secondary.label} variant="glass" />
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

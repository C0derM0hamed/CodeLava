import { Fragment, type CSSProperties } from "react";
import { cn } from "@/components/ui/cn";
import { HeroCta } from "./HeroCta";
import { splitHeadline } from "./utils";

export interface HomeHeroCopyProps {
  /** Short positioning line shown above the headline. */
  eyebrow?: string;
  /** Headline; "\n" sets the break explicitly, otherwise it is balanced into two lines. */
  title: string;
  description?: string;
  primaryLabel: string;
  secondaryLabel: string;
  /** Element id for the H1 (the hero section's aria-labelledby). */
  titleId?: string;
  /** "dark" when overlaid over the full-bleed volcano hero; "light" on daylight pages like /about. */
  tone?: "light" | "dark";
}

function renderSplitWords(
  text: string,
  startIndex: number,
  wordClassName: string,
  totalWords?: number,
) {
  const words = text.trim().split(/\s+/).filter(Boolean);
  return words.map((word, index) => (
    <Fragment key={`${startIndex + index}-${word}`}>
      {index > 0 ? " " : null}
      <span className="hero-word-clip">
        <span
          className={cn("hero-word", wordClassName)}
          style={
            {
              "--word-idx": startIndex + index,
              ...(totalWords ? { "--word-total": totalWords } : {}),
            } as CSSProperties
          }
        >
          {word}
        </span>
      </span>
    </Fragment>
  ));
}

/**
 * Angled glowing orange bracket framing the inline-start edge of the home hero copy block
 * (top-left lip → 45° chamfer → diagonal stem aligned with the italic/parallelogram slant).
 * Mirrored in RTL via CSS.
 */
function HeroFrameBracket({ variant }: { variant: "primary" | "return" }) {
  const gradId = variant === "primary" ? "hero-bracket-grad-a" : "hero-bracket-grad-b";

  return (
    <div
      aria-hidden="true"
      className={cn(
        "hero-frame-bracket",
        variant === "primary" ? "hero-frame-bracket--primary" : "hero-frame-bracket--return",
      )}
    >
      <svg
        viewBox="0 0 100 260"
        fill="none"
        preserveAspectRatio="none"
        className={cn(
          "hero-frame-bracket__svg",
          variant === "primary" && "home-hero-enter",
        )}
        style={variant === "primary" ? ({ "--enter-delay": "60ms" } as CSSProperties) : undefined}
      >
        <defs>
          <linearGradient id={gradId} x1="96" y1="8" x2="6" y2="256" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffb347" stopOpacity="1" />
            <stop offset="16%" stopColor="#ff8a1f" stopOpacity="1" />
            <stop offset="52%" stopColor="#f26a00" stopOpacity="0.72" />
            <stop offset="82%" stopColor="#f26a00" stopOpacity="0.22" />
            <stop offset="100%" stopColor="#f26a00" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path
          d="M96 9H64L42 36L4 256"
          stroke={`url(#${gradId})`}
          strokeWidth="7"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.34"
          vectorEffect="non-scaling-stroke"
        />
        <path
          d="M96 9H64L42 36L4 256"
          stroke={`url(#${gradId})`}
          strokeWidth="3"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
      </svg>
    </div>
  );
}

/**
 * Self-contained hero copy block:
 * - Phase A (dark): angled orange bracket, wide-tracked editorial eyebrow with glowing orange streak,
 *   heavy italic 2-line display headline (white + #ff8a1f→#f26a00 gradient), muted 2-line lead copy,
 *   and skewed parallelogram CTAs that drift upward and clear cleanly as the volcano erupts.
 * - Phase B (dark hero stage only): a cohesive closing composition in the same visual language
 *   (angled bracket, eyebrow + streak line, word-by-word scroll-staggered heavy italic headline,
 *   and skewed parallelogram CTAs) that resolves alongside/under the CodeLava identity mark.
 * - Light tone (/about): daylight editorial copy block with frosted chip and pill CTAs.
 */
export function HomeHeroCopy({
  eyebrow,
  title,
  description,
  primaryLabel,
  secondaryLabel,
  titleId = "home-hero-title",
  tone = "light",
}: HomeHeroCopyProps) {
  const [first, second] = splitHeadline(title);
  const firstWordsCount = first.trim().split(/\s+/).filter(Boolean).length;
  const secondWordsCount = second ? second.trim().split(/\s+/).filter(Boolean).length : 0;
  const totalWords = Math.max(1, firstWordsCount + secondWordsCount);
  const dark = tone === "dark";

  return (
    <div className="hero-copy-stages">
      <div
        className={cn("hero-copy-stack", dark && "hero-copy-stack--framed")}
        data-hero-phase="a"
        data-tone={tone}
      >
        {dark ? <HeroFrameBracket variant="primary" /> : null}

        {eyebrow ? (
          <div className="hero-scroll-layer hero-scroll-layer--eyebrow">
            {dark ? (
              <div
                className="home-hero-enter hero-eyebrow-editorial"
                style={{ "--enter-delay": "20ms" } as CSSProperties}
              >
                <span className="hero-eyebrow-editorial__label">{eyebrow}</span>
                <span aria-hidden="true" className="hero-eyebrow-editorial__streak" />
              </div>
            ) : (
              <div
                className="home-hero-enter hero-eyebrow"
                data-tone={tone}
                style={{ "--enter-delay": "20ms" } as CSSProperties}
              >
                <span aria-hidden="true" dir="ltr" className="hero-eyebrow__code">
                  &lt;/&gt;
                </span>
                <span className="hero-eyebrow__label">{eyebrow}</span>
              </div>
            )}
          </div>
        ) : null}

        <h1
          id={titleId}
          data-tone={tone}
          className={cn("home-hero-title", dark ? "home-hero-title--dark" : "home-hero-title--light")}
        >
          <span className="block hero-scroll-layer hero-scroll-layer--line1">
            {renderSplitWords(
              first,
              0,
              dark ? "hero-word--base-dark" : "hero-word--base-light",
            )}
          </span>
          {second ? (
            <>
              {" "}
              <span className="block hero-scroll-layer hero-scroll-layer--line2">
                {renderSplitWords(
                  second,
                  firstWordsCount,
                  dark ? "hero-word--accent-dark" : "hero-word--accent-light",
                )}
              </span>
            </>
          ) : null}
        </h1>

        {description ? (
          <div className="hero-scroll-layer hero-scroll-layer--lead">
            <p
              data-tone={tone}
              className="home-hero-enter hero-lead"
              style={{ "--enter-delay": "150ms" } as CSSProperties}
            >
              {description}
            </p>
          </div>
        ) : null}

        <div className="hero-scroll-layer hero-scroll-layer--cta">
          <div
            className={cn("home-hero-enter hero-actions", dark && "hero-actions--skew")}
            style={{ "--enter-delay": "240ms" } as CSSProperties}
          >
            <HeroCta href="/quote" variant="primary" tone={tone}>
              {primaryLabel}
            </HeroCta>
            <HeroCta href="/work" variant="secondary" tone={tone}>
              {secondaryLabel}
            </HeroCta>
          </div>
        </div>
      </div>

      {dark ? (
        <div
          className="hero-return-stack hero-return-stack--framed"
          data-hero-phase="b"
          data-hero-hidden="true"
          inert
        >
          <HeroFrameBracket variant="return" />

          {eyebrow ? (
            <div className="hero-return-eyebrow hero-eyebrow-editorial">
              <span className="hero-eyebrow-editorial__label">{eyebrow}</span>
              <span aria-hidden="true" className="hero-eyebrow-editorial__streak hero-return-streak" />
            </div>
          ) : (
            <span aria-hidden="true" className="hero-return-rule" />
          )}

          <p className="hero-return-title" role="heading" aria-level={2}>
            <span className="block">
              {renderSplitWords(first, 0, "hero-return-word hero-word--base-dark", totalWords)}
            </span>
            {second ? (
              <>
                {" "}
                <span className="block">
                  {renderSplitWords(
                    second,
                    firstWordsCount,
                    "hero-return-word hero-word--accent-dark",
                    totalWords,
                  )}
                </span>
              </>
            ) : null}
          </p>

          <div className="hero-return-actions hero-actions hero-actions--skew">
            <HeroCta href="/quote" variant="primary" tone="dark">
              {primaryLabel}
            </HeroCta>
            <HeroCta href="/work" variant="secondary" tone="dark">
              {secondaryLabel}
            </HeroCta>
          </div>
        </div>
      ) : null}
    </div>
  );
}

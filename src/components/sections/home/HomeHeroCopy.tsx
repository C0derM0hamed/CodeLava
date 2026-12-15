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
  /** Concise trust & delivery proof items shown directly below the Hero CTAs. */
  proofItems?: string[];
  /** Distinct delivery-promise statement revealed in scroll Phase B instead of repeating the H1. */
  returnTitle?: string;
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
 * Architectural volcanic ridge-line frame flanking the inline-start edge of dark heroes:
 * faceted bevel crest + glowing basalt diamond node + upright tapered fissure vein.
 * Mirrored automatically in RTL via CSS logical properties & scaleX(-1).
 */
function HeroFrameBracket({ variant }: { variant: "primary" | "return" }) {
  const gradId = variant === "primary" ? "hero-ridge-grad-a" : "hero-ridge-grad-b";
  return (
    <div
      aria-hidden="true"
      className={cn(
        "hero-frame-bracket",
        variant === "primary" ? "hero-frame-bracket--primary" : "hero-frame-bracket--return",
      )}
    >
      <svg
        viewBox="0 0 44 260"
        fill="none"
        preserveAspectRatio="none"
        className={cn(
          "hero-frame-bracket__svg",
          variant === "primary" && "home-hero-enter",
        )}
        style={variant === "primary" ? ({ "--enter-delay": "60ms" } as CSSProperties) : undefined}
      >
        <defs>
          <linearGradient id={gradId} x1="22" y1="6" x2="10" y2="256" gradientUnits="userSpaceOnUse">
            <stop offset="0%" stopColor="#ffcf6b" stopOpacity="1" />
            <stop offset="18%" stopColor="#ff8a2a" stopOpacity="0.96" />
            <stop offset="56%" stopColor="#e94e06" stopOpacity="0.64" />
            <stop offset="86%" stopColor="#b8360a" stopOpacity="0.18" />
            <stop offset="100%" stopColor="#b8360a" stopOpacity="0" />
          </linearGradient>
        </defs>
        {/* Subtle atmospheric trace */}
        <path
          d="M36 9 H18 L10 18 V116 L15 124 L7 132 L12 140 L10 148 V254"
          stroke={`url(#${gradId})`}
          strokeWidth="4.2"
          strokeLinecap="round"
          strokeLinejoin="round"
          opacity="0.18"
          vectorEffect="non-scaling-stroke"
        />
        {/* Crisp volcanic ridge spine with single mid-shaft fissure jog */}
        <path
          d="M36 9 H18 L10 18 V116 L15 124 L7 132 L12 140 L10 148 V254"
          stroke={`url(#${gradId})`}
          strokeWidth="1.85"
          strokeLinecap="round"
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
        />
        {/* Faceted amber crater crest node */}
        <path
          d="M17.5 5.8 L20.7 9 L17.5 12.2 L14.3 9 Z"
          fill="#ffcf6b"
          opacity="0.95"
        />
      </svg>
    </div>
  );
}

export function HomeHeroCopy({
  eyebrow,
  title,
  description,
  primaryLabel,
  secondaryLabel,
  proofItems,
  returnTitle,
  titleId = "home-hero-title",
  tone = "light",
}: HomeHeroCopyProps) {
  const [first, second] = splitHeadline(title);
  const firstWordsCount = first.trim().split(/\s+/).filter(Boolean).length;
  const [returnFirst, returnSecond] = splitHeadline(returnTitle || title);
  const returnFirstWordsCount = returnFirst.trim().split(/\s+/).filter(Boolean).length;
  const returnSecondWordsCount = returnSecond ? returnSecond.trim().split(/\s+/).filter(Boolean).length : 0;
  const returnTotalWords = returnFirstWordsCount + returnSecondWordsCount;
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
            className="home-hero-enter hero-actions"
            style={{ "--enter-delay": "240ms" } as CSSProperties}
          >
            <HeroCta href="/quote" variant="primary" tone={tone}>
              {primaryLabel}
            </HeroCta>
            <HeroCta href="/work" variant="secondary" tone={tone}>
              {secondaryLabel}
            </HeroCta>
          </div>
          {proofItems && proofItems.length > 0 ? (
            <ul
              className="home-hero-enter hero-proof-strip"
              style={{ "--enter-delay": "310ms" } as CSSProperties}
              aria-label={eyebrow || title}
            >
              {proofItems.map((item, idx) => (
                <li key={item} className="hero-proof-item">
                  {idx > 0 ? (
                    <span aria-hidden="true" className="hero-proof-sep">
                      ·
                    </span>
                  ) : null}
                  <span className={idx === 0 ? "hero-proof-text hero-proof-text--star" : "hero-proof-text"}>
                    {item}
                  </span>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>

      {dark ? (
        <div
          className="hero-return-stack hero-return-stack--framed"
          data-hero-phase="b"
          data-hero-hidden="true"
          data-tone={tone}
        >
          <HeroFrameBracket variant="return" />
          {eyebrow ? (
            <div className="hero-eyebrow-editorial hero-return-eyebrow">
              <span className="hero-eyebrow-editorial__label">{eyebrow}</span>
              <span aria-hidden="true" className="hero-eyebrow-editorial__streak hero-return-streak" />
            </div>
          ) : null}

          <span aria-hidden="true" className="hero-return-rule" />

          <p className="hero-return-title" aria-hidden="true">
            <span className="block">
              {renderSplitWords(
                returnFirst,
                0,
                "hero-word--base-dark hero-return-word",
                returnTotalWords,
              )}
            </span>
            {returnSecond ? (
              <>
                {" "}
                <span className="block">
                  {renderSplitWords(
                    returnSecond,
                    returnFirstWordsCount,
                    "hero-word--accent-dark hero-return-word",
                    returnTotalWords,
                  )}
                </span>
              </>
            ) : null}
          </p>

          <div className="hero-actions hero-return-actions">
            <HeroCta href="/quote" variant="primary" tone={tone}>
              {primaryLabel}
            </HeroCta>
            <HeroCta href="/work" variant="secondary" tone={tone}>
              {secondaryLabel}
            </HeroCta>
          </div>
        </div>
      ) : null}
    </div>
  );
}

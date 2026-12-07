import { Layers, Target, Zap } from "lucide-react";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { Link } from "@/i18n/navigation";
import { ServiceIcon } from "@/components/sections/services/service-icons";
import type { Service } from "@/server/queries/types";

const MAX_TILES = 6;

export interface HomeServiceHighlight {
  icon: "zap" | "layers" | "target";
  label: string;
}

export interface HomeServicesProps {
  eyebrow?: string;
  title: string;
  description?: string;
  exploreLabel: string;
  moreLabel: string;
  highlights?: HomeServiceHighlight[];
  projectsBadge?: (count: number) => string;
  services: Service[];
}

function splitHeadline(title: string): [string, string] {
  const trimmed = title.trim();
  if (trimmed.includes("\n")) {
    const [first, ...rest] = trimmed.split("\n");
    return [first.trim(), rest.join(" ").trim()];
  }
  const words = trimmed.split(/\s+/);
  if (words.length <= 2) return [trimmed, ""];
  return [words.slice(0, 2).join(" "), words.slice(2).join(" ")];
}

function HighlightIcon({ icon }: { icon: HomeServiceHighlight["icon"] }) {
  if (icon === "zap") return <Zap size={21} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />;
  if (icon === "layers") return <Layers size={21} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />;
  return <Target size={21} strokeWidth={1.9} aria-hidden="true" className="shrink-0" />;
}

/**
 * Custom crisp SVG icons for the 6 core services to match the editorial iconography,
 * falling back to ServiceIcon for any additional CMS-defined services.
 */
function ServiceCardGlyph({ slug, iconName }: { slug: string; iconName: string | null | undefined }) {
  switch (slug) {
    case "custom-web-platforms":
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M9.5 8.5L4 14L9.5 19.5M18.5 8.5L24 14L18.5 19.5M16 6.5L12 21.5"
            stroke="currentColor"
            strokeWidth="2.15"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "ai-solutions-automation":
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M17.2 4.5L18.9 9.7L24 11.4L18.9 13.1L17.2 18.3L15.5 13.1L10.4 11.4L15.5 9.7L17.2 4.5Z"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinejoin="round"
          />
          <path
            d="M8.8 14.5L9.9 17.8L13.2 18.9L9.9 20L8.8 23.3L7.7 20L4.4 18.9L7.7 17.8L8.8 14.5Z"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "product-design":
      return (
        <svg width="28" height="28" viewBox="0 0 28 28" fill="none" aria-hidden="true">
          <path
            d="M5.5 7.5H22.5"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
          <circle cx="4.5" cy="7.5" r="1.75" fill="currentColor" />
          <circle cx="23.5" cy="7.5" r="1.75" fill="currentColor" />
          <rect
            x="11.75"
            y="5.25"
            width="4.5"
            height="4.5"
            rx="1"
            fill="var(--card-icon-fill, #fff2e8)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <path
            d="M7 19.5V15.5C7 11.5 10.1 9.5 14 9.5C17.9 9.5 21 11.5 21 15.5V19.5"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
          />
          <rect
            x="4.75"
            y="19"
            width="4.5"
            height="4.5"
            rx="1"
            fill="var(--card-icon-fill, #fff2e8)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
          <rect
            x="18.75"
            y="19"
            width="4.5"
            height="4.5"
            rx="1"
            fill="var(--card-icon-fill, #fff2e8)"
            stroke="currentColor"
            strokeWidth="1.8"
          />
        </svg>
      );
    default:
      return <ServiceIcon name={iconName} size={26} strokeWidth={1.75} />;
  }
}

/**
 * Our Services section directly beneath the volcanic wave transition.
 * Left column: editorial eyebrow, two-tone headline with calligraphic brush swoosh,
 * description, 3 feature highlights, and dark glowing pill CTA with concentric rings.
 * Right column: 3x2 grid of 6 rounded service cards (Card 1 featured dark lava by default;
 * hovering any other card transitions it into the featured dark volcanic lava style).
 */
export function HomeServices({
  eyebrow,
  title,
  description,
  exploreLabel,
  moreLabel,
  highlights = [
    { icon: "zap", label: "Build Faster" },
    { icon: "layers", label: "Scale Smarter" },
    { icon: "target", label: "Create Impact" },
  ],
  projectsBadge,
  services,
}: HomeServicesProps) {
  if (services.length === 0) return null;
  const overflow = services.length > MAX_TILES;
  const tiles = overflow ? services.slice(0, MAX_TILES - 1) : services;
  const [line1, line2] = splitHeadline(title);

  return (
    <section aria-labelledby="home-services-title" className="home-services-section">
      <div className="container-lava relative z-10">
        <div className="home-services-layout">
          {/* Left editorial column */}
          <div className="home-services-intro">
            {eyebrow ? (
              <p className="home-services-eyebrow">
                <span aria-hidden="true" className="home-services-eyebrow__rule" />
                <span className="home-services-eyebrow__text">{eyebrow}</span>
              </p>
            ) : null}

            <h2 id="home-services-title" className="home-services-title">
              <span className="home-services-title__line1">{line1}</span>
              {line2 ? (
                <span className="home-services-title__accent-wrap">
                  <span className="home-services-title__line2">{line2}</span>
                </span>
              ) : null}
            </h2>

            {description ? <p className="home-services-lead">{description}</p> : null}

            {highlights.length > 0 ? (
              <ul className="home-services-highlights" aria-label={eyebrow || title}>
                {highlights.map((item, idx) => (
                  <li key={`${item.icon}-${idx}`} className="home-services-highlight">
                    <span className="home-services-highlight__icon">
                      <HighlightIcon icon={item.icon} />
                    </span>
                    <span className="home-services-highlight__label">{item.label}</span>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="home-services-cta-wrap">
              <Link href="/services" data-cursor="pointer" className="home-services-cta group">
                <span className="home-services-cta__label">{exploreLabel}</span>
                <span aria-hidden="true" className="home-services-cta__circle">
                  <ArrowRightIcon
                    size={20}
                    strokeWidth={2}
                    className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                  />
                </span>
              </Link>
            </div>
          </div>

          {/* Right 3x2 cards grid */}
          <div className="min-w-0">
            <ul className="home-svc-grid">
              {tiles.map((service, index) => {
                const badgeText =
                  service.projectCount > 0 && projectsBadge
                    ? projectsBadge(service.projectCount)
                    : null;

                return (
                  <li key={service.id} className="min-w-0">
                    <Link
                      href={`/services/${service.slug}`}
                      data-cursor="pointer"
                      className="home-svc-card group active:scale-[0.99] motion-reduce:active:scale-100"
                    >
                      {/* Light-mode subtle silk wave contour */}
                      <svg
                        aria-hidden="true"
                        viewBox="0 0 340 260"
                        preserveAspectRatio="none"
                        fill="none"
                        className="home-svc-card__light-wave"
                      >
                        <defs>
                          <linearGradient id={`light-silk-1-${index}`} x1="120" y1="260" x2="340" y2="125" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#ebd8cd" stopOpacity="0.06" />
                            <stop offset="55%" stopColor="#ead5c8" stopOpacity="0.22" />
                            <stop offset="100%" stopColor="#f3e2d7" stopOpacity="0.28" />
                          </linearGradient>
                          <linearGradient id={`light-silk-2-${index}`} x1="180" y1="260" x2="340" y2="165" gradientUnits="userSpaceOnUse">
                            <stop offset="0%" stopColor="#f2e2d8" stopOpacity="0.06" />
                            <stop offset="100%" stopColor="#efe0d6" stopOpacity="0.24" />
                          </linearGradient>
                        </defs>
                        <path
                          d="M74 260 C138 242 186 218 232 184 C272 154 306 144 340 132 L340 260 Z"
                          fill={`url(#light-silk-1-${index})`}
                        />
                        <path
                          d="M150 260 C206 244 248 214 290 192 C312 180 328 175 340 172 L340 260 Z"
                          fill={`url(#light-silk-2-${index})`}
                        />
                      </svg>

                      {/* Card Top Row: Icon tile + Projects badge */}
                      <div className="home-svc-card__top">
                        <span aria-hidden="true" className="home-svc-card__icon">
                          <ServiceCardGlyph slug={service.slug} iconName={service.icon} />
                        </span>

                        {badgeText ? (
                          <span className="home-svc-card__badge">
                            <Layers
                              size={13}
                              strokeWidth={2}
                              aria-hidden="true"
                              className="home-svc-card__badge-icon"
                            />
                            <span>{badgeText}</span>
                          </span>
                        ) : null}
                      </div>

                      {/* Card Body: Title + Description */}
                      <div className="home-svc-card__body">
                        <h3 className="home-svc-card__title">{service.title}</h3>
                        {service.tagline ? (
                          <p className="home-svc-card__desc">{service.tagline}</p>
                        ) : null}
                      </div>

                      {/* Card Bottom Row: Index + Short Line + Circular Arrow */}
                      <div className="home-svc-card__footer">
                        <span aria-hidden="true" className="home-svc-card__index-wrap">
                          <span dir="ltr" className="home-svc-card__index">
                            {String(index + 1).padStart(2, "0")}
                          </span>
                          <span className="home-svc-card__rule" />
                        </span>

                        <span aria-hidden="true" className="home-svc-card__arrow">
                          <ArrowRightIcon
                            size={16}
                            strokeWidth={1.85}
                            className="transition-transform duration-300 ease-[var(--ease-out-expo)] group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                          />
                        </span>
                      </div>
                    </Link>
                  </li>
                );
              })}

              {overflow ? (
                <li className="min-w-0">
                  <Link
                    href="/services"
                    data-cursor="pointer"
                    className="home-svc-card group items-center justify-center text-center"
                  >
                    <span aria-hidden="true" className="home-svc-card__icon">
                      <ServiceIcon name="LayoutGrid" size={26} strokeWidth={1.75} />
                    </span>
                    <span className="home-svc-card__title mt-3">{moreLabel}</span>
                  </Link>
                </li>
              ) : null}
            </ul>
          </div>
        </div>
      </div>
    </section>
  );
}

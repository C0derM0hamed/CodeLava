import { VolcanoImage } from "@/components/site/VolcanoImage";
import Image from "next/image";
import { cn } from "@/components/ui/cn";
import type { ClientLogo } from "@/server/queries/types";
import { isSafeHttpUrl } from "./utils";

function LogoContent({ client }: { client: ClientLogo }) {
  return client.logo ? (
    <Image
      src={client.logo.url}
      alt={client.logo.alt || client.name}
      width={client.logo.width ?? 360}
      height={client.logo.height ?? 96}
      sizes="200px"
      className="home-clients__logo-img h-8 w-auto max-w-[9.5rem] object-contain sm:h-9 lg:h-[2.65rem] lg:max-w-[11.5rem]"
    />
  ) : (
    <span className="font-display text-[0.9375rem] font-semibold tracking-tight text-white/92 transition-colors duration-200 group-hover:text-white">
      {client.name}
    </span>
  );
}

/**
 * Trust strip + volcanic dark-to-light wave transition directly below the hero.
 * Features a dark volcanic terrain backdrop, a full-width translucent dark glass pill
 * with glowing lava rim and 6 white client logos, and a double-crest glowing orange
 * wave curve with a centered "</>" emblem transitioning seamlessly into Our Services.
 */
export function HomeClientStrip({
  label,
  clients,
  className,
}: {
  label: string;
  clients: ClientLogo[];
  className?: string;
}) {
  const items = clients.slice(0, 6);
  if (items.length === 0) return null;

  return (
    <section
      aria-label={label}
      data-surface="dark"
      className={cn("home-clients-band surface-dark", className)}
    >
      {/* Dark volcanic backdrop layer */}
      <div aria-hidden="true" className="home-clients__backdrop">
        <VolcanoImage className="home-clients__volcano" />
        <div className="home-clients__scrim" />
      </div>

      {/* Full-width glowing dark glass pill */}
      <div className="container-lava relative z-10">
        <div className="home-clients__pill">
          <div className="home-clients__intro">
            <span aria-hidden="true" className="home-clients__orb">
              <span className="home-clients__orb-flare" />
              <span className="home-clients__orb-core" />
            </span>
            <p className="home-clients__label">{label}</p>
          </div>

          <span aria-hidden="true" className="home-clients__lead-divider" />

          <ul className="home-clients__list">
            {items.map((client) => (
              <li key={client.id} className="home-clients__item group">
                {isSafeHttpUrl(client.url) ? (
                  <a
                    href={client.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-cursor="pointer"
                    className="home-clients__link"
                  >
                    <LogoContent client={client} />
                  </a>
                ) : (
                  <span className="home-clients__link">
                    <LogoContent client={client} />
                  </span>
                )}
              </li>
            ))}
          </ul>
        </div>
      </div>

      {/* Wavy dark-to-light transition with glowing orange curves + centered "</>" emblem */}
      <div aria-hidden="true" className="home-clients__wave-wrap">
        <div className="home-clients__emblem">
          <span className="home-clients__emblem-line home-clients__emblem-line--start" />
          <span className="home-clients__emblem-glyph" dir="ltr">
            <svg
              width="50"
              height="34"
              viewBox="0 0 50 34"
              fill="none"
              className="block"
            >
              <defs>
                <linearGradient id="cl-emblem-grad" x1="25" y1="3" x2="25" y2="31" gradientUnits="userSpaceOnUse">
                  <stop offset="0%" stopColor="#ffc366" />
                  <stop offset="48%" stopColor="#ff7b1c" />
                  <stop offset="100%" stopColor="#e84a00" />
                </linearGradient>
              </defs>
              <path
                d="M15.5 7.5L5.5 17L15.5 26.5M34.5 7.5L44.5 17L34.5 26.5M28.5 4.5L21.5 29.5"
                stroke="url(#cl-emblem-grad)"
                strokeWidth="3.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </span>
          <span className="home-clients__emblem-line home-clients__emblem-line--end" />
        </div>

        <svg
          className="home-clients__wave-svg"
          viewBox="0 0 1730 132"
          preserveAspectRatio="none"
          fill="none"
        >
          <defs>
            <linearGradient id="cl-wave-fill" x1="865" y1="24" x2="865" y2="132" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#efe4df" />
              <stop offset="32%" stopColor="#f6efec" />
              <stop offset="100%" stopColor="#f7f3f1" />
            </linearGradient>
            <linearGradient id="cl-wave-stroke-core" x1="0" y1="0" x2="1730" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff7a14" stopOpacity="0.24" />
              <stop offset="10%" stopColor="#ff8824" stopOpacity="0.95" />
              <stop offset="22%" stopColor="#ffe3ad" stopOpacity="1" />
              <stop offset="36%" stopColor="#ff7b16" stopOpacity="0.95" />
              <stop offset="50%" stopColor="#ff7012" stopOpacity="0.72" />
              <stop offset="64%" stopColor="#ff7b16" stopOpacity="0.95" />
              <stop offset="78%" stopColor="#ffe3ad" stopOpacity="1" />
              <stop offset="90%" stopColor="#ff8824" stopOpacity="0.95" />
              <stop offset="100%" stopColor="#ff7a14" stopOpacity="0.24" />
            </linearGradient>
            <linearGradient id="cl-wave-stroke-glow" x1="0" y1="0" x2="1730" y2="0" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#ff5e00" stopOpacity="0.08" />
              <stop offset="12%" stopColor="#ff7816" stopOpacity="0.88" />
              <stop offset="22%" stopColor="#ffa246" stopOpacity="1" />
              <stop offset="38%" stopColor="#ff6a00" stopOpacity="0.82" />
              <stop offset="50%" stopColor="#ff6200" stopOpacity="0.58" />
              <stop offset="62%" stopColor="#ff6a00" stopOpacity="0.82" />
              <stop offset="78%" stopColor="#ffa246" stopOpacity="1" />
              <stop offset="88%" stopColor="#ff7816" stopOpacity="0.88" />
              <stop offset="100%" stopColor="#ff5e00" stopOpacity="0.08" />
            </linearGradient>
            <filter id="cl-wave-blur-wide" x="-5%" y="-120%" width="110%" height="340%">
              <feGaussianBlur stdDeviation="11" />
            </filter>
            <filter id="cl-wave-blur-mid" x="-5%" y="-80%" width="110%" height="260%">
              <feGaussianBlur stdDeviation="3.5" />
            </filter>
          </defs>

          {/* Soft smoky horizon mist above the wave */}
          <path
            d="M0 94 C140 66 245 30 375 30 C548 30 692 104 865 104 C1038 104 1182 30 1355 30 C1485 30 1590 66 1730 94 L1730 132 L0 132 Z"
            fill="url(#cl-wave-fill)"
          />

          {/* Wide soft lava aura along the wave */}
          <path
            d="M0 94 C140 66 245 30 375 30 C548 30 692 104 865 104 C1038 104 1182 30 1355 30 C1485 30 1590 66 1730 94"
            stroke="url(#cl-wave-stroke-glow)"
            strokeWidth="15"
            filter="url(#cl-wave-blur-wide)"
            opacity="0.72"
          />

          {/* Mid glowing orange curve */}
          <path
            d="M0 94 C140 66 245 30 375 30 C548 30 692 104 865 104 C1038 104 1182 30 1355 30 C1485 30 1590 66 1730 94"
            stroke="url(#cl-wave-stroke-glow)"
            strokeWidth="5.5"
            filter="url(#cl-wave-blur-mid)"
            opacity="0.96"
          />

          {/* Hot luminous inner filament */}
          <path
            d="M0 94 C140 66 245 30 375 30 C548 30 692 104 865 104 C1038 104 1182 30 1355 30 C1485 30 1590 66 1730 94"
            stroke="url(#cl-wave-stroke-core)"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
        </svg>
      </div>
    </section>
  );
}

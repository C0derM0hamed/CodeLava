import type { ReactNode } from "react";
import Image from "next/image";
import { Bot, Database, FileCode2, Image as ImageIcon, Mail, PlayCircle, Search, Server, Code2 } from "lucide-react";
import { cn } from "@/components/ui/cn";
import { BRAND_ALIAS, BRAND_ICONS } from "./brand-icons";
import type { Technology } from "@/server/queries/types";

const HEX = /^#[0-9a-f]{3,8}$/i;

/** Recognized brand accents & clean badge glyphs for standard stack technologies. */
const TECH_PALETTE: Record<string, { color: string; darkColor?: string; badge: string }> = {
  "next-js": { color: "#151a29", darkColor: "#ffffff", badge: "N" },
  nextdotjs: { color: "#151a29", darkColor: "#ffffff", badge: "N" },
  react: { color: "#00b4d8", darkColor: "#61dafb", badge: "Re" },
  typescript: { color: "#3178c6", darkColor: "#60a5fa", badge: "TS" },
  "tailwind-css": { color: "#06b6d4", darkColor: "#38bdf8", badge: "TW" },
  tailwindcss: { color: "#06b6d4", darkColor: "#38bdf8", badge: "TW" },
  "node-js": { color: "#339933", darkColor: "#68d391", badge: "JS" },
  nodedotjs: { color: "#339933", darkColor: "#68d391", badge: "JS" },
  python: { color: "#3776ab", darkColor: "#60a5fa", badge: "Py" },
  fastapi: { color: "#009688", darkColor: "#2dd4bf", badge: "FA" },
  postgresql: { color: "#336791", darkColor: "#60a5fa", badge: "PG" },
  redis: { color: "#dc382d", darkColor: "#f87171", badge: "Rd" },
  flutter: { color: "#02569b", darkColor: "#54c5f8", badge: "Fl" },
  swift: { color: "#f05138", darkColor: "#fb7156", badge: "Sw" },
  kotlin: { color: "#7f52ff", darkColor: "#a78bfa", badge: "Kt" },
  pytorch: { color: "#ee4c2c", darkColor: "#ff7252", badge: "PT" },
  "hugging-face": { color: "#d97706", darkColor: "#fbbf24", badge: "HF" },
  huggingface: { color: "#d97706", darkColor: "#fbbf24", badge: "HF" },
  docker: { color: "#2496ed", darkColor: "#60b8ff", badge: "Dk" },
  cloudflare: { color: "#f38020", darkColor: "#ff9b3d", badge: "CF" },
  "github-actions": { color: "#2088ff", darkColor: "#60a5fa", badge: "GA" },
  githubactions: { color: "#2088ff", darkColor: "#60a5fa", badge: "GA" },
  figma: { color: "#a259ff", darkColor: "#c084fc", badge: "Fg" },
};

/** Crisp geometric inline vector brand marks on a 24×24 viewBox. */
function renderBrandMark(key: string, px: number): ReactNode | null {
  const shared = {
    width: px,
    height: px,
    viewBox: "0 0 24 24",
    fill: "none",
    "aria-hidden": true as const,
  };

  switch (key) {
    case "next-js":
    case "nextdotjs":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.65" opacity="0.92" />
          <path
            d="M8.5 16V8.5L16.8 18.6"
            stroke="currentColor"
            strokeWidth="1.85"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path d="M15.5 8.5V13.2" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
        </svg>
      );

    case "react":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="2.1" fill="currentColor" />
          <ellipse cx="12" cy="12" rx="9.5" ry="3.8" stroke="currentColor" strokeWidth="1.5" />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(60 12 12)"
          />
          <ellipse
            cx="12"
            cy="12"
            rx="9.5"
            ry="3.8"
            stroke="currentColor"
            strokeWidth="1.5"
            transform="rotate(120 12 12)"
          />
        </svg>
      );

    case "typescript":
      return (
        <svg {...shared}>
          <rect x="3" y="3" width="18" height="18" rx="3.5" stroke="currentColor" strokeWidth="1.7" />
          <path d="M6.8 10.6H12.2M9.5 10.6V17" stroke="currentColor" strokeWidth="1.85" strokeLinecap="round" />
          <path
            d="M17.4 11.7C16.9 10.9 16 10.5 15 10.6C13.9 10.7 13.2 11.3 13.2 12.1C13.2 13 13.9 13.4 15.2 13.7C16.6 14 17.5 14.5 17.5 15.6C17.5 16.6 16.6 17.3 15.2 17.3C14.1 17.3 13.3 16.9 12.8 16.2"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
          />
        </svg>
      );

    case "tailwind-css":
    case "tailwindcss":
      return (
        <svg {...shared}>
          <path
            d="M12 6.2C9.2 6.2 7.5 7.6 6.8 10.3C7.9 8.9 9.1 8.4 10.4 8.7C11.2 8.9 11.8 9.5 12.5 10.2C13.6 11.3 14.9 12.5 17.6 12.5C20.4 12.5 22.1 11.1 22.8 8.4C21.7 9.8 20.5 10.3 19.2 10C18.4 9.8 17.8 9.2 17.1 8.5C16 7.4 14.7 6.2 12 6.2ZM6.4 12.5C3.6 12.5 1.9 13.9 1.2 16.6C2.3 15.2 3.5 14.7 4.8 15C5.6 15.2 6.2 15.8 6.9 16.5C8 17.6 9.3 18.8 12 18.8C14.8 18.8 16.5 17.4 17.2 14.7C16.1 16.1 14.9 16.6 13.6 16.3C12.8 16.1 12.2 15.5 11.5 14.8C10.4 13.7 9.1 12.5 6.4 12.5Z"
            fill="currentColor"
          />
        </svg>
      );

    case "node-js":
    case "nodedotjs":
      return (
        <svg {...shared}>
          <path
            d="M12 2.8L20 7.4V16.6L12 21.2L4 16.6V7.4L12 2.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path
            d="M9.4 14.6V9.4L14.6 14.6V9.4"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "python":
      return (
        <svg {...shared}>
          <path
            d="M11.8 3.2C8.3 3.2 8.5 4.7 8.5 4.7V7H12.2V7.8H6.9C6.9 7.8 4.2 7.5 4.2 11.4C4.2 15.2 6.5 15.1 6.5 15.1H7.9V13.2C7.9 13.2 7.8 10.9 10.2 10.9H14C14 10.9 16.1 10.9 16.1 8.8V5.3C16.1 5.3 16.4 3.2 11.8 3.2ZM9.9 4.7C10.4 4.7 10.8 5.1 10.8 5.6C10.8 6.1 10.4 6.5 9.9 6.5C9.4 6.5 9 6.1 9 5.6C9 5.1 9.4 4.7 9.9 4.7Z"
            fill="currentColor"
            opacity="0.92"
          />
          <path
            d="M12.2 20.8C15.7 20.8 15.5 19.3 15.5 19.3V17H11.8V16.2H17.1C17.1 16.2 19.8 16.5 19.8 12.6C19.8 8.8 17.5 8.9 17.5 8.9H16.1V10.8C16.1 10.8 16.2 13.1 13.8 13.1H10C10 13.1 7.9 13.1 7.9 15.2V18.7C7.9 18.7 7.6 20.8 12.2 20.8ZM14.1 19.3C13.6 19.3 13.2 18.9 13.2 18.4C13.2 17.9 13.6 17.5 14.1 17.5C14.6 17.5 15 17.9 15 18.4C15 18.9 14.6 19.3 14.1 19.3Z"
            fill="currentColor"
            opacity="0.58"
          />
        </svg>
      );

    case "fastapi":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="9.25" stroke="currentColor" strokeWidth="1.75" />
          <path
            d="M13 6.2L7.8 13H12L11 17.8L16.2 11H12L13 6.2Z"
            fill="currentColor"
            strokeLinejoin="round"
          />
        </svg>
      );

    case "postgresql":
      return (
        <svg {...shared}>
          <ellipse cx="12" cy="6.2" rx="7.2" ry="2.8" stroke="currentColor" strokeWidth="1.7" />
          <path
            d="M4.8 6.2V17.4C4.8 19 8 20.2 12 20.2C16 20.2 19.2 19 19.2 17.4V6.2"
            stroke="currentColor"
            strokeWidth="1.7"
          />
          <path
            d="M4.8 11.8C4.8 13.4 8 14.6 12 14.6C16 14.6 19.2 13.4 19.2 11.8"
            stroke="currentColor"
            strokeWidth="1.5"
            opacity="0.72"
          />
        </svg>
      );

    case "redis":
      return (
        <svg {...shared}>
          <path
            d="M12 4.2L20.5 8.1L12 12L3.5 8.1L12 4.2Z"
            fill="currentColor"
            opacity="0.92"
          />
          <path
            d="M3.5 12L12 15.9L20.5 12"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M3.5 15.8L12 19.7L20.5 15.8"
            stroke="currentColor"
            strokeWidth="1.8"
            strokeLinecap="round"
            strokeLinejoin="round"
            opacity="0.65"
          />
        </svg>
      );

    case "flutter":
      return (
        <svg {...shared}>
          <path d="M13.5 3.2L4.7 12L7.4 14.7L18.9 3.2H13.5Z" fill="currentColor" opacity="0.72" />
          <path
            d="M13.5 11.1L8.8 15.8L13.5 20.5H18.9L14.2 15.8L18.9 11.1H13.5Z"
            fill="currentColor"
          />
        </svg>
      );

    case "swift":
      return (
        <svg {...shared}>
          <path
            d="M19.8 16.4C17.4 19.4 12.8 20.6 8.3 19C6.4 18.3 4.8 17.2 3.6 15.7C6 16.9 8.7 17.1 11.2 16.3C8.4 14.2 6.3 11.4 5.1 8.1C7.3 10 9.8 11.4 12.6 12.1C10.5 9.8 9.2 7.2 8.7 4.4C11.4 6.9 13.9 9 16.3 10.6C16.9 8.3 16.4 5.7 14.8 3.6C18.8 6.4 20.6 11.3 19 15.3C19.3 15.7 19.6 16.1 19.8 16.4Z"
            fill="currentColor"
          />
        </svg>
      );

    case "kotlin":
      return (
        <svg {...shared}>
          <path d="M4 4H20L12 12L20 20H4V4Z" fill="currentColor" opacity="0.88" />
          <path d="M4 4H12.5L4 12.5V4Z" fill="currentColor" />
        </svg>
      );

    case "pytorch":
      return (
        <svg {...shared}>
          <path
            d="M16.9 7.8C19.2 10.2 19.2 14.1 16.8 16.5C14.3 19 10.3 19 7.8 16.5C5.4 14.1 5.4 10.1 7.8 7.6L12.3 3.1V5.8L9.2 8.9C7.6 10.6 7.6 13.3 9.2 15C10.9 16.7 13.7 16.7 15.4 15C17 13.3 17 10.6 15.4 8.9L16.9 7.8Z"
            fill="currentColor"
          />
          <circle cx="15.1" cy="5.7" r="1.45" fill="currentColor" />
        </svg>
      );

    case "hugging-face":
    case "huggingface":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="8.5" stroke="currentColor" strokeWidth="1.7" />
          <circle cx="9.2" cy="10.2" r="1.15" fill="currentColor" />
          <circle cx="14.8" cy="10.2" r="1.15" fill="currentColor" />
          <path
            d="M8.6 14.2C9.5 15.5 10.7 16.1 12 16.1C13.3 16.1 14.5 15.5 15.4 14.2"
            stroke="currentColor"
            strokeWidth="1.7"
            strokeLinecap="round"
          />
        </svg>
      );

    case "docker":
      return (
        <svg {...shared}>
          <rect x="5" y="9.5" width="2.8" height="2.4" rx="0.5" fill="currentColor" />
          <rect x="8.6" y="9.5" width="2.8" height="2.4" rx="0.5" fill="currentColor" />
          <rect x="12.2" y="9.5" width="2.8" height="2.4" rx="0.5" fill="currentColor" />
          <rect x="8.6" y="6.3" width="2.8" height="2.4" rx="0.5" fill="currentColor" opacity="0.78" />
          <rect x="12.2" y="6.3" width="2.8" height="2.4" rx="0.5" fill="currentColor" opacity="0.78" />
          <path
            d="M3.2 13.2H18.4C19.3 12.2 20.5 12 21.4 12.5C21.1 13.9 20.1 14.8 18.8 15C17.8 17.6 15.1 19 11.4 19C6.8 19 3.6 16.9 3.2 13.2Z"
            fill="currentColor"
          />
        </svg>
      );

    case "cloudflare":
      return (
        <svg {...shared}>
          <path
            d="M17.2 16.8H7.2C5.1 16.8 3.5 15.2 3.5 13.2C3.5 11.4 4.8 9.9 6.5 9.6C7.2 7.4 9.2 5.8 11.7 5.8C14.6 5.8 17 8.1 17.1 11C18.9 11.2 20.4 12.6 20.4 14.4C20.4 15.8 19 16.8 17.2 16.8Z"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinejoin="round"
          />
          <path d="M8.5 13.5H15.5" stroke="currentColor" strokeWidth="1.65" strokeLinecap="round" opacity="0.7" />
        </svg>
      );

    case "github-actions":
    case "githubactions":
      return (
        <svg {...shared}>
          <circle cx="12" cy="12" r="8.6" stroke="currentColor" strokeWidth="1.7" />
          <path d="M10.2 8.7L15.6 12L10.2 15.3V8.7Z" fill="currentColor" />
        </svg>
      );

    case "figma":
      return (
        <svg {...shared}>
          <path
            d="M9.5 3.5H12V8.8H9.5C8 8.8 6.8 7.6 6.8 6.15C6.8 4.7 8 3.5 9.5 3.5Z"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <path
            d="M12 3.5H14.5C16 3.5 17.2 4.7 17.2 6.15C17.2 7.6 16 8.8 14.5 8.8H12V3.5Z"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <path
            d="M9.5 8.8H12V14.1H9.5C8 14.1 6.8 12.9 6.8 11.45C6.8 10 8 8.8 9.5 8.8Z"
            stroke="currentColor"
            strokeWidth="1.65"
          />
          <circle cx="14.6" cy="11.45" r="2.65" stroke="currentColor" strokeWidth="1.65" />
          <path
            d="M9.5 14.1H12V16.75C12 18.2 10.8 19.4 9.4 19.4C8 19.4 6.8 18.2 6.8 16.75C6.8 15.3 8 14.1 9.5 14.1Z"
            stroke="currentColor"
            strokeWidth="1.65"
          />
        </svg>
      );

    default:
      return null;
  }
}

function brandIcon(key: string) {
  const slug = BRAND_ALIAS[key];
  return slug ? BRAND_ICONS[slug] : undefined;
}

/** Perceived lightness 0..1 of a #rrggbb colour. */
function lightness(hex: string) {
  const n = parseInt(hex.slice(1, 7), 16);
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255;
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

const FALLBACK_GLYPHS: Array<[RegExp, typeof Bot]> = [
  [/openai|gpt|birefnet|llm|ai\b|model/i, Bot],
  [/sql|pdo|db|vector|database/i, Database],
  [/smtp|mail/i, Mail],
  [/image|pillow/i, ImageIcon],
  [/serp|search/i, Search],
  [/runpod|server|cloud/i, Server],
  [/video|vdo|cipher/i, PlayCircle],
  [/twig|razor|template/i, FileCode2],
];

function FallbackGlyph({ name, px }: { name: string; px: number }) {
  const Icon = FALLBACK_GLYPHS.find(([re]) => re.test(name))?.[1] ?? Code2;
  return <Icon size={px} strokeWidth={1.8} aria-hidden="true" />;
}

/** Resolves the brand accent colour for a technology (DB override → known preset → lava fallback). */
export function resolveTechnologyBrand(
  technology: Pick<Technology, "name" | "color"> & Partial<Pick<Technology, "slug" | "iconSlug">>,
): string {
  const key = (
    technology.iconSlug ||
    technology.slug ||
    technology.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  ).toLowerCase();
  const preset = TECH_PALETTE[key];
  if (technology.color && HEX.test(technology.color)) return technology.color;
  if (preset) return preset.color;
  const icon = brandIcon(key);
  if (icon) return lightness(icon.h) > 0.82 ? "#6b7280" : icon.h;
  return "#e94e06";
}

/**
 * Brand-tinted technology badge. Uses uploaded media icon when present, crisp inline SVG brand
 * marks for recognized stack technologies, or a category glyph fallback.
 */
export function TechnologyLogo({
  technology,
  size = "md",
  bare = false,
  surface = "light",
  className,
}: {
  technology: Pick<Technology, "name" | "icon" | "color"> & Partial<Pick<Technology, "slug" | "iconSlug">>;
  size?: "sm" | "md" | "lg";
  bare?: boolean;
  surface?: "light" | "dark";
  className?: string;
}) {
  const key = (
    technology.iconSlug ||
    technology.slug ||
    technology.name.toLowerCase().replace(/[^a-z0-9]+/g, "-")
  ).toLowerCase();
  const preset = TECH_PALETTE[key];
  const brand = resolveTechnologyBrand(technology);
  const icon = brandIcon(key);
  const darkTint = preset?.darkColor ?? (lightness(brand) < 0.32 ? "#f4ece6" : brand);

  const box = size === "lg" ? "size-16 rounded-2xl" : size === "sm" ? "size-10 rounded-xl" : "size-14 rounded-2xl";
  const img = size === "lg" ? 36 : size === "sm" ? 21 : 28;
  const mark = icon ? (
    <svg width={img} height={img} viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d={icon.p} />
    </svg>
  ) : (
    renderBrandMark(key, img)
  );

  const isDark = surface === "dark";

  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative grid shrink-0 place-items-center border transition-transform duration-300",
        box,
        className,
      )}
      style={
        isDark
          ? {
              backgroundColor: `color-mix(in oklab, ${darkTint} 16%, rgba(22, 15, 19, 0.92))`,
              borderColor: `color-mix(in oklab, ${darkTint} 38%, rgba(255, 255, 255, 0.14))`,
              color: darkTint,
            }
          : {
              backgroundColor: `color-mix(in oklab, ${brand} ${bare ? "11%" : "10%"}, white)`,
              borderColor: `color-mix(in oklab, ${brand} 24%, transparent)`,
              color: `color-mix(in oklab, ${brand} 72%, var(--ink-900))`,
            }
      }
    >
      {technology.icon ? (
        <Image
          src={technology.icon.url}
          alt=""
          width={img}
          height={img}
          sizes={`${img}px`}
          className="object-contain"
          style={{ width: img, height: img }}
        />
      ) : mark ? (
        mark
      ) : (
        <FallbackGlyph name={`${key} ${technology.name}`} px={img - 2} />
      )}
      <span
        className="absolute end-1.5 top-1.5 size-1.5 rounded-full opacity-80"
        style={{ backgroundColor: isDark ? darkTint : brand }}
      />
    </span>
  );
}

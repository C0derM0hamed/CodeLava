import { Geist, JetBrains_Mono, IBM_Plex_Sans_Arabic, Poppins, Alexandria } from "next/font/google";
import "./font-system.css";

/**
 * Type system — one family per role per script:
 *   display  Poppins (Latin) · Alexandria (Arabic)   — headings, hero, cards
 *   body     Geist (Latin)   · IBM Plex Sans Arabic  — paragraphs, UI
 *   code     JetBrains Mono
 * The legacy `--font-display-*` variables are aliased to the display families in
 * `font-system.css`, so every heading on the site resolves to the same faces.
 * Both Latin body & display faces preload cleanly to prevent LCP swap shifts.
 */
export const bodyLatin = Geist({ subsets: ["latin"], variable: "--font-body-latin", display: "swap" });
export const code = JetBrains_Mono({ subsets: ["latin"], variable: "--font-code", display: "swap", preload: false });
export const bodyArabic = IBM_Plex_Sans_Arabic({
  subsets: ["arabic"],
  variable: "--font-body-arabic",
  display: "swap",
  weight: ["400", "500", "600", "700"],
  preload: false,
});
export const heroDisplayLatin = Poppins({
  subsets: ["latin"],
  variable: "--font-hero-latin",
  display: "swap",
  weight: ["500", "600", "700"],
  style: ["normal"],
});
// Arabic subset only (Latin glyphs fall through to Poppins in the display stack). Preloaded so the
// Arabic hero headline does not reflow when the face arrives late on slow mobile networks.
export const heroDisplayArabic = Alexandria({
  subsets: ["arabic"],
  variable: "--font-hero-arabic",
  display: "swap",
});

/** Apply on <html>. */
export const fontVariables = [bodyLatin, code, bodyArabic, heroDisplayLatin, heroDisplayArabic]
  .map((f) => f.variable)
  .join(" ");

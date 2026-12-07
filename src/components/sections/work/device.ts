import type { MediaView } from "@/server/queries";

export type DeviceKind = "phone" | "desktop";

type Categorized = { category?: { slug: string } | null };

export function deviceFor(project: Categorized): DeviceKind {
  return project.category?.slug === "mobile" ? "phone" : "desktop";
}

const isPortrait = (m: Pick<MediaView, "width" | "height">) =>
  !!m.width && !!m.height && m.height > m.width * 1.15;

/** Screens that fit the device: portrait shots for phones, landscape for desktops (falls back to all). */
export function screensFor<T extends Pick<MediaView, "width" | "height">>(media: T[], device: DeviceKind): T[] {
  const fit = media.filter((m) => (device === "phone" ? isPortrait(m) : !isPortrait(m)));
  return fit.length > 0 ? fit : media;
}

/** Height / width of a phone screenshot (clamped so odd uploads still look like a phone). */
export function screenRatio(m: Pick<MediaView, "width" | "height">): number {
  if (!m.width || !m.height) return 2.1667;
  return Math.min(2.4, Math.max(1.6, m.height / m.width));
}

/** Full-device captures (≈19.5:9) already carry the status bar, so the island sits over it, not over the UI. */
export const hasStatusBar = (m: Pick<MediaView, "width" | "height">) => screenRatio(m) >= 2.1;

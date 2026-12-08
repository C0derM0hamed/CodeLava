"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

const CodeSurfer = dynamic(() => import("@/experience/companion/CodeSurfer").then((m) => m.CodeSurfer), { ssr: false });
const FlameCursor = dynamic(() => import("@/experience/cursor/FlameCursor").then((m) => m.FlameCursor), { ssr: false });

/** Mouse-driven desktops only: phones and tablets never download the mascot or cursor code/art. */
const DESKTOP_QUERY = "(pointer: fine) and (hover: hover) and (min-width: 640px)";

export interface DesktopExtrasProps {
  locale: string;
}

/**
 * The companion mascot and flame cursor are decorative. They are skipped on touch devices
 * (they pulled readers' eyes away from content) and on desktop they load only after the page
 * is idle, so they never compete with the first paint.
 */
export function DesktopExtras({ locale }: DesktopExtrasProps) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia(DESKTOP_QUERY);
    let idleId: number | undefined;
    let timer: number | undefined;
    let armed = false;
    const go = () => setReady(true);
    const schedule = () => {
      if (typeof window.requestIdleCallback === "function") idleId = window.requestIdleCallback(go, { timeout: 2500 });
      else timer = setTimeout(go, 1200) as unknown as number;
    };
    const arm = () => {
      if (!mq.matches || armed) return;
      armed = true;
      if (document.readyState === "complete") schedule();
      else window.addEventListener("load", schedule, { once: true });
    };
    arm();
    mq.addEventListener("change", arm);
    return () => {
      mq.removeEventListener("change", arm);
      window.removeEventListener("load", schedule);
      if (idleId !== undefined) window.cancelIdleCallback(idleId);
      if (timer !== undefined) window.clearTimeout(timer);
    };
  }, []);

  if (!ready) return null;
  return (
    <>
      <CodeSurfer locale={locale} />
      <FlameCursor viewLabelEn="View" viewLabelAr="عرض" />
    </>
  );
}

"use client";

import { useEffect } from "react";

/**
 * Drives the process band interactions:
 * - pointer spotlight on the band and on each card border (--mx/--my, --cx/--cy)
 * - scroll-filled lava conduit (--fill 0..1) and lit cards (.is-lit)
 */
export function ProcessBandFx({ targetId }: { targetId: string }) {
  useEffect(() => {
    const band = document.getElementById(targetId);
    if (!band) return;
    const stage = band.querySelector<HTMLElement>(".hs-proc-stage");
    const cards = Array.from(band.querySelectorAll<HTMLElement>(".hs-proc-card"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;

    const onMove = (e: PointerEvent) => {
      const r = band.getBoundingClientRect();
      band.style.setProperty("--mx", `${e.clientX - r.left}px`);
      band.style.setProperty("--my", `${e.clientY - r.top}px`);
      band.classList.add("is-pointer");
      for (const c of cards) {
        const cr = c.getBoundingClientRect();
        c.style.setProperty("--cx", `${e.clientX - cr.left}px`);
        c.style.setProperty("--cy", `${e.clientY - cr.top}px`);
      }
    };
    const onLeave = () => band.classList.remove("is-pointer");

    const update = () => {
      raf = 0;
      if (!stage) return;
      const vh = window.innerHeight;
      const r = stage.getBoundingClientRect();
      const fill = reduce ? 1 : Math.min(1, Math.max(0, (vh * 0.8 - r.top) / (r.height + vh * 0.25)));
      stage.style.setProperty("--fill", fill.toFixed(3));
      for (const c of cards) {
        const cr = c.getBoundingClientRect();
        c.classList.toggle("is-lit", reduce || cr.top + cr.height * 0.4 < vh * 0.72);
      }
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    band.addEventListener("pointermove", onMove);
    band.addEventListener("pointerleave", onLeave);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    update();
    return () => {
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("pointerleave", onLeave);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
      if (raf) cancelAnimationFrame(raf);
    };
  }, [targetId]);

  return null;
}

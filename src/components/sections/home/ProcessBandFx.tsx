"use client";

import { useEffect } from "react";

interface CachedCard {
  el: HTMLElement;
  left: number;
  topDoc: number;
  width: number;
  height: number;
}

/**
 * Drives the process band animations with ZERO forced synchronous reflow:
 * - scroll-filled lava conduit (--fill 0..1) and lit cards (.is-lit)
 * - pointer spotlight (--mx/--my on band and --cx/--cy per card) using ResizeObserver-cached geometry
 */
export function ProcessBandFx({ targetId }: { targetId: string }) {
  useEffect(() => {
    const band = document.getElementById(targetId);
    if (!band) return;
    const stage = band.querySelector<HTMLElement>(".hs-proc-stage");
    if (!stage) return;
    const cards = Array.from(band.querySelectorAll<HTMLElement>(".hs-proc-card"));
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const finePointer = window.matchMedia("(pointer: fine) and (hover: hover)").matches;

    let raf = 0;
    let pointerRaf = 0;
    let pointerX = 0;
    let pointerY = 0;
    let bandLeft = 0;
    let bandTopDoc = 0;
    let stageTop = 0;
    let stageHeight = 1;
    let vh = window.innerHeight || 900;
    let cardRects: CachedCard[] = [];
    let lastFill = "";
    const litStates = new Array<boolean>(cards.length).fill(false);

    const update = () => {
      raf = 0;
      const sy = window.scrollY;
      const fillNum = reduce
        ? 1
        : Math.min(1, Math.max(0, (vh * 0.8 - (stageTop - sy)) / (stageHeight + vh * 0.25)));
      const fillStr = fillNum.toFixed(2);
      if (fillStr !== lastFill) {
        lastFill = fillStr;
        stage.style.setProperty("--fill", fillStr);
      }
      const thresholdY = sy + vh * 0.78;
      for (let i = 0; i < cardRects.length; i++) {
        const triggerY = cardRects[i].topDoc + cardRects[i].height * 0.35;
        const lit = reduce || triggerY < thresholdY;
        if (lit !== litStates[i]) {
          litStates[i] = lit;
          cardRects[i].el.classList.toggle("is-lit", lit);
        }
      }
    };

    const paintSpotlight = () => {
      pointerRaf = 0;
      const sy = window.scrollY;
      band.style.setProperty("--mx", `${(pointerX - bandLeft).toFixed(1)}px`);
      band.style.setProperty("--my", `${(pointerY + sy - bandTopDoc).toFixed(1)}px`);
      band.classList.add("is-pointer");
      for (let i = 0; i < cardRects.length; i++) {
        const c = cardRects[i];
        c.el.style.setProperty("--cx", `${(pointerX - c.left).toFixed(1)}px`);
        c.el.style.setProperty("--cy", `${(pointerY + sy - c.topDoc).toFixed(1)}px`);
      }
    };

    const measure = () => {
      const sy = window.scrollY;
      vh = window.innerHeight || 900;
      const br = band.getBoundingClientRect();
      bandLeft = br.left;
      bandTopDoc = br.top + sy;
      const r = stage.getBoundingClientRect();
      stageTop = r.top + sy;
      stageHeight = Math.max(1, r.height);
      cardRects = cards.map((el) => {
        const cr = el.getBoundingClientRect();
        return {
          el,
          left: cr.left,
          topDoc: cr.top + sy,
          width: cr.width,
          height: cr.height,
        };
      });
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };

    const onMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!pointerRaf) pointerRaf = requestAnimationFrame(paintSpotlight);
    };

    const onEnter = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      measure();
      pointerX = e.clientX;
      pointerY = e.clientY;
      if (!pointerRaf) pointerRaf = requestAnimationFrame(paintSpotlight);
    };

    const onLeave = () => {
      if (pointerRaf) {
        cancelAnimationFrame(pointerRaf);
        pointerRaf = 0;
      }
      band.classList.remove("is-pointer");
    };

    const ro = new ResizeObserver(measure);
    ro.observe(stage);
    ro.observe(document.documentElement);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure, { passive: true });
    if (finePointer && !reduce) {
      band.addEventListener("pointerenter", onEnter, { passive: true });
      band.addEventListener("pointermove", onMove, { passive: true });
      band.addEventListener("pointerleave", onLeave, { passive: true });
    }
    measure();

    return () => {
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", measure);
      band.removeEventListener("pointerenter", onEnter);
      band.removeEventListener("pointermove", onMove);
      band.removeEventListener("pointerleave", onLeave);
      if (raf) cancelAnimationFrame(raf);
      if (pointerRaf) cancelAnimationFrame(pointerRaf);
    };
  }, [targetId]);

  return null;
}

"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import type Lenis from "lenis";

export interface SmoothScrollContextValue {
  lenis: Lenis | null;
  isActive: boolean;
  scrollTo: (
    target: string | number | HTMLElement,
    options?: { offset?: number; immediate?: boolean; duration?: number },
  ) => void;
  stop: () => void;
  start: () => void;
}

const SmoothScrollContext = createContext<SmoothScrollContextValue>({
  lenis: null,
  isActive: false,
  scrollTo: (target, options) => {
    if (typeof window === "undefined") return;
    const behavior: ScrollBehavior = options?.immediate ? "auto" : "smooth";
    if (typeof target === "number") {
      window.scrollTo({ top: target + (options?.offset ?? 0), behavior });
    } else if (typeof target === "string") {
      const el = document.querySelector(target);
      if (el) {
        const top = el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
        window.scrollTo({ top, behavior });
      }
    } else {
      const top = target.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
      window.scrollTo({ top, behavior });
    }
  },
  stop: () => {},
  start: () => {},
});

export interface SmoothScrollProviderProps {
  children: ReactNode;
  disabled?: boolean;
  lerp?: number;
}

/**
 * Lightweight Lenis-only smooth wheel scrolling on fine-pointer desktops
 * (zero GSAP / ScrollTrigger coupling, autoRaf internal loop, native touch on mobile).
 */
export function SmoothScrollProvider({
  children,
  disabled = false,
  lerp = 0.1,
}: SmoothScrollProviderProps) {
  const lenisRef = useRef<Lenis | null>(null);
  const [lenisInstance, setLenisInstance] = useState<Lenis | null>(null);

  useEffect(() => {
    if (disabled || typeof window === "undefined") return;
    const mqFine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (!mqFine.matches || mqReduced.matches) return;

    let cancelled = false;
    let active: Lenis | null = null;
    let LenisCtor: typeof import("lenis").default | null = null;

    const teardown = () => {
      if (active) {
        active.destroy();
        active = null;
      }
      lenisRef.current = null;
      setLenisInstance(null);
    };

    const sync = () => {
      if (!LenisCtor || cancelled) return;
      if (!mqFine.matches || mqReduced.matches) {
        teardown();
        return;
      }
      if (active) return;
      active = new LenisCtor({
        lerp,
        smoothWheel: true,
        wheelMultiplier: 1,
        autoRaf: true,
      });
      lenisRef.current = active;
      setLenisInstance(active);
    };

    const boot = () => {
      void import("lenis").then((mod) => {
        if (cancelled) return;
        LenisCtor = mod.default;
        sync();
      });
    };

    const hasIdle = typeof window.requestIdleCallback === "function";
    const idleId = hasIdle
      ? window.requestIdleCallback(boot, { timeout: 1200 })
      : window.setTimeout(boot, 180);

    mqFine.addEventListener("change", sync);
    mqReduced.addEventListener("change", sync);

    return () => {
      cancelled = true;
      if (hasIdle) window.cancelIdleCallback(idleId);
      else window.clearTimeout(idleId);
      mqFine.removeEventListener("change", sync);
      mqReduced.removeEventListener("change", sync);
      teardown();
    };
  }, [disabled, lerp]);

  const scrollTo = useCallback(
    (
      target: string | number | HTMLElement,
      options?: { offset?: number; immediate?: boolean; duration?: number },
    ) => {
      const instance = lenisRef.current;
      if (instance) {
        instance.scrollTo(target, {
          offset: options?.offset ?? 0,
          immediate: options?.immediate ?? false,
          duration: options?.duration,
        });
        return;
      }

      if (typeof window === "undefined") return;
      const behavior: ScrollBehavior = options?.immediate ? "auto" : "smooth";
      if (typeof target === "number") {
        window.scrollTo({ top: target + (options?.offset ?? 0), behavior });
      } else if (typeof target === "string") {
        const el = document.querySelector(target);
        if (el) {
          const top = el.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
          window.scrollTo({ top, behavior });
        }
      } else {
        const top = target.getBoundingClientRect().top + window.scrollY + (options?.offset ?? 0);
        window.scrollTo({ top, behavior });
      }
    },
    [],
  );

  const stop = useCallback(() => {
    lenisRef.current?.stop();
  }, []);

  const start = useCallback(() => {
    lenisRef.current?.start();
  }, []);

  const value = useMemo<SmoothScrollContextValue>(
    () => ({
      lenis: lenisInstance,
      isActive: lenisInstance !== null,
      scrollTo,
      stop,
      start,
    }),
    [lenisInstance, scrollTo, stop, start],
  );

  return <SmoothScrollContext.Provider value={value}>{children}</SmoothScrollContext.Provider>;
}

export function useSmoothScroll() {
  return useContext(SmoothScrollContext);
}

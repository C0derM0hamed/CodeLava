"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { usePathname } from "@/i18n/navigation";
import "./route-progress.css";

export interface PageTransitionProps {
  children: ReactNode;
}

type Phase = "idle" | "loading" | "done";

/**
 * Route progress cue. Starts the instant an internal link is clicked (so slow networks get
 * immediate feedback instead of a dead click), creeps while the next page loads, then completes
 * and fades once the route changes. Never affects the first paint.
 */
export function PageTransition({ children }: PageTransitionProps) {
  const pathname = usePathname();
  const [phase, setPhase] = useState<Phase>("idle");
  const [runId, setRunId] = useState(0);
  const isFirstRender = useRef(true);
  const loadingRef = useRef(false);

  // Start on internal link clicks.
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = (e.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!a || a.target && a.target !== "_self" || a.hasAttribute("download")) return;
      let url: URL;
      try {
        url = new URL(a.href, location.href);
      } catch {
        return;
      }
      if (url.origin !== location.origin) return;
      if (url.pathname === location.pathname) return; // hash / same-page links
      loadingRef.current = true;
      setRunId((n) => n + 1);
      setPhase("loading");
    };
    document.addEventListener("click", onClick, { capture: true });
    return () => document.removeEventListener("click", onClick, { capture: true });
  }, []);

  // Complete on route change.
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }
    if (!loadingRef.current) setRunId((n) => n + 1);
    loadingRef.current = false;
    setPhase("done");
    const t = window.setTimeout(() => setPhase("idle"), 520);
    return () => window.clearTimeout(t);
  }, [pathname]);

  // Safety: never leave a bar stuck (e.g. navigation cancelled).
  useEffect(() => {
    if (phase !== "loading") return;
    const t = window.setTimeout(() => {
      loadingRef.current = false;
      setPhase("idle");
    }, 12000);
    return () => window.clearTimeout(t);
  }, [phase, runId]);

  return (
    <>
      {phase !== "idle" ? (
        <div
          key={runId}
          aria-hidden="true"
          className="cl-route-progress pointer-events-none fixed inset-x-0 top-0 z-[var(--z-transition)] h-[3px]"
          data-phase={phase}
        >
          <div className="cl-route-progress__bar" />
        </div>
      ) : null}
      {children}
    </>
  );
}

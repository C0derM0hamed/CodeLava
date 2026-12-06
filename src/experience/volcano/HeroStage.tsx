"use client";

import { useCallback, useEffect, useId, useRef, type ReactNode } from "react";
import { HeroVolcano } from "./HeroVolcano";

import { useVolcanoSound, VolcanoSoundToggle, type VolcanoSoundLabels } from "./sound";

type Props = { locale: "en" | "ar"; children: ReactNode; className?: string; titleId?: string; soundLabels?: VolcanoSoundLabels };

function smoothstep(edge0: number, edge1: number, x: number): number {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

function clamp01(value: number): number {
  return Math.max(0, Math.min(1, value));
}

const HERO_SCROLL_PROPS = [
  "--hero-t-eyebrow",
  "--hero-t-line1",
  "--hero-t-line2",
  "--hero-t-lead",
  "--hero-t-cta",
  "--hero-return-rule",
  "--hero-return-p",
  "--hero-return-cta",
] as const;

export function HeroStage({ locale, children, className, titleId, soundLabels }: Props) {
  const stageRef = useRef<HTMLElement>(null);
  const copyRef = useRef<HTMLDivElement>(null);
  const reducedMotionRef = useRef(false);
  const lastStateRef = useRef({
    eyebrow: -1,
    line1: -1,
    line2: -1,
    lead: -1,
    cta: -1,
    returnRule: -1,
    returnP: -1,
    returnCta: -1,
    phaseAHidden: false,
    phaseBVisible: false,
  });
  const sound = useVolcanoSound({ stageRef });
  const { setProgress } = sound;
  const after = useId();
  const ar = locale === "ar";
  const phases = ar
    ? ["سكون", "اشتعال", "ثوران", "تدفّق الكود", "الهوية"]
    : ["Stillness", "Ignition", "Eruption", "Code Flow", "Identity"];

  useEffect(() => {
    const resetCopy = () => {
      const copyEl = copyRef.current;
      if (copyEl) {
        for (const prop of HERO_SCROLL_PROPS) copyEl.style.removeProperty(prop);
        const phaseA = copyEl.querySelector<HTMLElement>('[data-hero-phase="a"]');
        const phaseACta = copyEl.querySelector<HTMLElement>(
          '[data-hero-phase="a"] .hero-scroll-layer--cta',
        );
        const phaseB = copyEl.querySelector<HTMLElement>('[data-hero-phase="b"]');
        const phaseBCta = copyEl.querySelector<HTMLElement>(
          '[data-hero-phase="b"] .hero-return-actions',
        );
        if (phaseA) {
          phaseA.inert = false;
          delete phaseA.dataset.heroHidden;
        }
        if (phaseACta) {
          phaseACta.inert = false;
        }
        if (phaseB) {
          phaseB.inert = true;
          phaseB.dataset.heroHidden = "true";
        }
        if (phaseBCta) {
          phaseBCta.inert = true;
        }
      }
      lastStateRef.current = {
        eyebrow: -1,
        line1: -1,
        line2: -1,
        lead: -1,
        cta: -1,
        returnRule: -1,
        returnP: -1,
        returnCta: -1,
        phaseAHidden: false,
        phaseBVisible: false,
      };
    };

    const query =
      typeof window.matchMedia === "function"
        ? window.matchMedia("(prefers-reduced-motion: reduce)")
        : null;

    const syncMotion = () => {
      reducedMotionRef.current = Boolean(query?.matches);
      if (reducedMotionRef.current) resetCopy();
    };

    syncMotion();
    query?.addEventListener("change", syncMotion);
    return () => {
      query?.removeEventListener("change", syncMotion);
      resetCopy();
    };
  }, []);

  const handleProgress = useCallback(
    (p: number) => {
      setProgress(p);
      const copyEl = copyRef.current;
      if (!copyEl || reducedMotionRef.current) return;

      // Phase A: gentle drift & fade as the volcano erupts.
      const eyebrow = Math.round(smoothstep(0.10, 0.42, p) * 1000) / 1000;
      const line1 = Math.round(smoothstep(0.14, 0.48, p) * 1000) / 1000;
      const line2 = Math.round(smoothstep(0.18, 0.52, p) * 1000) / 1000;
      const lead = Math.round(smoothstep(0.14, 0.46, p) * 1000) / 1000;
      const cta = Math.round(smoothstep(0.10, 0.44, p) * 1000) / 1000;

      // Phase B: cohesive closing statement revealed alongside the CodeLava identity morph.
      const returnRule = Math.round(smoothstep(0.72, 0.84, p) * 1000) / 1000;
      const returnP = Math.round(smoothstep(0.74, 0.92, p) * 1000) / 1000;
      const returnCta = Math.round(smoothstep(0.82, 0.96, p) * 1000) / 1000;

      const prev = lastStateRef.current;
      if (prev.eyebrow !== eyebrow) {
        copyEl.style.setProperty("--hero-t-eyebrow", eyebrow.toFixed(3));
        prev.eyebrow = eyebrow;
      }
      if (prev.line1 !== line1) {
        copyEl.style.setProperty("--hero-t-line1", line1.toFixed(3));
        prev.line1 = line1;
      }
      if (prev.line2 !== line2) {
        copyEl.style.setProperty("--hero-t-line2", line2.toFixed(3));
        prev.line2 = line2;
      }
      if (prev.lead !== lead) {
        copyEl.style.setProperty("--hero-t-lead", lead.toFixed(3));
        prev.lead = lead;
      }
      if (prev.cta !== cta) {
        copyEl.style.setProperty("--hero-t-cta", cta.toFixed(3));
        prev.cta = cta;
      }
      if (prev.returnRule !== returnRule) {
        copyEl.style.setProperty("--hero-return-rule", returnRule.toFixed(3));
        prev.returnRule = returnRule;
      }
      if (prev.returnP !== returnP) {
        copyEl.style.setProperty("--hero-return-p", returnP.toFixed(3));
        prev.returnP = returnP;
      }
      if (prev.returnCta !== returnCta) {
        copyEl.style.setProperty("--hero-return-cta", returnCta.toFixed(3));
        prev.returnCta = returnCta;
      }

      const phaseAHidden = cta >= 0.85;
      if (prev.phaseAHidden !== phaseAHidden) {
        prev.phaseAHidden = phaseAHidden;
        const phaseA = copyEl.querySelector<HTMLElement>('[data-hero-phase="a"]');
        const phaseACta = copyEl.querySelector<HTMLElement>(
          '[data-hero-phase="a"] .hero-scroll-layer--cta',
        );
        if (phaseA) {
          phaseA.inert = phaseAHidden;
          if (phaseAHidden) {
            phaseA.dataset.heroHidden = "true";
          } else {
            delete phaseA.dataset.heroHidden;
          }
        }
        if (phaseACta) {
          phaseACta.inert = phaseAHidden;
        }
      }

      const phaseBVisible = clamp01(returnRule) > 0.04;
      if (prev.phaseBVisible !== phaseBVisible) {
        prev.phaseBVisible = phaseBVisible;
        const phaseB = copyEl.querySelector<HTMLElement>('[data-hero-phase="b"]');
        const phaseBCta = copyEl.querySelector<HTMLElement>(
          '[data-hero-phase="b"] .hero-return-actions',
        );
        if (phaseB) {
          phaseB.inert = !phaseBVisible;
          if (phaseBVisible) {
            delete phaseB.dataset.heroHidden;
          } else {
            phaseB.dataset.heroHidden = "true";
          }
        }
        if (phaseBCta) {
          phaseBCta.inert = !phaseBVisible;
        }
      }
    },
    [setProgress],
  );

  return (
    <>
      <section
        ref={stageRef}
        data-daylight-stage=""
        data-hero-dark="true"
        data-surface="dark"
        className={["dl-stage surface-dark", className].filter(Boolean).join(" ")}
        dir={ar ? "rtl" : "ltr"}
        lang={locale}
        aria-labelledby={titleId || undefined}
        aria-label={titleId ? undefined : ar ? "مقدمة" : "Introduction"}
      >
        <div className="dl-pin">
          <a className="dl-skip" href={"#" + after}>
            {ar ? "تخطّ المشهد" : "Skip the animation"}
          </a>

          {/* Scroll-scrubbed frames from the supplied volcano film */}
          <HeroVolcano locale={locale} onProgress={handleProgress} />
          {/* Phones: static poster with rising CSS embers (no engine) */}
          <div className="dl-embers" aria-hidden="true">
            {Array.from({ length: 16 }, (_, i) => (
              <i key={i} />
            ))}
          </div>
          <VolcanoSoundToggle sound={sound} labels={soundLabels} tone="dark" />

          {/* Cinematic readability & framing scrims */}
          <div className="dl-scrim" aria-hidden="true" />

          {/* Hero copy directly overlaid on the full-bleed volcano */}
          <div className="dl-overlay">
            <div className="container-lava dl-copy-grid">
              <div ref={copyRef} className="dl-copy">{children}</div>
            </div>
          </div>

          {/* Bottom scroll progress rail & volcanic phase indicator */}
          <div className="dl-cue" aria-hidden="true">
            <div className="container-lava dl-cue-inner">
              <div className="dl-cue-left">
                <span className="dl-mouse">
                  <i />
                </span>
                <span className="dl-cue-label">{ar ? "مرّر لإشعال البركان" : "Scroll to erupt"}</span>
              </div>

              <div className="dl-cue-right">
                <span className="dl-phases">
                  {phases.map((label, idx) => (
                    <span key={label} data-dl-phase={idx} data-active={idx === 0 ? "true" : "false"}>
                      {label}
                    </span>
                  ))}
                </span>
                <span className="dl-track">
                  <i />
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <div id={after} tabIndex={-1} className="dl-end" />
    </>
  );
}

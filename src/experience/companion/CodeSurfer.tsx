"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback, useEffect, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { CodeSurferArt, type RigPartName } from "./CodeSurferArt";
import "./code-surfer.css";

export interface CodeSurferProps {
  locale: string;
}

type BeatKey =
  | "hero"
  | "services"
  | "work"
  | "process"
  | "technologies"
  | "proof"
  | "about"
  | "insights"
  | "faq"
  | "cta"
  | "footer";

type MotionMode =
  | "entrance"
  | "cruise"
  | "assist"
  | "grabbed"
  | "airborne"
  | "resting"
  | "tumble"
  | "fallen"
  | "returning";

type TrickKind =
  | "none"
  | "flip"
  | "manual"
  | "winkSalute"
  | "doubleRoll"
  | "meteorBoost"
  | "dizzySpin"
  | "supernova"
  | "wobble6"
  | "wobble7";

const DISMISS_STORAGE_KEY = "codelava:surfer-dismissed";
const VIEWBOX_MIN_X = 6;
const VIEWBOX_MIN_Y = 2;
const VIEWBOX_SIZE = 216;
const RIG_EDGE_INSET = 12;

function getRigSizeForWidth(vw: number): number {
  if (vw < 640) return 84;
  if (vw < 1024) return 108;
  return 136;
}

const INTERACTIVE_HOVER_SELECTOR =
  'a, button, [role="button"], [role="tab"], summary, [data-hot="1"], article, .home-svc-card, .home-services-cta, .service-card, .hs-card, .hs-about-value, .hs-stat-card, .hs-proof-card, .hs-tech-tile, .hs-blog-card, [class*="step"], [class*="card"], h1, h2';

const APPROACHABLE_TARGET_SELECTOR =
  '.hero-actions a, .hero-actions button, .home-svc-card, .home-services-cta, .service-card, .hs-about-value, .hs-stat-card, .hs-proof-card, .hs-tech-tile, .hs-blog-card, [data-cta-banner-shell] a, .hs-cta-banner a, #home-process [class*="card"], #home-process article, #home-process li, h1, h2';

const FORM_FIELD_SELECTOR =
  'input:not([type="hidden"]):not([tabindex="-1"]), textarea, select, form button[type="button"][aria-pressed], form [role="radio"], form [role="checkbox"]';

const WHISPER_COPY: Record<BeatKey, { en: string; ar: string }> = {
  hero: { en: "Straight from the volcano! Click or grab me!", ar: "جيتلك من البركان! اضغط عليّ أو امسكني!" },
  services: { en: "Hover any service — I'll fly over to point", ar: "اقف على أي خدمة وهقرّب أشاور لك عليها" },
  work: { en: "Real shipped products right here", ar: "أعمالنا المنفذة على أرض الواقع" },
  process: { en: "4 clear phases to launch", ar: "4 مراحل واضحة من الفكرة للإطلاق" },
  technologies: { en: "Hover any tech badge!", ar: "اقف على أي تقنية وهعرّفك عليها!" },
  proof: { en: "Trusted founder reviews", ar: "آراء وتجارب عملائنا" },
  about: { en: "Inside the CodeLava studio", ar: "عن استوديو CodeLava" },
  insights: { en: "Engineering field notes", ar: "مقالات وملاحظات تقنية" },
  faq: { en: "Got a quick question?", ar: "إجابات سريعة لأي استفسار" },
  cta: { en: "Click here to start your build!", ar: "اضغط هنا لنبدأ مشروعك الآن!" },
  footer: { en: "Grab a quote anytime", ar: "اطلب عرض سعر في أي وقت" },
};

function clamp(v: number, lo: number, hi: number): number {
  return v < lo ? lo : v > hi ? hi : v;
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function shorten(text: string, maxLen = 28): string {
  const clean = text.replace(/\s+/g, " ").trim();
  if (clean.length <= maxLen) return clean;
  return `${clean.slice(0, maxLen - 1).trimEnd()}…`;
}

function detectBeatKey(el: Element): BeatKey {
  if (el.tagName === "FOOTER") return "footer";
  if (el.matches("[data-cta-banner-shell], .hs-cta-banner")) return "cta";
  if (el.matches(".dl-stage, .hero-volcano-stage")) return "hero";
  const id = (el.id || "").toLowerCase();
  const labelled = (el.getAttribute("aria-labelledby") || "").toLowerCase();
  const sig = `${id} ${labelled}`;
  if (sig.includes("service")) return "services";
  if (sig.includes("work") || sig.includes("project")) return "work";
  if (sig.includes("process")) return "process";
  if (sig.includes("tech")) return "technologies";
  if (sig.includes("proof") || sig.includes("testimonial")) return "proof";
  if (sig.includes("about")) return "about";
  if (sig.includes("insight") || sig.includes("blog")) return "insights";
  if (sig.includes("faq")) return "faq";
  if (sig.includes("cta")) return "cta";
  return "services";
}

function describeFormField(
  el: HTMLElement,
  isAr: boolean,
): { text: string; isSecret: boolean } {
  const name = (el.getAttribute("name") || el.id || "").toLowerCase();
  const type = (el.getAttribute("type") || "").toLowerCase();
  if (type === "password") {
    return {
      isSecret: true,
      text: isAr ? "بيانات سرية — مش هبص يا عم!" : "Secret password — looking away!",
    };
  }
  if (name.includes("email") || type === "email") {
    return {
      isSecret: false,
      text: isAr ? "اكتب إيميلك هنا عشان نردّ عليك بسرعة" : "Drop your email so we can reply fast",
    };
  }
  if (name.includes("phone") || name.includes("whatsapp") || type === "tel") {
    return {
      isSecret: false,
      text: isAr ? "رقم تليفونك أو واتساب للتواصل المباشر" : "Phone or WhatsApp for quick reach",
    };
  }
  if (name.includes("name") && !name.includes("company")) {
    return {
      isSecret: false,
      text: isAr ? "اكتب اسمك هنا — تشرفنا بك!" : "Pop your name right here!",
    };
  }
  if (name.includes("company")) {
    return {
      isSecret: false,
      text: isAr ? "اسم شركتك أو مشروعك (اختياري)" : "Company or project name (optional)",
    };
  }
  if (name.includes("budget")) {
    return {
      isSecret: false,
      text: isAr ? "الميزانية بتساعدنا نقترح أنسب معمارية" : "Budget helps us shape the smartest scope",
    };
  }
  if (name.includes("timeline")) {
    return {
      isSecret: false,
      text: isAr ? "حابب تطلق المشروع في قد إيه؟" : "When are you aiming to launch?",
    };
  }
  if (name.includes("country")) {
    return {
      isSecret: false,
      text: isAr ? "اختر بلدك لتحديد التوقيت والعملة" : "Select your country & currency",
    };
  }
  if (name.includes("message") || name.includes("goals") || el.tagName === "TEXTAREA") {
    return {
      isSecret: false,
      text: isAr ? "احكي لي فكرتك بالتفصيل — أنا متابعك!" : "Tell me all about your idea — listening!",
    };
  }
  if (name.includes("service")) {
    return {
      isSecret: false,
      text: isAr ? "اختر الخدمات اللي تناسب مشروعك!" : "Pick the services your project needs!",
    };
  }
  if (name.includes("consent") || type === "checkbox") {
    return {
      isSecret: false,
      text: isAr ? "اضغط هنا للموافقة ونكمل!" : "Check here to confirm and proceed!",
    };
  }
  if (el.tagName === "BUTTON" && el.hasAttribute("aria-pressed")) {
    return {
      isSecret: false,
      text: isAr ? "اختيار ذكي — كمّل تحديد احتياجاتك!" : "Great choice — pick what fits your project!",
    };
  }
  return {
    isSecret: false,
    text: isAr ? "اكتب بياناتك هنا، أنا متابعك من فوق!" : "Type away — hovering cleanly right above!",
  };
}

function describeHoveredTarget(
  target: Element,
  isAr: boolean,
): { key: string; text: string; cta?: boolean } | null {
  if (target.closest(".cs-layer")) return null;

  const wa = target.closest(".wa-fab");
  if (wa) {
    return {
      key: "wa-fab",
      text: isAr ? "اضغط هنا لمراسلتنا على واتساب فوراً!" : "Click here for instant WhatsApp chat!",
    };
  }

  const soundBtn = target.closest('.volcano-sound-toggle, [aria-label*="Sound"], [aria-label*="صوت"]');
  if (soundBtn) {
    return {
      key: "sound-btn",
      text: isAr ? "اضغط هنا عشان تسمع صوت البركان!" : "Click here for ambient volcano sound!",
    };
  }

  const heroAction = target.closest(".hero-actions a, .hero-actions button");
  if (heroAction) {
    const href = (heroAction.getAttribute("href") || "").toLowerCase();
    if (href.includes("quote")) {
      return {
        key: "hero-quote",
        text: isAr ? "اضغط هنا عشان تبدأ مشروعك معانا!" : "Click here to kick off your project!",
        cta: true,
      };
    }
    return {
      key: "hero-work",
      text: isAr ? "اضغط هنا وشوف أعمالنا الحقيقية!" : "Click here to see live shipped projects!",
    };
  }

  const navLink = target.closest("header a, header button");
  if (navLink) {
    const href = (navLink.getAttribute("href") || "").toLowerCase();
    if (navLink.closest(".logo, [aria-label*='CodeLava']") || href.endsWith("/en") || href.endsWith("/ar")) {
      return {
        key: "brand-logo",
        text: isAr ? "شعار CodeLava: طاقة البركان + كود هندسي" : "CodeLava: volcano drive + clean engineering",
      };
    }
    const label = shorten(navLink.textContent || "", 24);
    if (href.includes("quote")) {
      return {
        key: "nav-quote",
        text: isAr ? "اضغط هنا لطلب عرض سعر!" : "Click here for a project quote!",
        cta: true,
      };
    }
    if (label && (label.includes("العربية") || label.includes("English"))) {
      return {
        key: "nav-lang",
        text: isAr ? "اضغط لتبديل لغة الموقع" : "Click to switch language",
      };
    }
    if (label) {
      return {
        key: `nav:${label}`,
        text: isAr ? `اضغط للدخول على «${label}»` : `Click to jump to "${label}"`,
      };
    }
  }

  const serviceCta = target.closest(".home-services-cta");
  if (serviceCta) {
    return {
      key: "svc-all",
      text: isAr ? "اضغط هنا لاستعراض كل الخدمات!" : "Click here to explore all services!",
      cta: true,
    };
  }

  const serviceCard = target.closest(
    '.home-svc-card, .service-card, [aria-labelledby*="service"] article, [aria-labelledby*="service"] a:not(.home-services-cta)',
  );
  if (serviceCard) {
    const titleEl = serviceCard.querySelector("h3, h4");
    const title = shorten(titleEl?.textContent || serviceCard.textContent || "", 24);
    if (title) {
      return {
        key: `svc:${title}`,
        text: isAr ? `خدمة ${title} — اضغط لتفاصيلها!` : `${title} — click to explore details!`,
        cta: true,
      };
    }
  }

  const processCard = target.closest('#home-process [class*="card"], #home-process article, #home-process li');
  if (processCard) {
    const titleEl = processCard.querySelector("h3, h4");
    const title = shorten(titleEl?.textContent || "", 24);
    if (title) {
      return {
        key: `proc:${title}`,
        text: isAr ? `مرحلة «${title}» — خطوة واضحة ومضمونة` : `Step "${title}" — clear sprint delivery`,
      };
    }
  }

  const valueCard = target.closest(".hs-about-value, .hs-stat-card");
  if (valueCard) {
    const titleEl = valueCard.querySelector("h3, h4, dt");
    const title = shorten(titleEl?.textContent || "", 24);
    if (title) {
      return {
        key: `val:${title}`,
        text: isAr ? `ميزة: «${title}»` : `Highlight: "${title}"`,
      };
    }
  }

  const techItem = target.closest('[aria-labelledby*="tech"] button, [aria-labelledby*="tech"] [class*="tile"], [aria-labelledby*="tech"] a');
  if (techItem) {
    const label = shorten(techItem.textContent || "", 20);
    if (label) {
      return {
        key: `tech:${label}`,
        text: isAr ? `بنبني مشاريع سريعة بتقنية ${label}!` : `We craft production apps with ${label}!`,
      };
    }
  }

  const faqBtn = target.closest('[aria-labelledby*="faq"] button, [aria-labelledby*="faq"] summary');
  if (faqBtn) {
    return {
      key: "faq-item",
      text: isAr ? "اضغط هنا عشان تفتح الإجابة!" : "Click here to reveal the answer!",
    };
  }

  const ctaLink = target.closest("[data-cta-banner-shell] a, .hs-cta-banner a");
  if (ctaLink) {
    return {
      key: `cta:${ctaLink.textContent}`,
      text: isAr ? "اضغط هنا — جاهزين نبدأ معاك!" : "Click here — let's build together!",
      cta: true,
    };
  }

  const heading = target.closest("h1, h2");
  if (heading) {
    const title = shorten(heading.textContent || "", 26);
    if (title) {
      return {
        key: `h:${title}`,
        text: isAr ? `هنا بنقولك: «${title}»` : `Check this out: "${title}"`,
      };
    }
  }

  const genericAction = target.closest("a, button");
  if (genericAction) {
    const label = shorten(genericAction.textContent || genericAction.getAttribute("aria-label") || "", 22);
    if (label) {
      return {
        key: `act:${label}`,
        text: isAr ? `اضغط هنا: «${label}»` : `Click "${label}" right here`,
      };
    }
  }

  return null;
}

function rectsOverlap(
  aLeft: number,
  aTop: number,
  aW: number,
  aH: number,
  b: { left: number; top: number; right: number; bottom: number },
  pad = 8,
): boolean {
  return (
    aLeft < b.right + pad &&
    aLeft + aW > b.left - pad &&
    aTop < b.bottom + pad &&
    aTop + aH > b.top - pad
  );
}

function subscribeEligibility(onChange: () => void): () => void {
  const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  mqReduced.addEventListener("change", onChange);
  return () => {
    mqReduced.removeEventListener("change", onChange);
  };
}

function getEligibilitySnapshot(): boolean {
  return !window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

const dismissListeners = new Set<() => void>();

function subscribeDismissed(onChange: () => void): () => void {
  dismissListeners.add(onChange);
  return () => {
    dismissListeners.delete(onChange);
  };
}

function getDismissedSnapshot(): boolean {
  try {
    return window.sessionStorage.getItem(DISMISS_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

function setDismissedPref(value: boolean) {
  try {
    if (value) window.sessionStorage.setItem(DISMISS_STORAGE_KEY, "1");
    else window.sessionStorage.removeItem(DISMISS_STORAGE_KEY);
  } catch {
    // Ignore storage access restrictions
  }
  for (const listener of dismissListeners) listener();
}

/**
 * Interactive 2D CodeLava Mascot ("Shihab / </> Surfer"):
 * - Launches small from behind the volcano summit -> full hero perch
 * - Reacts dynamically to shaking while grabbed (nervous -> dizzy!) and impact-severity throws
 * - Approaches hovered CTAs & service/process cards cleanly in open whitespace & corridors
 * - Places speech cards using real viewport + text collision avoidance so labels never get cut or buried
 * - Escalates rapid clicks 1..8+ into overheat wobble -> sputter tumble -> stars recovery
 */
export function CodeSurfer({ locale }: CodeSurferProps) {
  const isAr = locale === "ar";
  const pathname = usePathname();
  const eligible = useSyncExternalStore(
    subscribeEligibility,
    getEligibilitySnapshot,
    () => false,
  );
  const dismissed = useSyncExternalStore(
    subscribeDismissed,
    getDismissedSnapshot,
    () => false,
  );

  const [whisperText, setWhisperText] = useState<string>(WHISPER_COPY.hero[isAr ? "ar" : "en"]);
  const [whisperVisible, setWhisperVisible] = useState(false);
  const [showCtaLink, setShowCtaLink] = useState(false);

  const rigRef = useRef<HTMLDivElement | null>(null);
  const artWrapRef = useRef<HTMLSpanElement | null>(null);
  const whisperRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const hideWhisperTimerRef = useRef<number | null>(null);
  const entranceDoneRef = useRef(false);

  const simRef = useRef({
    posX: 1290,
    posY: 480,
    targetX: 1290,
    targetY: 480,
    velX: 0,
    velY: 0,
    scale: 1,
    scrollVel: 0,
    pitch: 0,
    spinDeg: 0,
    spinVel: 0,
    squash: 1,
    impactSquash: 0,
    boardDropY: 0,
    legDangle: 0,
    scarfLag: 0,
    carpetFlowOffset: 0,
    aimDeg: -8,
    targetAimDeg: -8,
    eyeX: 0,
    eyeY: 0,
    targetEyeX: 0,
    targetEyeY: 0,
    facingRight: isAr,
    mode: "cruise" as MotionMode,
    // Volcano depth entrance timing
    entranceStartMs: -1,
    entStartX: 900,
    entStartY: 220,
    entEndX: 1290,
    entEndY: 480,
    // Aim / Focus / Hover perch target
    focusedEl: null as HTMLElement | null,
    focusSecret: false,
    assistTargetPoint: null as { x: number; y: number } | null,
    typeNodUntilMs: -1,
    hoveredSelf: false,
    trickKind: "none" as TrickKind,
    trickStartMs: -1,
    relaxedClickIndex: 0,
    comboCount: 0,
    lastClickMs: -10000,
    dizzyUntilMs: -1,
    burstUntilMs: -1,
    landingDustUntilMs: -1,
    restUntilMs: -1,
    fallenUntilMs: -1,
    bounceCount: 0,
    impactEnergy: 0,
    throwShaken: false,
    nextBlinkAt: 3.0,
    pointerActive: false,
    pointerX: 0,
    pointerY: 0,
    pointerHoverHot: false,
    lastCommentKey: "",
    // Grab / Shake / Throw tracking
    pointerDown: false,
    wasDragged: false,
    dragStartX: 0,
    dragStartY: 0,
    grabOffsetX: 69,
    grabOffsetY: 69,
    dragSamples: [] as Array<{ x: number; y: number; t: number }>,
    dragVx: 0,
    dragPrevSignX: 0,
    dragShakeCount: 0,
    lastShakeMs: -10000,
    shakeAlertUntilMs: -1,
    currentBeat: "hero" as BeatKey,
    rigSize: 136,
    viewportW: 1440,
    viewportH: 900,
    docMaxScroll: 3000,
  });

  const flashWhisper = useCallback((text: string, durationMs = 2800, keepCta = false) => {
    if (hideWhisperTimerRef.current) {
      window.clearTimeout(hideWhisperTimerRef.current);
      hideWhisperTimerRef.current = null;
    }
    setWhisperText(text);
    setShowCtaLink(keepCta);
    setWhisperVisible(true);
    if (durationMs > 0) {
      hideWhisperTimerRef.current = window.setTimeout(() => {
        setWhisperVisible(false);
      }, durationMs);
    }
  }, []);

  useEffect(() => {
    if (!eligible || dismissed || typeof window === "undefined") return;

    const svgEl = svgRef.current;
    if (!svgEl) return;

    const parts = {} as Record<RigPartName, Element | null>;
    for (const node of svgEl.querySelectorAll("[data-rig]")) {
      const key = node.getAttribute("data-rig") as RigPartName | null;
      if (key) parts[key] = node;
    }

    const sim = simRef.current;

    const getSafeBounds = () => {
      const size = sim.rigSize;
      const headerRect = document.querySelector("header")?.getBoundingClientRect();
      const headerFloor = headerRect && headerRect.bottom > 10 ? headerRect.bottom : 78;
      const minTop = Math.max(82, Math.round(headerFloor + 6));
      const maxTop = Math.max(minTop + 28, sim.viewportH - size - 12);
      const minLeft = 8;
      const maxLeft = Math.max(minLeft + 12, sim.viewportW - size - 8);
      return { size, minTop, maxTop, minLeft, maxLeft };
    };

    const isCardShell = (el: Element): boolean =>
      el.matches(".home-svc-card, .service-card, .hs-about-value, .hs-stat-card, .hs-proof-card, .hs-tech-tile, .hs-blog-card, article");

    const isDecorativeBackdropSvg = (el: Element): boolean => {
      if (el.tagName.toLowerCase() !== "svg") return false;
      const r = el.getBoundingClientRect();
      return r.width > 110 && r.height > 110;
    };

    const scoreCandidateSpot = (
      cx: number,
      cy: number,
      avoidPointer: boolean,
      targetRect?: { left: number; top: number; right: number; bottom: number },
      allowCardInterior = false,
    ): number => {
      const size = sim.rigSize;
      if (targetRect && !allowCardInterior && rectsOverlap(cx, cy, size, size, targetRect, 6)) return 1000;

      const waRect = document.querySelector(".wa-fab")?.getBoundingClientRect();
      const waPad = sim.viewportW < 640 ? 18 : 16;
      if (waRect && rectsOverlap(cx, cy, size, size, waRect, waPad)) return 1000;

      const headerRect = document.querySelector("header")?.getBoundingClientRect();
      if (headerRect && cy < headerRect.bottom + 4) return 1000;

      const drawerEl = document.querySelector('[role="dialog"][aria-modal="true"][aria-hidden="false"]');
      if (drawerEl) return 1000;

      if (avoidPointer) {
        const pad = sim.viewportW < 640 ? 14 : 20;
        if (
          sim.pointerX >= cx - pad &&
          sim.pointerX <= cx + size + pad &&
          sim.pointerY >= cy - pad &&
          sim.pointerY <= cy + size + pad
        ) {
          return 1000;
        }
      }

      let hits = 0;
      for (const px of [cx + size * 0.2, cx + size * 0.5, cx + size * 0.8]) {
        for (const py of [cy + size * 0.2, cy + size * 0.52, cy + size * 0.82]) {
          for (const el of document.elementsFromPoint(px, py)) {
            if (el.closest(".cs-layer") || isDecorativeBackdropSvg(el)) continue;
            if (el.matches("h1, h2, h3, h4, p, li, label, input, textarea, select, button, .home-services-cta, .hero-cta, .dl-cue, .volcano-sound-toggle")) {
              hits += 14;
              break;
            }
            if (el.matches("a") && !isCardShell(el)) {
              hits += 12;
              break;
            }
            if (el.matches("svg, span")) {
              const r = el.getBoundingClientRect();
              if (r.width > 0 && r.width < 95 && r.height > 0 && r.height < 95) {
                hits += 9;
                break;
              }
            }
            if (isCardShell(el)) {
              hits += 1;
              break;
            }
          }
        }
      }
      return hits;
    };

    /**
     * Find the nearest clear empty spot around `(preferX, preferY)` without pinning to a fixed rail.
     * Evaluates the current spot first, then expands in concentric rings and fallback margins.
     */
    const findNearestClearSpot = (
      preferX: number,
      preferY: number,
      opts?: {
        avoidPointer?: boolean;
        maxRadius?: number;
        biasAbove?: boolean;
        targetRect?: { left: number; top: number; right: number; bottom: number };
      },
    ): { x: number; y: number } => {
      const { minTop, maxTop, minLeft, maxLeft } = getSafeBounds();
      const avoidPointer = opts?.avoidPointer ?? false;
      const baseX = clamp(preferX, minLeft, maxLeft);
      const baseY = clamp(preferY, minTop, maxTop);

      if (scoreCandidateSpot(baseX, baseY, avoidPointer, opts?.targetRect) === 0) {
        return { x: baseX, y: baseY };
      }

      const maxR = opts?.maxRadius ?? (sim.viewportW < 640 ? 220 : 340);
      const candidates: Array<{ x: number; y: number }> = [{ x: baseX, y: baseY }];

      const radii = sim.viewportW < 640 ? [44, 88, 136, 190] : [54, 112, 174, 244, 320];
      const angles = opts?.biasAbove
        ? [-90, -60, -120, -30, -150, 0, 180, 45, 135, 90]
        : [0, 180, -45, -135, -90, 45, 135, 90];

      for (const r of radii) {
        if (r > maxR) break;
        for (const deg of angles) {
          const rad = (deg * Math.PI) / 180;
          candidates.push({
            x: baseX + Math.cos(rad) * r,
            y: baseY + Math.sin(rad) * r,
          });
        }
      }

      const rtl = document.documentElement.dir === "rtl";
      const marginXList = rtl
        ? [RIG_EDGE_INSET, maxLeft - RIG_EDGE_INSET + 4]
        : [maxLeft - RIG_EDGE_INSET + 4, RIG_EDGE_INSET];
      for (const edgeX of marginXList) {
        for (let y = minTop + 6; y <= maxTop; y += 56) {
          candidates.push({ x: edgeX, y });
        }
      }

      let bestX = baseX;
      let bestY = baseY;
      let bestScore = Infinity;

      for (const pt of candidates) {
        const cx = clamp(pt.x, minLeft, maxLeft);
        const cy = clamp(pt.y, minTop, maxTop);
        const hits = scoreCandidateSpot(cx, cy, avoidPointer, opts?.targetRect);
        const dist = Math.hypot(cx - baseX, cy - baseY);
        const downPenalty = opts?.biasAbove && cy > baseY + 10 ? 24 : 0;
        const score = hits * 48 + dist * 0.18 + downPenalty;
        if (score < bestScore) {
          bestScore = score;
          bestX = cx;
          bestY = cy;
        }
        if (hits === 0 && dist <= (sim.viewportW < 640 ? 96 : 120)) break;
      }

      return { x: bestX, y: bestY };
    };

    const getHeroOpenAnchor = (): { x: number; y: number } => {
      const { size, minTop, maxTop } = getSafeBounds();
      const rtl = document.documentElement.dir === "rtl";
      if (sim.viewportW < 640) {
        const prefX = rtl ? sim.viewportW * 0.14 : sim.viewportW * 0.72 - size * 0.5;
        const prefY = clamp(sim.viewportH * 0.24, minTop + 8, Math.max(minTop + 20, sim.viewportH * 0.42));
        return findNearestClearSpot(prefX, prefY);
      }
      const prefX = rtl
        ? sim.viewportW * 0.24 - size * 0.5
        : sim.viewportW * 0.74 - size * 0.5;
      const prefY = clamp(sim.viewportH * 0.46, minTop + 12, maxTop - 16);
      return findNearestClearSpot(prefX, prefY);
    };

    const updateDimensions = (snapIfInitial = false) => {
      sim.viewportW = window.innerWidth;
      sim.viewportH = window.innerHeight;
      sim.rigSize = getRigSizeForWidth(sim.viewportW);
      if (rigRef.current) {
        rigRef.current.style.setProperty("--cs-size", `${sim.rigSize}px`);
      }
      sim.docMaxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight,
      );
      const { minTop, maxTop, minLeft, maxLeft } = getSafeBounds();
      if (sim.mode === "cruise" || sim.mode === "returning") {
        sim.targetX = clamp(sim.targetX, minLeft, maxLeft);
        sim.targetY = clamp(sim.targetY, minTop, maxTop);
      }
      if (snapIfInitial) {
        const rtl = document.documentElement.dir === "rtl";
        const landing = window.scrollY < 140 && document.querySelector(".dl-stage, .hero-volcano-stage")
          ? getHeroOpenAnchor()
          : findNearestClearSpot(
              rtl ? sim.viewportW * 0.18 : sim.viewportW * 0.82 - sim.rigSize,
              sim.viewportH * 0.38,
            );

        sim.entEndX = landing.x;
        sim.entEndY = landing.y;

        const hasVolcano = Boolean(document.querySelector(".dl-stage, .hero-volcano-stage"));
        if (!entranceDoneRef.current && window.scrollY < 140 && hasVolcano) {
          const summitX =
            sim.viewportW < 640
              ? sim.viewportW * 0.52 - sim.rigSize * 0.5
              : rtl
                ? sim.viewportW * 0.34 - sim.rigSize * 0.5
                : sim.viewportW * 0.67 - sim.rigSize * 0.5;
          const summitY =
            sim.viewportW < 640
              ? sim.viewportH * 0.21
              : sim.viewportH * 0.25 - sim.rigSize * 0.5;
          sim.mode = "entrance";
          sim.entranceStartMs = performance.now();
          sim.entStartX = summitX;
          sim.entStartY = summitY;
          sim.posX = summitX;
          sim.posY = summitY;
          sim.targetX = landing.x;
          sim.targetY = landing.y;
          sim.scale = 0.13;
          sim.facingRight = !rtl;
        } else {
          sim.mode = "cruise";
          sim.posX = landing.x;
          sim.posY = landing.y;
          sim.targetX = landing.x;
          sim.targetY = landing.y;
          sim.scale = 1;
          sim.facingRight = rtl;
        }
      }
    };
    updateDimensions(true);

    let lastSafeCheckAt = 0;
    const pickSafeCruiseSpot = (
      preferredX: number,
      preferredY: number,
      force = false,
    ): { x: number; y: number } => {
      const { minTop, maxTop, minLeft, maxLeft } = getSafeBounds();
      const baseX = clamp(preferredX, minLeft, maxLeft);
      const baseY = clamp(preferredY, minTop, maxTop);

      const now = performance.now();
      if (!force && now - lastSafeCheckAt < 140) {
        return { x: sim.targetX, y: sim.targetY };
      }
      lastSafeCheckAt = now;

      return findNearestClearSpot(baseX, baseY);
    };

    /**
     * Find the cleanest non-overlapping perch close to any focused form field or hovered CTA/card.
     * In dense grids like Services (3x2), expands cleanly into the wide section split-intro gutter
     * or above/below grid open pockets instead of colliding with neighbor card copy.
     */
    const computeAdjacentPerch = (
      rect: DOMRect,
      avoidPointer: boolean,
      targetEl?: Element,
    ): { x: number; y: number } | null => {
      const { size, minTop, maxTop, minLeft, maxLeft } = getSafeBounds();
      const rtl = document.documentElement.dir === "rtl";
      const isLargeCard = Boolean(targetEl && isCardShell(targetEl) && rect.height >= 150);
      const targetCx = rect.left + rect.width * 0.5;
      const targetCy = rect.top + rect.height * 0.5;

      const cands: Array<{ x: number; y: number; internal?: boolean }> = rtl
        ? [
            { x: rect.left - size - 14, y: rect.top + rect.height * 0.5 - size * 0.54 },
            { x: rect.right + 14, y: rect.top + rect.height * 0.5 - size * 0.54 },
            { x: rect.left + rect.width * 0.5 - size * 0.5, y: rect.bottom + 10 },
            { x: rect.left + rect.width * 0.5 - size * 0.5, y: rect.top - size - 10 },
          ]
        : [
            { x: rect.right + 14, y: rect.top + rect.height * 0.5 - size * 0.54 },
            { x: rect.left - size - 14, y: rect.top + rect.height * 0.5 - size * 0.54 },
            { x: rect.left + rect.width * 0.5 - size * 0.5, y: rect.bottom + 10 },
            { x: rect.left + rect.width * 0.5 - size * 0.5, y: rect.top - size - 10 },
          ];

      // Add section split-intro gutter ONLY when it is actually near the hovered card (< 390px)
      const sectionEl = targetEl?.closest("section");
      if (sectionEl && sim.viewportW >= 768) {
        const sRect = sectionEl.getBoundingClientRect();
        const splitCorridorX = rtl ? sim.viewportW * 0.64 : sim.viewportW * 0.28;
        if (Math.abs(splitCorridorX + size * 0.5 - targetCx) <= 390) {
          cands.push(
            { x: splitCorridorX, y: rect.top + rect.height * 0.45 - size * 0.5 },
            { x: splitCorridorX, y: maxTop - 12 },
          );
        }
        cands.push(
          { x: rect.left + rect.width * 0.5 - size * 0.5, y: sRect.top + 8 },
          { x: rect.left + rect.width * 0.5 - size * 0.5, y: sRect.bottom - size - 8 },
        );
      }

      // If a card is boxed inside a dense 3x2 grid (like Card 06), evaluate its copy-free top corner
      if (isLargeCard) {
        cands.push(
          { x: rtl ? rect.left - 22 : rect.right - size + 22, y: rect.top - 40, internal: true },
          { x: rtl ? rect.left + 8 : rect.right - size - 8, y: rect.top - 34, internal: true },
          { x: rtl ? rect.right - size - 12 : rect.left + 12, y: rect.bottom + 4, internal: true },
        );
      }

      let best: { x: number; y: number } | null = null;
      let bestScore = Infinity;

      for (let i = 0; i < cands.length; i++) {
        const cx = clamp(cands[i].x, minLeft, maxLeft);
        const cy = clamp(cands[i].y, minTop, maxTop);
        const hits = scoreCandidateSpot(cx, cy, avoidPointer, rect, Boolean(cands[i].internal));
        if (hits >= 1000) continue;

        const dist = Math.hypot(cx + size * 0.5 - targetCx, cy + size * 0.5 - targetCy);
        if (dist > 420 && rect.width < 520) continue;
        const farPenalty = dist > 280 ? (dist - 280) * 1.15 : 0;
        const score = hits * 42 + dist * 0.14 + farPenalty + i * 0.5;
        if (score < bestScore) {
          bestScore = score;
          best = { x: cx, y: cy };
        }
        if (hits === 0 && i < 4) break;
      }

      return bestScore < 550 ? best : null;
    };

    const computeFormFieldPerch = (field: HTMLElement): { x: number; y: number; aimX: number; aimY: number } | null => {
      const { size, minTop, maxTop, minLeft, maxLeft } = getSafeBounds();
      let rawRect = field.getBoundingClientRect();
      if (rawRect.width < 12 || rawRect.height < 12) {
        const visualHost = field.closest("label, .conversion-choice, [role='group'], fieldset, div");
        if (visualHost) rawRect = visualHost.getBoundingClientRect();
      }
      if (rawRect.width === 0 || rawRect.bottom < 70 || rawRect.top > sim.viewportH) return null;

      let labelTop = rawRect.top;
      if (field.id) {
        const lbl = document.querySelector(`label[for="${CSS.escape(field.id)}"]`);
        if (lbl) labelTop = Math.min(labelTop, lbl.getBoundingClientRect().top);
      }
      const wrappedLbl = field.closest("label");
      if (wrappedLbl) labelTop = Math.min(labelTop, wrappedLbl.getBoundingClientRect().top);

      const avoidBox = {
        left: rawRect.left - 4,
        top: Math.max(0, labelTop - 4),
        right: rawRect.right + 4,
        bottom: rawRect.bottom + 4,
      };
      const formBox = field.closest(".conversion-card, form")?.getBoundingClientRect();
      const fieldCenterX = rawRect.left + rawRect.width * 0.5;
      const aboveY = avoidBox.top - size - 10;

      const cands: Array<{ x: number; y: number }> = [
        { x: fieldCenterX - size * 0.5, y: aboveY },
        { x: avoidBox.left, y: aboveY },
        { x: avoidBox.right - size, y: aboveY },
        { x: avoidBox.left - size - 14, y: avoidBox.top - size * 0.4 },
        { x: avoidBox.right + 14, y: avoidBox.top - size * 0.4 },
      ];

      if (formBox) {
        cands.push(
          { x: fieldCenterX - size * 0.5, y: formBox.top - size - 8 },
          { x: formBox.left + 14, y: formBox.top - size - 8 },
          { x: formBox.right - size - 14, y: formBox.top - size - 8 },
          { x: formBox.left - size - 14, y: avoidBox.top - size * 0.3 },
          { x: formBox.right + 14, y: avoidBox.top - size * 0.3 },
        );
      }

      let best: { x: number; y: number } | null = null;
      let bestScore = Infinity;

      for (let i = 0; i < cands.length; i++) {
        const cx = clamp(cands[i].x, minLeft, maxLeft);
        const cy = clamp(cands[i].y, minTop, maxTop);
        const hits = scoreCandidateSpot(cx, cy, false, avoidBox);
        if (hits >= 1000) continue;
        const dist = Math.hypot(cx + size * 0.5 - fieldCenterX, cy + size * 0.5 - (avoidBox.top - 12));
        const belowPenalty = cy > avoidBox.top ? 18 : 0;
        const score = hits * 44 + dist * 0.14 + belowPenalty + i * 0.4;
        if (score < bestScore) {
          bestScore = score;
          best = { x: cx, y: cy };
        }
        if (hits === 0 && i < 3) break;
      }

      if (best && bestScore < 220) {
        return { x: best.x, y: best.y, aimX: fieldCenterX, aimY: rawRect.top + rawRect.height * 0.5 };
      }

      // Intelligent fallback: concentric upper-biased pocket around field above avoidBox
      const smartSpot = findNearestClearSpot(fieldCenterX - size * 0.5, Math.max(minTop, aboveY), {
        avoidPointer: false,
        biasAbove: true,
        targetRect: avoidBox,
        maxRadius: sim.viewportW < 640 ? 220 : 340,
      });
      return { x: smartSpot.x, y: smartSpot.y, aimX: fieldCenterX, aimY: rawRect.top + rawRect.height * 0.5 };
    };

    /**
     * Evaluate speech bubble placements (left, right, above, below) and pick the position
     * that stays 100% inside viewport bounds AND avoids covering headings, card copy, or form text.
     */
    let lastBubbleEvalAt = 0;
    let lastBubbleX = -9999;
    let lastBubbleY = -9999;
    const syncBubblePlacement = (finalX: number, finalY: number, force = false) => {
      const bubble = whisperRef.current;
      if (!bubble) return;

      const now = performance.now();
      const movedFar = Math.abs(finalX - lastBubbleX) > 10 || Math.abs(finalY - lastBubbleY) > 10;
      if (!force && !movedFar && now - lastBubbleEvalAt < 140) return;
      lastBubbleEvalAt = now;
      lastBubbleX = finalX;
      lastBubbleY = finalY;

      const size = sim.rigSize;
      const wEst = sim.viewportW < 640 ? 206 : 264;
      const wGuard = sim.viewportW < 640 ? 228 : 288;
      const hEst = sim.viewportW < 640 ? 54 : 62;
      const headerRect = document.querySelector("header")?.getBoundingClientRect();
      const headerBottom = headerRect && headerRect.bottom > 10 ? headerRect.bottom : 78;
      const padEdge = 10;

      const evalRect = (rx: number, ry: number, rw: number, rh: number): number => {
        if (
          rx < padEdge ||
          rx + rw > sim.viewportW - padEdge ||
          ry < headerBottom + 4 ||
          ry + rh > sim.viewportH - padEdge
        ) {
          return 1000;
        }
        if (sim.focusedEl) {
          const fl = sim.focusedEl.id
            ? document.querySelector(`label[for="${CSS.escape(sim.focusedEl.id)}"]`)?.getBoundingClientRect()
            : sim.focusedEl.closest("label")?.getBoundingClientRect();
          const fr = sim.focusedEl.getBoundingClientRect();
          if (
            rectsOverlap(rx, ry, rw, rh, fr, 4) ||
            (fl && rectsOverlap(rx, ry, rw, rh, fl, 4))
          ) {
            return 1000;
          }
        }
        let hits = 0;
        for (const px of [rx + 18, rx + rw * 0.5, rx + rw - 18]) {
          for (const py of [ry + 10, ry + rh * 0.5, ry + rh - 10]) {
            for (const el of document.elementsFromPoint(px, py)) {
              if (el.closest(".cs-layer") || isDecorativeBackdropSvg(el)) continue;
              if (el.matches("h1, h2, h3, h4, p, li, label, input, textarea, select, button, .home-services-cta, .hero-cta")) {
                hits += 14;
                break;
              }
              if (el.matches("a") && !isCardShell(el)) {
                hits += 12;
                break;
              }
              if (el.matches("svg, span")) {
                const r = el.getBoundingClientRect();
                if (r.width > 0 && r.width < 95 && r.height > 0 && r.height < 95) {
                  hits += 8;
                  break;
                }
              }
              if (isCardShell(el)) {
                hits += 2;
                break;
              }
            }
          }
        }
        return hits;
      };

      const centerBoxX = finalX + size * 0.5;
      const alignMode: "center" | "start" | "end" =
        centerBoxX - wGuard * 0.5 < padEdge
          ? "start"
          : centerBoxX + wGuard * 0.5 > sim.viewportW - padEdge
            ? "end"
            : "center";
      const alignedX =
        alignMode === "start"
          ? finalX
          : alignMode === "end"
            ? finalX + size - wEst
            : centerBoxX - wEst * 0.5;

      const options = [
        {
          pos: "above",
          side: "left",
          align: alignMode,
          priority: sim.focusedEl || sim.mode === "assist" ? 0 : 0.5,
          x: alignedX,
          y: finalY - hEst - 6,
        },
        {
          pos: "side",
          side: "left",
          align: "center",
          priority: !sim.focusedEl && finalX > sim.viewportW * 0.45 ? 0 : 0.8,
          x: finalX - wEst - 6,
          y: finalY + 4,
        },
        {
          pos: "side",
          side: "right",
          align: "center",
          priority: !sim.focusedEl && finalX <= sim.viewportW * 0.45 ? 0 : 0.8,
          x: finalX + size + 6,
          y: finalY + 4,
        },
        {
          pos: "below",
          side: "left",
          align: alignMode,
          priority: 1.2,
          x: alignedX,
          y: finalY + size + 6,
        },
      ];

      let chosen = options[0];
      let bestScore = Infinity;

      for (const opt of options) {
        const s = evalRect(opt.x, opt.y, wEst, hEst) + opt.priority;
        if (s < bestScore) {
          bestScore = s;
          chosen = opt;
        }
      }

      if (bubble.dataset.pos !== chosen.pos) bubble.dataset.pos = chosen.pos;
      if (bubble.dataset.side !== chosen.side) bubble.dataset.side = chosen.side;
      if (bubble.dataset.align !== chosen.align) bubble.dataset.align = chosen.align;
    };

    const introTimer = window.setTimeout(() => {
      if (sim.mode === "cruise" || sim.mode === "entrance") {
        syncBubblePlacement(sim.posX, sim.posY, true);
        flashWhisper(WHISPER_COPY.hero[isAr ? "ar" : "en"], 3400, false);
      }
    }, sim.mode === "entrance" ? 1300 : 850);

    let lastScrollY = window.scrollY;
    let lastScrollTime = performance.now();
    let scrollSettleTimer: number | null = null;
    let commentTimer: number | null = null;
    let dwellTimer: number | null = null;
    let focusOutTimer: number | null = null;

    const computeScrollTarget = (forceAvoid = false, preferYOverride?: number) => {
      const { minTop, maxTop } = getSafeBounds();
      const sy = window.scrollY;
      if (sy < 110 && typeof preferYOverride !== "number") {
        const anchor = getHeroOpenAnchor();
        return pickSafeCruiseSpot(anchor.x, anchor.y, forceAvoid);
      }
      const p = clamp(sy / sim.docMaxScroll, 0, 1);
      const drift =
        typeof preferYOverride === "number"
          ? preferYOverride
          : p > 0.88
            ? lerp(sim.viewportH * 0.36, maxTop - 12, (p - 0.88) / 0.12)
            : clamp(sim.posY, minTop + 12, maxTop - 16);
      return pickSafeCruiseSpot(sim.posX, drift, forceAvoid);
    };

    const syncFocusedFieldPerch = () => {
      const field = sim.focusedEl;
      if (!field || !document.body.contains(field)) return;
      const perch = computeFormFieldPerch(field);
      if (!perch) return;

      sim.mode = "assist";
      sim.targetX = perch.x;
      sim.targetY = perch.y;
      sim.assistTargetPoint = { x: perch.aimX, y: perch.aimY };
      syncBubblePlacement(perch.x, perch.y, true);
    };

    const onScroll = () => {
      const now = performance.now();
      const sy = window.scrollY;
      const dt = Math.max(8, now - lastScrollTime);
      const dy = sy - lastScrollY;
      const rawVel = (dy / dt) * 16;
      sim.scrollVel = clamp(lerp(sim.scrollVel, rawVel, 0.55), -58, 58);
      lastScrollY = sy;
      lastScrollTime = now;

      if (sim.mode === "entrance") {
        sim.mode = "cruise";
        sim.scale = 1;
        entranceDoneRef.current = true;
      }
      if (sim.mode === "resting") {
        sim.mode = "returning";
      }
      if (sim.mode === "assist" && sim.focusedEl) {
        syncFocusedFieldPerch();
        return;
      }

      if (sim.mode === "cruise" || sim.mode === "returning" || sim.mode === "assist") {
        if (sim.mode === "assist" && !sim.focusedEl) {
          sim.mode = "cruise";
          sim.assistTargetPoint = null;
        }
        if (!sim.pointerHoverHot) {
          const spot = computeScrollTarget(false);
          sim.targetX = spot.x;
          sim.targetY = spot.y;
        }
        if (scrollSettleTimer) window.clearTimeout(scrollSettleTimer);
        scrollSettleTimer = window.setTimeout(() => {
          if (!sim.hoveredSelf && !sim.pointerHoverHot && sim.mode === "cruise") {
            const spot = computeScrollTarget(true);
            sim.targetX = spot.x;
            sim.targetY = spot.y;
            syncBubblePlacement(spot.x, spot.y, true);
          }
        }, 140);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      sim.pointerActive = true;
      sim.pointerX = e.clientX;
      sim.pointerY = e.clientY;

      if (sim.pointerDown) {
        const dx = e.clientX - sim.dragStartX;
        const dy = e.clientY - sim.dragStartY;
        if (!sim.wasDragged && Math.hypot(dx, dy) > 6) {
          sim.wasDragged = true;
          sim.mode = "grabbed";
          sim.scale = 1;
          sim.dizzyUntilMs = -1;
          sim.throwShaken = false;
          sim.dragShakeCount = 0;
          sim.dragPrevSignX = 0;
          entranceDoneRef.current = true;
          sim.hoveredSelf = false;
          document.documentElement.classList.add("cs-grabbing-page");
          flashWhisper(
            isAr ? "مسكتني! رجّني أو ارميني وشوف!" : "Whoa! Shake or toss me!",
            0,
            false,
          );
        }
        if (sim.wasDragged) {
          const now = performance.now();
          const { size, minTop, maxTop } = getSafeBounds();
          const targetDragX = clamp(e.clientX - sim.grabOffsetX, 4, sim.viewportW - size - 4);
          const targetDragY = clamp(e.clientY - sim.grabOffsetY, minTop - 16, maxTop);
          const deltaX = targetDragX - sim.posX;
          sim.dragVx = deltaX;
          sim.targetX = targetDragX;
          sim.targetY = targetDragY;

          // Shake Gesture Detection! Rapid horizontal reversals while grabbed trigger nervous -> dizzy!
          if (Math.abs(deltaX) > 7) {
            const sign = deltaX > 0 ? 1 : -1;
            if (sim.dragPrevSignX !== 0 && sign !== sim.dragPrevSignX) {
              if (now - sim.lastShakeMs > 750) {
                sim.dragShakeCount = 1;
              } else {
                sim.dragShakeCount += 1;
              }
              sim.lastShakeMs = now;

              if (sim.dragShakeCount === 3) {
                sim.shakeAlertUntilMs = now + 900;
                flashWhisper(
                  isAr ? "بتخضني يا عم!! كفاية رجّ!" : "Stop shaking me!! Whoa!",
                  1800,
                  false,
                );
              } else if (sim.dragShakeCount >= 6) {
                sim.dizzyUntilMs = now + 2600;
                sim.landingDustUntilMs = now + 900;
                sim.throwShaken = true;
                flashWhisper(
                  isAr ? "دوووختني وأنا في إيدك!!" : "Too shaky — getting dizzy!!",
                  2200,
                  false,
                );
              }
            }
            sim.dragPrevSignX = sign;
          }

          sim.dragSamples.push({ x: targetDragX, y: targetDragY, t: now });
          while (sim.dragSamples.length > 5 && now - sim.dragSamples[0].t > 95) {
            sim.dragSamples.shift();
          }
        }
        return;
      }

      if (
        sim.mode === "grabbed" ||
        sim.mode === "airborne" ||
        sim.mode === "tumble" ||
        sim.mode === "fallen" ||
        sim.mode === "entrance"
      ) {
        return;
      }

      const target = e.target as Element | null;
      const hotEl = target?.closest?.(INTERACTIVE_HOVER_SELECTOR) ?? null;
      const isHot = Boolean(hotEl && !hotEl.closest(".cs-layer"));
      const wasHot = sim.pointerHoverHot;
      sim.pointerHoverHot = isHot;

      if (sim.focusedEl) return;

      if (isHot && sim.mode === "cruise") {
        const { size, minTop, maxTop } = getSafeBounds();
        const preferredY = clamp(e.clientY - size * 0.45, minTop, maxTop);
        const spot = pickSafeCruiseSpot(sim.posX, preferredY, !wasHot);
        sim.targetX = spot.x;
        sim.targetY = spot.y;
      }

      if (dwellTimer) window.clearTimeout(dwellTimer);

      if (target && !sim.hoveredSelf) {
        const remark = describeHoveredTarget(target, isAr);
        if (remark && remark.key !== sim.lastCommentKey) {
          if (commentTimer) window.clearTimeout(commentTimer);
          commentTimer = window.setTimeout(() => {
            if (!sim.pointerDown && sim.mode !== "airborne" && !sim.hoveredSelf && !sim.focusedEl) {
              sim.lastCommentKey = remark.key;
              syncBubblePlacement(sim.targetX, sim.targetY, true);
              flashWhisper(remark.text, 2900, Boolean(remark.cta));
            }
          }, 110);
        } else if (!remark && sim.lastCommentKey && !isHot) {
          if (commentTimer) window.clearTimeout(commentTimer);
          sim.lastCommentKey = "";
        }

        const approachEl = target.closest(APPROACHABLE_TARGET_SELECTOR);
        if (approachEl && !approachEl.closest(".cs-layer")) {
          dwellTimer = window.setTimeout(() => {
            if (
              sim.pointerDown ||
              sim.hoveredSelf ||
              sim.focusedEl ||
              sim.mode === "tumble" ||
              sim.mode === "fallen" ||
              sim.mode === "airborne"
            ) {
              return;
            }
            const rect = approachEl.getBoundingClientRect();
            const perch = computeAdjacentPerch(rect, true, approachEl);
            if (perch) {
              sim.mode = "assist";
              sim.targetX = perch.x;
              sim.targetY = perch.y;
              sim.assistTargetPoint = {
                x: rect.left + rect.width * 0.5,
                y: rect.top + rect.height * 0.5,
              };
              syncBubblePlacement(perch.x, perch.y, true);
            } else {
              sim.mode = "cruise";
              const size = sim.rigSize;
              const spot = findNearestClearSpot(sim.posX, rect.top + rect.height * 0.5 - size * 0.5, {
                avoidPointer: true,
                targetRect: rect,
              });
              sim.targetX = spot.x;
              sim.targetY = spot.y;
              sim.assistTargetPoint = {
                x: rect.left + rect.width * 0.5,
                y: rect.top + rect.height * 0.5,
              };
              syncBubblePlacement(spot.x, spot.y, true);
            }
          }, 220);
        } else if (sim.mode === "assist") {
          dwellTimer = window.setTimeout(() => {
            if (!sim.focusedEl && sim.mode === "assist") {
              sim.mode = "cruise";
              sim.assistTargetPoint = null;
              const spot = computeScrollTarget(true);
              sim.targetX = spot.x;
              sim.targetY = spot.y;
            }
          }, 300);
        }
      }
    };

    const onPointerLeave = () => {
      sim.pointerActive = false;
      sim.pointerHoverHot = false;
      if (dwellTimer) window.clearTimeout(dwellTimer);
      if (!sim.focusedEl && (sim.mode === "cruise" || sim.mode === "assist")) {
        sim.mode = "cruise";
        sim.assistTargetPoint = null;
        const spot = computeScrollTarget(true);
        sim.targetX = spot.x;
        sim.targetY = spot.y;
      }
    };

    const onFocusIn = (e: FocusEvent) => {
      const target = e.target as HTMLElement | null;
      if (!target || target.closest(".cs-layer")) return;
      if (!target.matches(FORM_FIELD_SELECTOR)) return;
      if (target.closest('[aria-hidden="true"], [hidden]')) return;

      if (focusOutTimer) {
        window.clearTimeout(focusOutTimer);
        focusOutTimer = null;
      }

      if (sim.mode === "entrance") {
        sim.scale = 1;
        entranceDoneRef.current = true;
      }

      sim.focusedEl = target;
      const desc = describeFormField(target, isAr);
      sim.focusSecret = desc.isSecret;
      syncFocusedFieldPerch();
      flashWhisper(desc.text, 0, false);
    };

    const onFocusOut = () => {
      if (focusOutTimer) window.clearTimeout(focusOutTimer);
      focusOutTimer = window.setTimeout(() => {
        const active = document.activeElement as HTMLElement | null;
        if (!active || !active.matches(FORM_FIELD_SELECTOR) || active.closest(".cs-layer")) {
          sim.focusedEl = null;
          sim.focusSecret = false;
          sim.assistTargetPoint = null;
          if (sim.mode === "assist") {
            sim.mode = "cruise";
            const spot = computeScrollTarget(true);
            sim.targetX = spot.x;
            sim.targetY = spot.y;
          }
        }
      }, 150);
    };

    const onFormInput = (e: Event) => {
      const target = e.target as HTMLElement | null;
      if (target && sim.focusedEl === target) {
        sim.typeNodUntilMs = performance.now() + 260;
      }
    };

    const landmarkNodes = Array.from(
      document.querySelectorAll("main section, .dl-stage, .hero-volcano-stage, footer"),
    );
    const beatRatios = new Map<Element, number>();

    const io = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          beatRatios.set(entry.target, entry.intersectionRatio);
        }
        let bestEl: Element | null = null;
        let bestRatio = 0.16;
        for (const [el, ratio] of beatRatios) {
          if (ratio > bestRatio) {
            bestRatio = ratio;
            bestEl = el;
          }
        }
        if (bestEl) {
          const nextBeat = detectBeatKey(bestEl);
          if (nextBeat !== sim.currentBeat) {
            sim.currentBeat = nextBeat;
            if (!sim.hoveredSelf && !sim.focusedEl && sim.mode === "cruise") {
              if (!sim.pointerHoverHot) {
                const spot = computeScrollTarget(true);
                sim.targetX = spot.x;
                sim.targetY = spot.y;
              }
              syncBubblePlacement(sim.targetX, sim.targetY, true);
              flashWhisper(
                WHISPER_COPY[nextBeat][isAr ? "ar" : "en"],
                2700,
                nextBeat === "cta" || nextBeat === "footer",
              );
            }
          }
        }
      },
      { threshold: [0.15, 0.35, 0.6] },
    );

    for (const node of landmarkNodes) io.observe(node);

    const ro = new ResizeObserver(() => {
      updateDimensions(false);
    });
    ro.observe(document.documentElement);

    const onResize = () => updateDimensions(false);

    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerleave", onPointerLeave);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("input", onFormInput, true);
    window.addEventListener("resize", onResize, { passive: true });

    let rafId = 0;
    const startMs = performance.now();
    let prevMs = startMs;
    let lastFacingAttr = "";
    let lastGrabAttr = "";
    let lastAirAttr = "";
    let lastEntAttr = "";

    const frame = (nowMs: number) => {
      const dt = Math.min(0.05, Math.max(0.004, (nowMs - prevMs) / 1000));
      prevMs = nowMs;
      const t = (nowMs - startMs) / 1000;

      sim.scrollVel *= Math.pow(0.015, dt);
      sim.impactSquash *= Math.pow(0.002, dt);

      const { size, minTop, maxTop, minLeft, maxLeft } = getSafeBounds();
      const minX = minLeft;
      const maxX = maxLeft;
      const minY = minTop;
      const maxY = maxTop;

      if (sim.mode === "entrance") {
        const u = clamp((nowMs - sim.entranceStartMs) / 1320, 0, 1);
        const easeCubic = 1 - Math.pow(1 - u, 3);
        const arcLift = -74 * Math.sin(u * Math.PI);
        sim.posX = lerp(sim.entStartX, sim.entEndX, easeCubic);
        sim.posY = lerp(sim.entStartY, sim.entEndY, easeCubic) + arcLift;
        sim.scale = u < 0.85
          ? lerp(0.13, 1.07, clamp(u / 0.85, 0, 1))
          : lerp(1.07, 1.0, (u - 0.85) / 0.15);
        sim.pitch = lerp(-24, 2, easeCubic);

        if (u >= 1) {
          sim.scale = 1;
          sim.posX = sim.entEndX;
          sim.posY = sim.entEndY;
          sim.targetX = sim.entEndX;
          sim.targetY = sim.entEndY;
          sim.impactSquash = 0.16;
          sim.mode = "cruise";
          entranceDoneRef.current = true;
        }
      } else if (sim.mode === "grabbed") {
        sim.scale = lerp(sim.scale, 1.05, 1 - Math.exp(-16 * dt));
        sim.posX = lerp(sim.posX, sim.targetX, 1 - Math.exp(-32 * dt));
        sim.posY = lerp(sim.posY, sim.targetY, 1 - Math.exp(-32 * dt));
        sim.boardDropY = lerp(sim.boardDropY, 9, 1 - Math.exp(-12 * dt));
        sim.legDangle = lerp(sim.legDangle, clamp(-sim.dragVx * 1.45, -32, 32), 1 - Math.exp(-14 * dt));
        sim.spinDeg = lerp(sim.spinDeg, clamp(sim.dragVx * 0.55, -26, 26), 1 - Math.exp(-12 * dt));
      } else if (sim.mode === "tumble") {
        sim.scale = 1;
        sim.velY += 1750 * dt;
        sim.posX = clamp(sim.posX + sim.velX * dt, minX, maxX);
        sim.posY += sim.velY * dt;
        sim.spinDeg += sim.spinVel * dt;

        if (sim.posY >= maxY) {
          sim.posY = maxY;
          sim.velX = 0;
          sim.velY = 0;
          sim.spinVel = 0;
          sim.spinDeg = isAr ? 16 : -16;
          sim.impactSquash = 0.28;
          sim.mode = "fallen";
          sim.fallenUntilMs = nowMs + 2500;
          sim.dizzyUntilMs = nowMs + 2650;
          flashWhisper(
            isAr
              ? "وقعت من كتر السرعة! ثانية أستعيد توازني..."
              : "Crashed from speed overload! Catching my breath…",
            2550,
            false,
          );
        }
      } else if (sim.mode === "fallen") {
        sim.scale = 1;
        sim.spinDeg = lerp(sim.spinDeg, isAr ? 15 : -15, 1 - Math.exp(-10 * dt));
        if (nowMs >= sim.fallenUntilMs) {
          sim.mode = "returning";
          sim.comboCount = 0;
          sim.dizzyUntilMs = -1;
          sim.landingDustUntilMs = -1;
          const spot = computeScrollTarget(true);
          sim.targetX = spot.x;
          sim.targetY = spot.y;
          sim.velY = -360;
          flashWhisper(
            isAr ? "أخيراً فقت! براحة شوية المرة الجاية" : "Recovered! Easy arm next toss!",
            2300,
            false,
          );
        }
      } else if (sim.mode === "airborne") {
        sim.scale = lerp(sim.scale, 1, 1 - Math.exp(-14 * dt));
        sim.boardDropY = lerp(sim.boardDropY, 0, 1 - Math.exp(-12 * dt));
        sim.legDangle = lerp(sim.legDangle, 0, 1 - Math.exp(-10 * dt));

        sim.velY += 1360 * dt;
        // Apply high floor-skid friction once sliding near ground so throws stop cleanly
        const onFloor = sim.posY >= maxY - 6;
        sim.velX *= Math.pow(onFloor ? 0.08 : 0.62, dt);
        sim.velY *= Math.pow(0.86, dt);

        sim.posX += sim.velX * dt;
        sim.posY += sim.velY * dt;
        sim.spinDeg += sim.spinVel * dt;
        sim.spinVel *= Math.pow(onFloor ? 0.14 : 0.3, dt);

        if (onFloor && Math.abs(sim.velX) > 130) {
          sim.landingDustUntilMs = Math.max(sim.landingDustUntilMs, nowMs + 260);
        }

        let bounced = false;
        let impactSpeed = 0;
        if (sim.posX < minX) {
          impactSpeed = Math.max(impactSpeed, Math.abs(sim.velX));
          sim.posX = minX;
          sim.velX = Math.abs(sim.velX) * 0.72;
          sim.spinVel = -sim.spinVel * 0.6;
          bounced = true;
        } else if (sim.posX > maxX) {
          impactSpeed = Math.max(impactSpeed, Math.abs(sim.velX));
          sim.posX = maxX;
          sim.velX = -Math.abs(sim.velX) * 0.72;
          sim.spinVel = -sim.spinVel * 0.6;
          bounced = true;
        }

        if (sim.posY < minY) {
          impactSpeed = Math.max(impactSpeed, Math.abs(sim.velY));
          sim.posY = minY;
          sim.velY = Math.abs(sim.velY) * 0.68;
          bounced = true;
        } else if (sim.posY > maxY) {
          impactSpeed = Math.max(impactSpeed, Math.abs(sim.velY));
          sim.posY = maxY;
          sim.velY = Math.abs(sim.velY) < 230 ? 0 : -Math.abs(sim.velY) * 0.34;
          sim.velX *= 0.68;
          bounced = true;
        }

        if (bounced) {
          sim.bounceCount += 1;
          const totalSpd = Math.hypot(sim.velX, sim.velY);
          sim.impactEnergy += impactSpeed;
          sim.impactSquash = clamp(impactSpeed / 950, 0.08, 0.34);

          if (impactSpeed > 260) {
            sim.landingDustUntilMs = nowMs + 420;
          }
          if (impactSpeed > 560) {
            sim.burstUntilMs = nowMs + 480;
          }
          if (impactSpeed > 280) {
            const labelEn =
              sim.bounceCount === 1
                ? "Bonk! Wall!"
                : sim.bounceCount === 2
                  ? "Double smack!"
                  : "I'm a pinball!!";
            const labelAr =
              sim.bounceCount === 1
                ? "طاخ! الحيطة!"
                : sim.bounceCount === 2
                  ? "خبطة تانية!!"
                  : "أنا بقيت كرة بنج بونج!!";
            flashWhisper(isAr ? labelAr : labelEn, 1300, false);
          } else if (sim.bounceCount === 1 && totalSpd > 140) {
            flashWhisper(isAr ? "بوينج!" : "Boing!", 1100, false);
          }
        }

        const settledNearBottom = sim.posY >= maxY - 10 && Math.abs(sim.velY) < 125 && Math.abs(sim.velX) < 115;
        const stalledMidAir = Math.hypot(sim.velX, sim.velY) < 60 && sim.bounceCount > 0;
        if (settledNearBottom || stalledMidAir) {
          sim.velX = 0;
          sim.velY = 0;
          sim.spinVel = 0;
          const hardCrash = sim.impactEnergy > 1400 || sim.bounceCount >= 3 || sim.throwShaken;
          const roughSkid = !hardCrash && (sim.impactEnergy > 700 || sim.bounceCount >= 2);

          if (hardCrash) {
            sim.mode = "fallen";
            sim.spinDeg = isAr ? 16 : -16;
            sim.impactSquash = 0.3;
            sim.dizzyUntilMs = nowMs + 3400;
            sim.landingDustUntilMs = nowMs + 2400;
            sim.fallenUntilMs = nowMs + 3400;
            flashWhisper(
              isAr
                ? `يا ساتر! الرمية دي خبطتني ×${sim.bounceCount}.. دوخت!`
                : `Brutal slam!! Seeing stars (${sim.bounceCount} hits)…`,
              2900,
              false,
            );
          } else if (roughSkid) {
            sim.mode = "resting";
            sim.spinDeg = sim.spinDeg % 360;
            sim.impactSquash = 0.24;
            sim.landingDustUntilMs = nowMs + 1200;
            sim.restUntilMs = nowMs + 2200;
            flashWhisper(
              isAr ? "خبطة جامدة بس اتسندنا!" : "Rough skid — nailed it though!",
              2100,
              false,
            );
          } else {
            sim.mode = "resting";
            sim.spinDeg = sim.spinDeg % 360;
            sim.restUntilMs = nowMs + 1700;
            flashWhisper(
              isAr ? "هبوط ناعم يا معلم!" : "Silky smooth landing!",
              1650,
              false,
            );
          }
          sim.throwShaken = false;
        }
      } else if (sim.mode === "resting") {
        sim.scale = 1;
        sim.spinDeg = lerp(sim.spinDeg, 0, 1 - Math.exp(-10 * dt));
        sim.boardDropY = lerp(sim.boardDropY, 0, 1 - Math.exp(-12 * dt));
        sim.legDangle = lerp(sim.legDangle, 0, 1 - Math.exp(-12 * dt));
        if (nowMs >= sim.restUntilMs) {
          sim.mode = "returning";
          const spot = computeScrollTarget(true);
          sim.targetX = spot.x;
          sim.targetY = spot.y;
        }
      } else if (sim.mode === "returning") {
        sim.scale = lerp(sim.scale, 1, 1 - Math.exp(-12 * dt));
        sim.spinDeg = lerp(sim.spinDeg, 0, 1 - Math.exp(-12 * dt));
        const dxHome = sim.targetX - sim.posX;
        const dyHome = sim.targetY - sim.posY;
        sim.velX = (sim.velX + dxHome * 42 * dt) * Math.pow(0.00012, dt);
        sim.velY = (sim.velY + dyHome * 42 * dt) * Math.pow(0.00012, dt);
        sim.posX = clamp(sim.posX + sim.velX * dt, minX, maxX);
        sim.posY = clamp(sim.posY + sim.velY * dt, minY, maxY);
        if (Math.hypot(dxHome, dyHome) < 6 && Math.hypot(sim.velX, sim.velY) < 35) {
          sim.posX = sim.targetX;
          sim.posY = sim.targetY;
          sim.velX = 0;
          sim.velY = 0;
          sim.mode = "cruise";
        }
      } else {
        sim.scale = lerp(sim.scale, 1, 1 - Math.exp(-12 * dt));
        sim.spinDeg = lerp(sim.spinDeg, 0, 1 - Math.exp(-14 * dt));
        sim.boardDropY = lerp(sim.boardDropY, 0, 1 - Math.exp(-12 * dt));
        sim.legDangle = lerp(sim.legDangle, 0, 1 - Math.exp(-12 * dt));
        const stiffness = sim.mode === "assist" ? 48 : 32;
        const damping = sim.mode === "assist" ? 0.00009 : 0.00018;
        const springX = (sim.targetX - sim.posX) * stiffness;
        const springY = (sim.targetY - sim.posY) * stiffness;
        sim.velX = (sim.velX + springX * dt) * Math.pow(damping, dt);
        sim.velY = (sim.velY + springY * dt) * Math.pow(damping, dt);
        sim.posX = clamp(sim.posX + sim.velX * dt, minX, maxX);
        sim.posY = clamp(sim.posY + sim.velY * dt, minY, maxY);
      }

      let trickOffsetY = 0;
      let trickOffsetX = 0;
      let trickSpinDeg = 0;
      let trickSquashY = 1;
      let trickSquashX = 1;
      let trickThrusterBoost = 0;
      let wobbleTilt = 0;

      if (sim.trickStartMs >= 0 && sim.trickKind !== "none" && sim.mode !== "tumble" && sim.mode !== "fallen") {
        const e = Math.max(0, (nowMs - sim.trickStartMs) / 1000);
        if (sim.trickKind === "flip") {
          if (e < 0.12) {
            const u = e / 0.12;
            trickOffsetY = 7 * Math.sin(u * Math.PI * 0.5);
            trickSquashY = 1 - 0.14 * u;
            trickSquashX = 1 + 0.09 * u;
          } else if (e < 0.66) {
            const u = (e - 0.12) / 0.54;
            trickOffsetY = -44 * Math.sin(u * Math.PI);
            trickSpinDeg = -360 * (1 - Math.pow(1 - u, 2.3));
            trickSquashY = 1 + 0.08 * Math.sin(u * Math.PI);
          } else if (e < 0.88) {
            const u = (e - 0.66) / 0.22;
            const imp = Math.sin(u * Math.PI);
            trickOffsetY = 6 * imp;
            trickSquashY = 1 - 0.11 * imp;
            trickSquashX = 1 + 0.08 * imp;
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "manual") {
          if (e < 0.78) {
            const arc = Math.sin((e / 0.78) * Math.PI);
            trickOffsetY = -18 * arc;
            trickSpinDeg = -22 * arc;
            trickSquashY = 1 + 0.05 * arc;
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "winkSalute") {
          if (e < 0.72) {
            const arc = Math.sin((e / 0.72) * Math.PI);
            trickOffsetY = -16 * arc;
            trickSquashY = 1 + 0.06 * arc;
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "doubleRoll") {
          if (e < 0.88) {
            const u = e / 0.88;
            const arc = Math.sin(u * Math.PI);
            trickOffsetY = -48 * arc;
            trickOffsetX = -22 * Math.sin(u * Math.PI * 2);
            trickSpinDeg = -720 * (1 - Math.pow(1 - u, 2.1));
            trickThrusterBoost = 0.7;
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "meteorBoost") {
          if (e < 0.16) {
            const u = e / 0.16;
            trickOffsetY = 12 * u;
            trickSquashY = 1 - 0.2 * u;
            trickSquashX = 1 + 0.14 * u;
          } else if (e < 0.85) {
            const u = (e - 0.16) / 0.69;
            const jet = Math.sin(u * Math.PI);
            trickOffsetY = -66 * Math.pow(jet, 0.75);
            trickSquashY = 1 + 0.12 * jet;
            trickSquashX = 1 - 0.08 * jet;
            trickThrusterBoost = 1.3;
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "dizzySpin") {
          if (e < 0.92) {
            const u = e / 0.92;
            trickOffsetY = -28 * Math.sin(u * Math.PI);
            trickSpinDeg = 1080 * (1 - Math.pow(1 - u, 2.5));
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "supernova") {
          if (e < 0.95) {
            const u = e / 0.95;
            const arc = Math.sin(u * Math.PI);
            trickOffsetY = -58 * arc;
            trickSpinDeg = -360 * (1 - Math.pow(1 - u, 2.4));
            trickThrusterBoost = 1.4;
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        } else if (sim.trickKind === "wobble6" || sim.trickKind === "wobble7") {
          if (e < 0.9) {
            const freq = sim.trickKind === "wobble7" ? 28 : 19;
            const amp = sim.trickKind === "wobble7" ? 19 : 13;
            wobbleTilt = Math.sin(e * freq) * amp;
            trickOffsetY = -10 * Math.abs(Math.sin(e * Math.PI * 2));
          } else {
            sim.trickStartMs = -1;
            sim.trickKind = "none";
          }
        }
      }

      const idleFactor =
        sim.mode === "grabbed" || sim.mode === "airborne" || sim.mode === "tumble" || sim.mode === "fallen"
          ? 0.08
          : sim.mode === "entrance"
            ? 0.25
            : 1;
      const inComboBurst = nowMs - sim.lastClickMs < 950;
      const hoverBob = (Math.sin(t * 2.55) * 4.5 + Math.cos(t * 1.35) * 1.4) * idleFactor;
      const hoverSwayX = inComboBurst ? 0 : Math.sin(t * 1.3) * 3.0 * idleFactor;
      const boostInward =
        sim.mode === "cruise" && !inComboBurst ? clamp(Math.abs(sim.scrollVel) * 0.3, 0, 10) : 0;
      const xShift =
        sim.mode === "cruise"
          ? inComboBurst
            ? 0
            : sim.hoveredSelf
              ? sim.facingRight
                ? 6
                : -6
              : hoverSwayX + (document.documentElement.dir === "rtl" ? boostInward : -boostInward)
          : 0;

      const finalX = sim.posX + xShift + trickOffsetX;
      const finalY = sim.posY;

      if (rigRef.current) {
        const sStr = Math.abs(sim.scale - 1) > 0.005 ? ` scale(${sim.scale.toFixed(3)})` : "";
        rigRef.current.style.transform = `translate3d(${finalX.toFixed(1)}px, ${finalY.toFixed(1)}px, 0)${sStr}`;

        if (sim.mode === "entrance") {
          const u = clamp((nowMs - sim.entranceStartMs) / 260, 0, 1);
          rigRef.current.style.opacity = u.toFixed(2);
        } else {
          rigRef.current.style.opacity = "1";
        }

        const grabAttr = sim.mode === "grabbed" ? "true" : "false";
        if (grabAttr !== lastGrabAttr) {
          rigRef.current.dataset.grabbed = grabAttr;
          lastGrabAttr = grabAttr;
        }
        const airAttr = sim.mode === "airborne" || sim.mode === "tumble" ? "true" : "false";
        if (airAttr !== lastAirAttr) {
          rigRef.current.dataset.airborne = airAttr;
          lastAirAttr = airAttr;
        }
        const entAttr = sim.mode === "entrance" ? "true" : "false";
        if (entAttr !== lastEntAttr) {
          rigRef.current.dataset.entrance = entAttr;
          lastEntAttr = entAttr;
        }
      }

      const aimTarget = sim.assistTargetPoint ?? (sim.pointerActive ? { x: sim.pointerX, y: sim.pointerY } : null);

      const centerX = finalX + size * 0.5;
      if (sim.mode === "entrance") {
        sim.facingRight = sim.entEndX > sim.entStartX;
      } else if (sim.mode === "returning") {
        sim.facingRight = sim.targetX > sim.posX;
      } else if (sim.mode === "airborne" && Math.abs(sim.velX) > 90) {
        sim.facingRight = sim.velX > 0;
      } else if (aimTarget && Math.abs(aimTarget.x - centerX) > 36) {
        sim.facingRight = aimTarget.x > centerX;
      } else {
        sim.facingRight = document.documentElement.dir === "rtl";
      }

      const facingAttr = sim.facingRight ? "right" : "left";
      if (artWrapRef.current && facingAttr !== lastFacingAttr) {
        artWrapRef.current.dataset.facing = facingAttr;
        lastFacingAttr = facingAttr;
      }

      // Dynamic collision-free bubble placement (keeps inside viewport & clear of text!)
      syncBubblePlacement(finalX, finalY, false);

      const rawShoulderRatioX = (100 - VIEWBOX_MIN_X) / VIEWBOX_SIZE;
      const shoulderRatioX = sim.facingRight ? 1 - rawShoulderRatioX : rawShoulderRatioX;
      const shoulderRatioY = (88 - VIEWBOX_MIN_Y) / VIEWBOX_SIZE;
      const shoulderX = finalX + shoulderRatioX * size;
      const shoulderY = finalY + shoulderRatioY * size + hoverBob;

      if (aimTarget && sim.mode !== "grabbed" && sim.mode !== "airborne" && sim.mode !== "tumble" && sim.mode !== "fallen") {
        if (sim.focusSecret) {
          sim.targetAimDeg = 46;
          sim.targetEyeX = 2.4;
          sim.targetEyeY = -1.6;
        } else {
          const rawDx = aimTarget.x - shoulderX;
          const inward = Math.max(42, sim.facingRight ? rawDx : -rawDx);
          const dy = aimTarget.y - shoulderY;
          const desiredDeg = clamp((Math.atan2(-dy, inward) * 180) / Math.PI, -52, 56);
          sim.targetAimDeg = sim.pointerHoverHot || sim.assistTargetPoint ? desiredDeg : desiredDeg * 0.72;

          sim.targetEyeX = clamp(-((inward - 150) / 480), -2.5, 2.3);
          sim.targetEyeY = clamp(dy / 240, -2.2, 2.2);
        }
      } else if (sim.mode === "grabbed") {
        sim.targetAimDeg = 42;
        sim.targetEyeX = 0;
        sim.targetEyeY = 1.6;
      } else {
        sim.targetAimDeg = Math.sin(t * 1.1) * 5 - 8;
        sim.targetEyeX = -0.5;
        sim.targetEyeY = 0;
      }

      sim.aimDeg = lerp(sim.aimDeg, sim.targetAimDeg, 1 - Math.exp(-12 * dt));
      sim.eyeX = lerp(sim.eyeX, sim.targetEyeX, 1 - Math.exp(-14 * dt));
      sim.eyeY = lerp(sim.eyeY, sim.targetEyeY, 1 - Math.exp(-14 * dt));

      const assistTilt = sim.mode === "assist" ? clamp((sim.targetX - sim.posX) * 0.04, -10, 10) : 0;
      const velPitch = clamp(
        -sim.scrollVel * 0.42 +
          assistTilt +
          (sim.mode === "returning" ? clamp((sim.facingRight ? 1 : -1) * sim.velX * 0.025, -14, 14) : 0),
        -15,
        15,
      );
      const hoverPitch = sim.hoveredSelf ? 3.5 : Math.sin(t * 2.1 + 0.6) * 2.4 * idleFactor;
      if (sim.mode !== "entrance") {
        sim.pitch = lerp(sim.pitch, velPitch + hoverPitch + wobbleTilt, 1 - Math.exp(-10 * dt));
      }

      const velSquash = 1 - clamp(Math.abs(sim.scrollVel) * 0.002, 0, 0.06);
      sim.squash = lerp(sim.squash, velSquash, 1 - Math.exp(-9 * dt));

      const speedFactor = clamp(
        0.18 +
          Math.abs(sim.scrollVel) * 0.032 +
          Math.hypot(sim.velX, sim.velY) * 0.001 +
          trickThrusterBoost * 0.45 +
          (sim.mode === "entrance" ? 0.85 : 0),
        0.14,
        1.55,
      );
      sim.scarfLag = lerp(sim.scarfLag, sim.scrollVel * 0.55 + sim.velY * 0.05, 1 - Math.exp(-7 * dt));

      const totalSpin = sim.spinDeg + trickSpinDeg;
      const isDizzy = nowMs < sim.dizzyUntilMs;
      const isShakingNow = nowMs < sim.shakeAlertUntilMs;
      const swayTilt =
        sim.mode === "fallen" || isDizzy
          ? Math.sin(t * 11) * 4.5
          : isShakingNow
            ? Math.sin(t * 32) * 8
            : 0;
      const typeNod = nowMs < sim.typeNodUntilMs ? Math.sin((sim.typeNodUntilMs - nowMs) * 0.03) * 3.5 : 0;

      if (parts.trickHop) {
        parts.trickHop.setAttribute(
          "transform",
          `translate(0 ${(hoverBob + trickOffsetY).toFixed(2)}) rotate(${(totalSpin + swayTilt).toFixed(1)} 112 146)`,
        );
      }

      if (parts.boardTilt) {
        parts.boardTilt.setAttribute("transform", `rotate(${sim.pitch.toFixed(2)} 112 162)`);
      }

      if (parts.boardGroup) {
        parts.boardGroup.setAttribute("transform", `translate(0 ${sim.boardDropY.toFixed(1)})`);
      }

      if (parts.carpetWave) {
        const carpetTilt = Math.sin(t * 3.2) * 1.3 * idleFactor;
        parts.carpetWave.setAttribute("transform", `rotate(${carpetTilt.toFixed(2)} 112 156)`);
      }

      sim.carpetFlowOffset = (sim.carpetFlowOffset - dt * (18 + speedFactor * 44)) % 30;
      if (parts.carpetEmberFlow && parts.carpetEmberFlow instanceof SVGElement) {
        parts.carpetEmberFlow.style.strokeDashoffset = sim.carpetFlowOffset.toFixed(1);
      }

      if (parts.groundShadow && parts.groundShadow instanceof SVGElement) {
        const liftOffset = clamp(-(hoverBob + trickOffsetY) / 36, -0.25, 0.55);
        const sShadow = clamp(1 - liftOffset * 0.45, 0.52, 1.12);
        parts.groundShadow.setAttribute(
          "transform",
          `translate(112 202) scale(${sShadow.toFixed(3)} ${(sShadow * 0.92).toFixed(3)}) translate(-112 -202)`,
        );
        parts.groundShadow.style.opacity = clamp(0.95 - liftOffset * 0.65, 0.3, 1).toFixed(2);
      }

      if (parts.legsGroup) {
        parts.legsGroup.setAttribute("transform", `rotate(${sim.legDangle.toFixed(1)} 112 118)`);
      }

      if (parts.bodySquash) {
        const squashImpactY = 1 - sim.impactSquash;
        const squashImpactX = 1 + sim.impactSquash * 0.7;
        const syTotal = sim.squash * trickSquashY * squashImpactY;
        const sxTotal = (2 - sim.squash) * trickSquashX * squashImpactX;
        parts.bodySquash.setAttribute(
          "transform",
          `translate(112 156) scale(${sxTotal.toFixed(3)} ${syTotal.toFixed(3)}) translate(-112 -156)`,
        );
      }

      if (parts.torsoLean) {
        const leanDeg = clamp(
          sim.pitch * -0.35 + (sim.pointerHoverHot || sim.assistTargetPoint ? -5 : 0),
          -12,
          11,
        );
        parts.torsoLean.setAttribute("transform", `rotate(${leanDeg.toFixed(2)} 110 120)`);
      }

      if (parts.headLook) {
        const headBob = Math.sin(t * 2.55 - 0.55) * 1.4 * idleFactor + typeNod;
        const headTilt = clamp(-sim.aimDeg * 0.18 + Math.sin(t * 1.6) * 1.5, -12, 12);
        parts.headLook.setAttribute(
          "transform",
          `translate(0 ${headBob.toFixed(2)}) rotate(${headTilt.toFixed(2)} 107 80)`,
        );
      }

      if (parts.hairLock) {
        const hairWave = Math.sin(t * 6.5) * (3.5 * speedFactor) + sim.scarfLag * 0.35;
        parts.hairLock.setAttribute("transform", `rotate(${hairWave.toFixed(1)} 88 40)`);
      }

      if (parts.eyePupils) {
        parts.eyePupils.setAttribute(
          "transform",
          `translate(${sim.eyeX.toFixed(2)} ${sim.eyeY.toFixed(2)})`,
        );
      }

      const setOpacity = (node: Element | null, val: string) => {
        if (node && node instanceof SVGElement) node.style.opacity = val;
      };

      const blinking = !isDizzy && !sim.hoveredSelf && t >= sim.nextBlinkAt && t <= sim.nextBlinkAt + 0.13;
      if (t > sim.nextBlinkAt + 0.14) {
        sim.nextBlinkAt = t + 3.0 + (Math.sin(t * 17.3) * 0.5 + 0.5) * 2.4;
      }

      const showWink =
        !isDizzy &&
        sim.trickKind === "winkSalute" &&
        sim.mode !== "grabbed" &&
        sim.mode !== "airborne" &&
        sim.mode !== "tumble" &&
        sim.mode !== "fallen";

      const showHappyEyes =
        !isDizzy &&
        !showWink &&
        (sim.hoveredSelf || sim.mode === "resting") &&
        sim.mode !== "grabbed" &&
        sim.mode !== "airborne" &&
        sim.mode !== "tumble" &&
        sim.mode !== "fallen";

      setOpacity(parts.eyesDizzy, isDizzy ? "1" : "0");
      setOpacity(parts.eyesWink, showWink ? "1" : "0");
      setOpacity(parts.eyesHappy, showHappyEyes ? "1" : "0");
      setOpacity(parts.eyesBlink, blinking && !showWink ? "1" : "0");
      setOpacity(parts.eyesOpen, !isDizzy && !showWink && !showHappyEyes && !blinking ? "1" : "0");

      if (isDizzy || sim.mode === "fallen") {
        const spinAngle = (t * 380) % 360;
        parts.dizzySpiralL?.setAttribute("transform", `rotate(${spinAngle.toFixed(1)} 91.2 51.8)`);
        parts.dizzySpiralR?.setAttribute("transform", `rotate(${(-spinAngle * 1.08).toFixed(1)} 107.2 52)`);
      }

      const isFallenDazed = sim.mode === "fallen" || sim.trickKind === "wobble7";
      const isSurprisedO =
        !isFallenDazed &&
        (sim.mode === "grabbed" ||
          sim.mode === "airborne" ||
          sim.mode === "tumble" ||
          isDizzy ||
          isShakingNow ||
          sim.trickKind === "wobble6");
      const isBigGrin =
        !isFallenDazed &&
        !isSurprisedO &&
        (sim.hoveredSelf ||
          sim.mode === "resting" ||
          sim.mode === "entrance" ||
          sim.trickKind === "doubleRoll" ||
          sim.trickKind === "meteorBoost" ||
          sim.trickKind === "supernova");

      setOpacity(parts.mouthDazed, isFallenDazed ? "1" : "0");
      setOpacity(parts.mouthO, isSurprisedO ? "1" : "0");
      setOpacity(parts.mouthGrin, isBigGrin ? "1" : "0");
      setOpacity(parts.mouthSmile, !isFallenDazed && !isSurprisedO && !isBigGrin ? "1" : "0");

      if (parts.dizzyStars) {
        setOpacity(parts.dizzyStars, isDizzy || sim.mode === "fallen" ? "1" : "0");
        if (isDizzy || sim.mode === "fallen") {
          const orbX = Math.sin(t * 7.5) * 8;
          const orbY = Math.cos(t * 7.5) * 3;
          parts.dizzyStars.setAttribute("transform", `translate(${orbX.toFixed(1)} ${orbY.toFixed(1)})`);
        }
      }

      if (parts.smokePuffs) {
        const showSmoke =
          sim.mode === "tumble" ||
          sim.mode === "fallen" ||
          sim.trickKind === "wobble7" ||
          nowMs < sim.landingDustUntilMs;
        setOpacity(parts.smokePuffs, showSmoke ? "0.9" : "0");
        if (showSmoke) {
          const sy = -(Math.sin(t * 9) + 1) * 4;
          parts.smokePuffs.setAttribute("transform", `translate(0 ${sy.toFixed(1)})`);
        }
      }

      if (parts.eyebrows) {
        const browShift =
          sim.hoveredSelf || sim.pointerHoverHot || isSurprisedO || sim.assistTargetPoint ? -1.8 : 0;
        parts.eyebrows.setAttribute("transform", `translate(0 ${browShift.toFixed(1)})`);
      }

      if (parts.capeOuter) {
        const capeWave = Math.sin(t * 5.2) * (5.8 * speedFactor) + sim.scarfLag * 0.55;
        const capeStretch = 1 + clamp(speedFactor * 0.08, 0, 0.16);
        parts.capeOuter.setAttribute(
          "transform",
          `translate(116 86) rotate(${capeWave.toFixed(1)}) scale(${capeStretch.toFixed(3)} 1) translate(-116 -86)`,
        );
      }

      if (parts.capeInner) {
        const innerWave = Math.sin(t * 5.2 - 0.85) * (7 * speedFactor) + sim.scarfLag * 0.7;
        parts.capeInner.setAttribute("transform", `rotate(${innerWave.toFixed(1)} 118 89)`);
      }

      if (parts.capeTail) {
        const tailWave = Math.sin(t * 5.2 - 1.55) * (9.5 * speedFactor) + sim.scarfLag * 0.85;
        parts.capeTail.setAttribute("transform", `rotate(${tailWave.toFixed(1)} 180 78)`);
      }

      if (parts.tasselFront) {
        const tf = Math.sin(t * 6.1) * (8 * speedFactor) + sim.scarfLag * 0.4;
        parts.tasselFront.setAttribute("transform", `rotate(${tf.toFixed(1)} 28 151)`);
      }
      if (parts.tasselBack) {
        const tb = Math.sin(t * 6.1 - 0.9) * (9 * speedFactor) + sim.scarfLag * 0.5;
        parts.tasselBack.setAttribute("transform", `rotate(${tb.toFixed(1)} 190 148)`);
      }

      if (parts.backArm) {
        const armRaise =
          sim.mode === "grabbed" || sim.mode === "tumble" || sim.trickKind === "supernova"
            ? -45
            : sim.mode === "entrance"
              ? -24
              : 0;
        const flail = sim.mode === "tumble" || isShakingNow ? Math.sin(t * 22) * 28 : 0;
        const backSwing = armRaise + flail - sim.pitch * 0.7 + Math.sin(t * 2.55 + 1.2) * 5;
        parts.backArm.setAttribute("transform", `rotate(${backSwing.toFixed(1)} 120 89)`);
      }

      if (parts.pointUpperArm && parts.pointForearm) {
        const waving =
          sim.hoveredSelf ||
          sim.trickKind === "winkSalute" ||
          sim.trickKind === "supernova" ||
          sim.mode === "grabbed" ||
          sim.mode === "tumble";
        setOpacity(parts.handPoint, waving ? "0" : "1");
        setOpacity(parts.handWave, waving ? "1" : "0");
        if (waving) {
          const speed = sim.mode === "tumble" || isShakingNow ? 22 : 10.5;
          const waveShoulder = (sim.mode === "grabbed" || sim.mode === "tumble" ? 56 : 42) + Math.sin(t * 7) * 5;
          const waveElbow = 26 + Math.sin(t * speed) * 20;
          parts.pointUpperArm.setAttribute("transform", `rotate(${waveShoulder.toFixed(1)} 100 88)`);
          parts.pointForearm.setAttribute("transform", `rotate(${waveElbow.toFixed(1)} 83 95)`);
        } else {
          const upperDeg = sim.aimDeg * 0.72 + Math.sin(t * 2.55 - 0.3) * 2.5;
          const foreDeg = sim.aimDeg * 0.28 + (sim.pointerHoverHot || sim.assistTargetPoint ? 0 : -4);
          parts.pointUpperArm.setAttribute("transform", `rotate(${upperDeg.toFixed(1)} 100 88)`);
          parts.pointForearm.setAttribute("transform", `rotate(${foreDeg.toFixed(1)} 83 95)`);
        }
      }

      if (parts.emberTip) {
        const activePoint = sim.pointerHoverHot || Boolean(sim.assistTargetPoint);
        const pulse = activePoint
          ? 1.18 + Math.sin(t * 10) * 0.24 + (nowMs < sim.typeNodUntilMs ? 0.3 : 0)
          : 0.78 + Math.sin(t * 4) * 0.1;
        const starRot = activePoint ? (t * 85) % 360 : Math.sin(t * 2.2) * 14;
        parts.emberTip.setAttribute(
          "transform",
          `translate(48 98.4) rotate(${starRot.toFixed(1)}) scale(${pulse.toFixed(2)}) translate(-48 -98.4)`,
        );
      }

      if (parts.thrusterGlow) {
        if (sim.mode === "tumble" || sim.mode === "fallen") {
          setOpacity(parts.thrusterGlow, "0.1");
        } else {
          setOpacity(parts.thrusterGlow, "1");
          const flareY =
            0.85 +
            Math.min(0.68, Math.abs(sim.scrollVel) * 0.025 + trickThrusterBoost * 0.65) +
            Math.sin(t * 14) * 0.09;
          parts.thrusterGlow.setAttribute(
            "transform",
            `translate(112 172) scale(1 ${flareY.toFixed(2)}) translate(-112 -172)`,
          );
        }
      }

      if (parts.sparks) {
        const sparkJitterX =
          (Math.sin(t * 8.4) + 1) * 0.5 * (4 + Math.abs(sim.scrollVel) * 0.2 + trickThrusterBoost * 6);
        const sparkScale = clamp(0.75 + Math.abs(sim.scrollVel) * 0.03 + trickThrusterBoost * 0.3, 0.75, 1.55);
        parts.sparks.setAttribute(
          "transform",
          `translate(${sparkJitterX.toFixed(1)} ${(-sim.scarfLag * 0.25).toFixed(1)}) scale(${sparkScale.toFixed(2)})`,
        );
      }

      if (parts.burstRing && parts.burstRing instanceof SVGElement) {
        if (nowMs < sim.burstUntilMs) {
          const remain = (sim.burstUntilMs - nowMs) / 1150;
          const p = 1 - clamp(remain, 0, 1);
          const scale = 0.65 + p * 0.85;
          parts.burstRing.style.opacity = String(clamp(Math.sin(p * Math.PI) * 1.2, 0, 1));
          parts.burstRing.setAttribute(
            "transform",
            `translate(112 90) scale(${scale.toFixed(2)}) rotate(${(p * 38).toFixed(1)}) translate(-112 -90)`,
          );
        } else {
          parts.burstRing.style.opacity = "0";
        }
      }

      rafId = window.requestAnimationFrame(frame);
    };

    rafId = window.requestAnimationFrame(frame);

    return () => {
      document.documentElement.classList.remove("cs-grabbing-page");
      window.clearTimeout(introTimer);
      if (scrollSettleTimer) window.clearTimeout(scrollSettleTimer);
      if (commentTimer) window.clearTimeout(commentTimer);
      if (dwellTimer) window.clearTimeout(dwellTimer);
      if (focusOutTimer) window.clearTimeout(focusOutTimer);
      window.cancelAnimationFrame(rafId);
      io.disconnect();
      ro.disconnect();
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerleave", onPointerLeave);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("input", onFormInput, true);
      window.removeEventListener("resize", onResize);
    };
  }, [eligible, dismissed, isAr, pathname, flashWhisper]);

  useEffect(() => {
    return () => {
      if (hideWhisperTimerRef.current) window.clearTimeout(hideWhisperTimerRef.current);
    };
  }, []);

  const triggerClickCombo = useCallback(() => {
    const sim = simRef.current;
    if (sim.mode === "tumble" || sim.mode === "fallen") return;
    if (sim.mode === "entrance") {
      sim.mode = "cruise";
      sim.scale = 1;
      entranceDoneRef.current = true;
    }

    const now = performance.now();
    if (now - sim.lastClickMs <= 3200) {
      sim.comboCount += 1;
    } else {
      sim.comboCount = 1;
    }
    sim.lastClickMs = now;
    sim.trickStartMs = now;

    if (sim.comboCount === 1) {
      const baseCycle: TrickKind[] = ["flip", "manual", "winkSalute"];
      const kind = baseCycle[sim.relaxedClickIndex % baseCycle.length];
      sim.relaxedClickIndex += 1;
      sim.trickKind = kind;
      if (kind === "flip") {
        flashWhisper(isAr ? "شقلبة في الهوا!" : "Mid-air kick-flip!", 2600, true);
      } else if (kind === "manual") {
        flashWhisper(isAr ? "توازن بركاني!" : "Volcanic nose-manual!", 2600, true);
      } else {
        flashWhisper(isAr ? "أهلاً بك يا هندسة!" : "Hey there! Need a quote?", 2600, true);
      }
    } else if (sim.comboCount === 2) {
      sim.trickKind = "doubleRoll";
      flashWhisper(isAr ? "حركة مزدوجة ×2!" : "Double barrel-roll ×2!", 2800, true);
    } else if (sim.comboCount === 3) {
      sim.trickKind = "meteorBoost";
      flashWhisper(isAr ? "دفعة الجمر الصاروخية ×3!" : "Magma overdrive jet ×3!", 2800, true);
    } else if (sim.comboCount === 4) {
      sim.trickKind = "dizzySpin";
      sim.dizzyUntilMs = now + 2200;
      flashWhisper(isAr ? "دوّختني يا عم! ×4" : "Whoa, spinning dizzy! ×4", 3000, false);
    } else if (sim.comboCount === 5) {
      sim.trickKind = "supernova";
      sim.burstUntilMs = now + 1150;
      sim.dizzyUntilMs = -1;
      flashWhisper(isAr ? "وضع الأسطورة ×5!!" : "SUPER COMBO ×5!!", 3200, true);
    } else if (sim.comboCount === 6) {
      sim.trickKind = "wobble6";
      sim.dizzyUntilMs = now + 2200;
      flashWhisper(isAr ? "استنى شوية اللوح هيفصل!! ×6" : "Slow down! Board overloading ×6!!", 2600, false);
    } else if (sim.comboCount === 7) {
      sim.trickKind = "wobble7";
      sim.dizzyUntilMs = now + 2400;
      flashWhisper(isAr ? "هقع خلاص، كفاية ضغط!! ×7" : "Hold on, engines smoking!! ×7", 2600, false);
    } else {
      sim.trickKind = "none";
      sim.mode = "tumble";
      sim.hoveredSelf = false;
      sim.velX = isAr ? 95 : -95;
      sim.velY = -190;
      sim.spinVel = isAr ? 540 : -540;
      sim.dizzyUntilMs = now + 3500;
      flashWhisper(isAr ? "يا ساتر.. اللوح فصل! ×8" : "Whoa—engine stalled!! ×8", 1600, false);
    }
  }, [flashWhisper, isAr]);

  const handleCharacterHover = (entering: boolean) => {
    const sim = simRef.current;
    sim.hoveredSelf = entering;
    if (
      entering &&
      sim.mode !== "grabbed" &&
      sim.mode !== "airborne" &&
      sim.mode !== "tumble" &&
      sim.mode !== "fallen"
    ) {
      flashWhisper(
        isAr ? "امسكني، رجّني، ارميني، أو اضغط بسرعة!" : "Grab, shake, toss, or spam-click me!",
        0,
        true,
      );
    } else if (!entering && sim.mode !== "grabbed" && sim.mode !== "fallen") {
      if (hideWhisperTimerRef.current) window.clearTimeout(hideWhisperTimerRef.current);
      hideWhisperTimerRef.current = window.setTimeout(() => {
        if (!simRef.current.focusedEl) {
          setWhisperVisible(false);
        }
      }, 1200);
    }
  };

  if (!eligible) return null;

  if (dismissed) {
    return (
      <div className="cs-layer">
        <button
          type="button"
          onClick={() => setDismissedPref(false)}
          className="cs-dock"
          aria-label={isAr ? "إظهار شخصية CodeLava التفاعلية" : "Show CodeLava interactive companion"}
        >
          <span className="cs-dock-code" aria-hidden="true">
            &lt;/&gt;
          </span>
          <span>{isAr ? "إظهار المستكشف" : "Guide"}</span>
        </button>
      </div>
    );
  }

  return (
    <div className="cs-layer">
      <div
        ref={rigRef}
        className="cs-rig"
        onMouseEnter={() => handleCharacterHover(true)}
        onMouseLeave={() => handleCharacterHover(false)}
      >
        <div
          ref={whisperRef}
          className="cs-whisper"
          data-pos="above"
          data-side={isAr ? "right" : "left"}
          data-align="center"
          data-visible={whisperVisible ? "true" : "false"}
          data-interactive={showCtaLink ? "true" : "false"}
        >
          <span className="cs-whisper-main">
            <span className="cs-whisper-dot" aria-hidden="true" />
            <span className="cs-whisper-text">{whisperText}</span>
          </span>
          {showCtaLink && (
            <Link href={`/${locale}/quote`} className="cs-whisper-link">
              {isAr ? "ابدأ مشروعك" : "Get quote"}
            </Link>
          )}
        </div>

        <button
          type="button"
          className="cs-trigger"
          aria-label={
            isAr
              ? "شخصية مستكشف CodeLava — اضغط للحركات أو اسحب وارمي"
              : "CodeLava surf companion — click for combos or drag to throw"
          }
          onPointerDown={(e) => {
            if (e.pointerType === "mouse" && e.button !== 0) return;
            const sim = simRef.current;
            if (sim.mode === "tumble" || sim.mode === "fallen") return;
            sim.pointerDown = true;
            sim.wasDragged = false;
            sim.dragStartX = e.clientX;
            sim.dragStartY = e.clientY;
            const size = sim.rigSize;
            sim.grabOffsetX = clamp(e.clientX - sim.posX, 12, size - 12);
            sim.grabOffsetY = clamp(e.clientY - sim.posY, 12, size - 12);
            sim.dragSamples = [{ x: sim.posX, y: sim.posY, t: performance.now() }];
            sim.bounceCount = 0;
            sim.impactEnergy = 0;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore synthetic capture constraints
            }
          }}
          onPointerUp={(e) => {
            const sim = simRef.current;
            document.documentElement.classList.remove("cs-grabbing-page");
            if (!sim.pointerDown) return;
            sim.pointerDown = false;
            try {
              if (e.currentTarget.hasPointerCapture(e.pointerId)) {
                e.currentTarget.releasePointerCapture(e.pointerId);
              }
            } catch {
              // Ignore
            }
            e.currentTarget.blur();

            if (sim.wasDragged) {
              const now = performance.now();
              const samples = sim.dragSamples;
              const oldest = samples[0] ?? { x: sim.posX, y: sim.posY, t: now };
              const latest = samples[samples.length - 1] ?? { x: sim.posX, y: sim.posY, t: now };
              const dtSec = Math.max(0.016, (latest.t - oldest.t) / 1000);
              const throwVx = clamp((latest.x - oldest.x) / dtSec, -1800, 1800);
              const throwVy = clamp((latest.y - oldest.y) / dtSec, -1800, 1800);
              const speed = Math.hypot(throwVx, throwVy);

              sim.mode = "airborne";
              sim.velX = speed > 130 ? throwVx : isAr ? 80 : -80;
              sim.velY = speed > 130 ? throwVy : -140;
              sim.spinVel = sim.throwShaken ? (isAr ? 620 : -620) : clamp(sim.velX * 0.42, -480, 480);
              sim.bounceCount = 0;
              sim.impactEnergy = 0;
              if (speed > 450) {
                flashWhisper(
                  sim.throwShaken
                    ? isAr
                      ? "انا مش شايف قدّامي!!"
                      : "Dizzy launch!!"
                    : isAr
                      ? "ويييييي!!"
                      : "Weeeee!!",
                  1600,
                  false,
                );
              }
            } else {
              triggerClickCombo();
            }
          }}
          onPointerCancel={() => {
            document.documentElement.classList.remove("cs-grabbing-page");
            const sim = simRef.current;
            if (sim.pointerDown) {
              sim.pointerDown = false;
              if (sim.wasDragged) {
                sim.mode = "returning";
              }
            }
          }}
          onClick={(e) => {
            if (e.detail === 0) {
              triggerClickCombo();
            }
          }}
        >
          <span ref={artWrapRef} className="cs-art-wrap" data-facing={isAr ? "right" : "left"}>
            <CodeSurferArt svgRef={svgRef} />
          </span>
        </button>

        <button
          type="button"
          onClick={() => {
            setWhisperVisible(false);
            setDismissedPref(true);
          }}
          className="cs-dismiss"
          aria-label={isAr ? "إخفاء المستكشف" : "Hide companion"}
          title={isAr ? "إخفاء المستكشف" : "Hide companion"}
        >
          <X size={12} strokeWidth={2.5} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}

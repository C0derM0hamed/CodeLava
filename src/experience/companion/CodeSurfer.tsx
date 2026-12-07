"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { X } from "lucide-react";
import { CodeSurferArt } from "./CodeSurferArt";
import { MASCOT_RIG, MASCOT_SOURCE } from "./mascot-rig";
import "./code-surfer.css";

export interface CodeSurferProps {
  locale: string;
}

type CompanionMode =
  | "idle"
  | "following"
  | "hovering"
  | "focusing"
  | "bottom"
  | "yawning"
  | "sleeping";

type WhisperSide = "left" | "right" | "above" | "below";
type Point = { x: number; y: number };
type Rect = { left: number; top: number; right: number; bottom: number };

const DISMISS_STORAGE_KEY = "codelava:surfer-dismissed";
/** Touch screens: how long scrolling must pause before the mascot visits a card, and the minimum gap between visits. */
const TOUCH_SETTLE_MS = 200;
const TOUCH_VISIT_GAP = 650;
// While the visitor keeps scrolling, hop to the card in view this often (touch only).
const TOUCH_HOP_MS = 850;
const TOUCH_HOP_MAX_SCROLL = 1500;

/** `?csdebug=1` shows a small live panel with the mascot's inputs, for diagnosing real phones. */
const csDebug: Record<string, string | number | boolean> = {};
const dbg = (key: string, value: string | number | boolean) => {
  csDebug[key] = value;
};
function mountDebugPanel(rig: HTMLElement): (() => void) | undefined {
  if (!/[?&]csdebug\b/.test(window.location.search)) return undefined;
  const el = document.createElement("pre");
  el.style.cssText =
    "position:fixed;top:4px;left:4px;z-index:2147483647;margin:0;padding:6px 8px;max-width:calc(100vw - 8px);" +
    "font:10px/1.35 monospace;color:#fff;background:rgb(0 0 0 / .82);border-radius:6px;pointer-events:none;white-space:pre-wrap;direction:ltr;text-align:left";
  document.body.appendChild(el);
  let frames = 0;
  let fps = 0;
  let last = performance.now();
  let raf = 0;
  const count = () => {
    frames++;
    const now = performance.now();
    if (now - last >= 1000) {
      fps = Math.round((frames * 1000) / (now - last));
      frames = 0;
      last = now;
    }
    raf = requestAnimationFrame(count);
  };
  raf = requestAnimationFrame(count);
  const timer = window.setInterval(() => {
    const t = /translate3d\(([-\d.]+)px, ([-\d.]+)px/.exec(rig.style.transform);
    const lines = {
      ...csDebug,
      fps,
      pos: t ? `${Math.round(+t[1])},${Math.round(+t[2])}` : "?",
      opacity: rig.style.opacity || "1",
      mode: rig.dataset.mode || "",
      scrollY: Math.round(window.scrollY),
      vw: window.innerWidth,
      vh: window.innerHeight,
    };
    el.textContent = Object.entries(lines).map(([k, v]) => `${k}: ${v}`).join("\n") + "\n" + navigator.userAgent.slice(0, 90);
  }, 250);
  return () => {
    window.clearInterval(timer);
    cancelAnimationFrame(raf);
    el.remove();
  };
}

const CARD_SELECTOR = [
  ".home-svc-card",
  ".service-card",
  ".svc-tile-card",
  ".hs-tech-tile",
  ".tech-console-tile",
  "[data-portfolio-card]",
  ".wk-card",
  ".hs-work-frame",
  "[data-work-card]",
  "[data-project-card]",
  "[data-technology-card]",
].join(", ");

const FORM_FIELD_SELECTOR =
  'input:not([type="hidden"]):not([tabindex="-1"]), textarea, select, form button[type="button"][aria-pressed], form [role="radio"], form [role="checkbox"]';

const BUTTON_CLICK_SELECTOR =
  'button, a[role="button"], [type="submit"], a.btn, [class*="btn-"], [data-button]';

const FORM_COPY = {
  password: { en: "Secret password — looking away.", ar: "بيانات سرية — مش هبص يا عم!" },
  email: { en: "Drop your email so we can reply fast.", ar: "اكتب إيميلك هنا عشان نردّ عليك بسرعة." },
  phone: { en: "Phone or WhatsApp for quick reach.", ar: "رقم تليفونك أو واتساب للتواصل المباشر." },
  name: { en: "Pop your name right here.", ar: "اكتب اسمك هنا — تشرفنا بك!" },
  company: { en: "Company or project name — optional.", ar: "اسم شركتك أو مشروعك — اختياري." },
  budget: { en: "Budget helps us shape the smartest scope.", ar: "الميزانية بتساعدنا نقترح أنسب معمارية." },
  timeline: { en: "When are you aiming to launch?", ar: "حابب تطلق المشروع في قد إيه؟" },
  country: { en: "Select your country and currency.", ar: "اختر بلدك لتحديد التوقيت والعملة." },
  message: { en: "Tell me about your idea — I’m listening.", ar: "احكي لي فكرتك بالتفصيل — أنا متابعك!" },
  service: { en: "Pick the services your project needs.", ar: "اختار الخدمات اللي تناسب مشروعك!" },
  choice: { en: "Great choice — pick what fits your project.", ar: "اختيار ذكي — كمّل تحديد احتياجاتك!" },
  default: { en: "Type away — I’m right here.", ar: "اكتب بياناتك هنا، أنا متابعك." },
} as const;

const BOTTOM_COPY = {
  en: "Ready to build something fiery? Let’s talk!",
  ar: "جاهز نبدأ مشروعك الجاي؟ خلّينا نتكلم!",
} as const;

const PARTICLE_POOL_SIZE = 10;
const TRAIL_GLYPHS = ["</>", "{ }", "0", "1", "✦", "•"] as const;
const BURST_GLYPHS = ["</>", "{ }", "1", "0", "✦", "⚡"] as const;

const INACTIVITY_SLEEP_MS = 25_000;
const IDLE_AFTER_MOVE_MS = 2_000;
const FAST_SPEED_THRESHOLD = 260;
const TURN_DURATION = 0.34;
const TURN_MIN_WIDTH = 0.16;
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;

function clamp(value: number, min: number, max: number): number {
  return Math.min(Math.max(value, min), max);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function shorten(text: string, maxLength = 26): string {
  const clean = text.replace(/\s+/g, " ").trim();
  return clean.length <= maxLength ? clean : `${clean.slice(0, maxLength - 1).trimEnd()}…`;
}

function getMascotDimensions(viewportWidth: number): { width: number; height: number } {
  const width = viewportWidth < 640 ? 110 : viewportWidth < 1024 ? 148 : 168;
  return { width, height: Math.round(width / MASCOT_SOURCE.aspectRatio) };
}

function getDockPoint(vw: number, vh: number, w: number, h: number, isAr: boolean): Point {
  const marginX = vw < 640 ? 12 : 20;
  // Sit above the floating WhatsApp button (.wa-fab: 50px at 18px from the bottom, same inline-end side).
  const marginY = vw < 640 ? 76 : 82;
  return {
    x: isAr ? marginX : Math.max(marginX, vw - w - marginX),
    y: Math.max(marginY, vh - h - marginY),
  };
}

function isBubbleInsideViewport(
  point: Point,
  w: number,
  h: number,
  side: WhisperSide,
  vw: number,
  vh: number,
): boolean {
  const bubbleW = bubbleWidth(vw);
  const bubbleH = 74;
  const gap = 12;
  const margin = 10;
  if (side === "left") return point.x - bubbleW - gap >= margin;
  if (side === "right") return point.x + w + bubbleW + gap <= vw - margin;
  // Above/below bubbles are slid sideways to stay on screen (see bubbleShift), so only the vertical room matters.
  return side === "above"
    ? point.y - gap - bubbleH >= margin
    : point.y + h + gap + bubbleH <= vh - margin;
}

function bubbleWidth(vw: number): number {
  // Mirrors .cs-whisper max-width (smaller on phones).
  return vw < 640 ? Math.min(216, vw - 24) : Math.min(268, vw - 28);
}

/** Horizontal slide (px) that keeps a centred above/below bubble inside the viewport. */
function bubbleShift(point: Point, w: number, vw: number, side: WhisperSide): number {
  if (side !== "above" && side !== "below") return 0;
  const bw = bubbleWidth(vw);
  const left = point.x + w / 2 - bw / 2;
  return Math.round(clamp(left, 10, Math.max(10, vw - 10 - bw)) - left);
}

function chooseWhisperSide(point: Point, w: number, h: number, vw: number, vh: number, isAr: boolean): WhisperSide {
  const order: WhisperSide[] = isAr
    ? ["right", "left", "above", "below"]
    : ["left", "right", "above", "below"];
  return order.find((side) => isBubbleInsideViewport(point, w, h, side, vw, vh)) ?? "above";
}

function getCardPerch(
  target: Rect,
  vw: number,
  vh: number,
  w: number,
  h: number,
  isAr: boolean,
  targetEl: HTMLElement | null = null,
): { point: Point; side: WhisperSide; faceTargetDir: 1 | -1 } {
  const margin = 12;
  const gap = 16;
  const centerY = clamp(target.top + (target.bottom - target.top - h) / 2, margin, Math.max(margin, vh - h - margin));
  const centerX = clamp(target.left + (target.right - target.left - w) / 2, margin, Math.max(margin, vw - w - margin));

  const rightX = target.right + gap;
  const leftX = target.left - w - gap;
  const roomRight = vw - target.right - margin;
  const roomLeft = target.left - margin;

  const preferRightFirst = isAr ? roomLeft < w + gap : roomRight >= roomLeft;

  const candidates: Array<{ point: Point; side: WhisperSide; faceTargetDir: 1 | -1 }> = preferRightFirst
    ? [
        { point: { x: rightX, y: centerY }, side: "right", faceTargetDir: -1 },
        { point: { x: leftX, y: centerY }, side: "left", faceTargetDir: 1 },
        { point: { x: centerX, y: target.top - h - gap }, side: "above", faceTargetDir: isAr ? -1 : 1 },
      ]
    : [
        { point: { x: leftX, y: centerY }, side: "left", faceTargetDir: 1 },
        { point: { x: rightX, y: centerY }, side: "right", faceTargetDir: -1 },
        { point: { x: centerX, y: target.top - h - gap }, side: "above", faceTargetDir: isAr ? -1 : 1 },
      ];

  // Other cards/articles on screen: a side perch must not land on top of a neighbouring card.
  const nests = (a: Rect, b: Rect) => a.left <= b.left + 1 && a.top <= b.top + 1 && a.right >= b.right - 1 && a.bottom >= b.bottom - 1;
  // Also treat the hovered card's siblings inside its showcase wrapper (e.g. the project details panel) as blockers.
  const wrapper = targetEl?.parentElement?.closest<HTMLElement>("article, li");
  const siblingPanels = wrapper
    ? Array.from(wrapper.children).filter((el): el is HTMLElement => el instanceof HTMLElement && !el.contains(targetEl))
    : [];
  const blockers: Rect[] = [...Array.from(document.querySelectorAll<HTMLElement>(`${CARD_SELECTOR}, article`)), ...siblingPanels]
    .map((el) => el.getBoundingClientRect())
    .filter((r) => r.width > 0 && r.bottom > 0 && r.top < vh && !nests(r, target) && !nests(target, r));
  const overlapsBlocker = (p: Point) =>
    blockers.some((r) => p.x < r.right && p.x + w > r.left && p.y < r.bottom && p.y + h > r.top);

  for (const cand of candidates) {
    const inside =
      cand.point.x >= margin &&
      cand.point.y >= margin &&
      cand.point.x + w <= vw - margin &&
      cand.point.y + h <= vh - margin &&
      !overlapsBlocker(cand.point);
    if (inside) {
      return {
        point: cand.point,
        side: chooseWhisperSide(cand.point, w, h, vw, vh, isAr),
        faceTargetDir: cand.faceTargetDir,
      };
    }
  }

  // Wide cards leave no room beside them: perch on a corner edge (mostly outside the card)
  // instead of landing on top of the card's content.
  const cornerInset = 10;
  const startX = isAr ? target.left + cornerInset : target.right - w - cornerInset;
  const endX = isAr ? target.right - w - cornerInset : target.left + cornerInset;
  const corners: Point[] = [
    { x: startX, y: target.top - h * 0.8 },
    { x: endX, y: target.top - h * 0.8 },
    { x: startX, y: target.bottom - h * 0.2 },
    { x: endX, y: target.bottom - h * 0.2 },
  ];
  const corner =
    corners.find((c) => c.x >= margin && c.y >= margin && c.x + w <= vw - margin && c.y + h <= vh - margin) ?? {
      x: clamp(startX, margin, Math.max(margin, vw - w - margin)),
      y: clamp(target.top - h * 0.66, margin, Math.max(margin, vh - h - margin)),
    };
  const targetCenterX = (target.left + target.right) / 2;
  return {
    point: corner,
    side: chooseWhisperSide(corner, w, h, vw, vh, isAr),
    faceTargetDir: targetCenterX >= corner.x + w / 2 ? 1 : -1,
  };
}

/** Touch screens: the not-yet-visited card that is mostly on screen and closest to the viewport centre. */
function findCardInView(vh: number, visited: WeakSet<HTMLElement>): HTMLElement | null {
  const mid = vh / 2;
  let best: HTMLElement | null = null;
  let bestDist = Infinity;
  for (const el of document.querySelectorAll<HTMLElement>(CARD_SELECTOR)) {
    if (el.closest(".cs-layer") || visited.has(el)) continue;
    const r = el.getBoundingClientRect();
    if (r.width === 0 || r.height === 0) continue;
    const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
    if (visible < Math.min(r.height, vh) * 0.7) continue;
    const dist = Math.abs((r.top + r.bottom) / 2 - mid);
    if (dist < bestDist) {
      best = el;
      bestDist = dist;
    }
  }
  return best;
}

function describeCard(card: HTMLElement, isAr: boolean): { text: string; cta: boolean; isProject: boolean } {
  const titleNode =
    card.querySelector("h2, h3, h4, [data-card-title]") ??
    card.parentElement?.closest("article, [data-portfolio-card], .wk-card, li")?.querySelector("h2, h3, h4, [data-card-title]");
  const title = shorten(titleNode?.textContent || card.getAttribute("aria-label") || "", 26);
  const signature =
    `${card.className} ${card.closest("section")?.id || ""} ${card.closest("section")?.getAttribute("aria-labelledby") || ""}`.toLowerCase();

  if (signature.includes("tech")) {
    return {
      text: isAr
        ? `بنبني مشاريع سريعة بتقنية ${title || "مناسبة"}.`
        : `Production-ready work with ${title || "the right stack"}.`,
      cta: false,
      isProject: true,
    };
  }
  if (
    signature.includes("work") ||
    signature.includes("portfolio") ||
    signature.includes("project") ||
    card.matches("[data-portfolio-card], .wk-card, .hs-work-frame, [data-work-card], [data-project-card]")
  ) {
    return {
      text: isAr ? `${title || "مشروع"} — شغل حقيقي اتسلّم.` : `${title || "This project"} — shipped for real.`,
      cta: true,
      isProject: true,
    };
  }
  return {
    text: isAr ? `${title || "الخدمة دي"} — اضغط لتفاصيلها.` : `${title || "This service"} — click to explore.`,
    cta: true,
    isProject: true,
  };
}

function describeField(field: HTMLElement, isAr: boolean): { text: string; isPassword: boolean } {
  const name = `${field.getAttribute("name") || ""} ${field.id} ${field.getAttribute("type") || ""}`.toLowerCase();
  const isPassword = name.includes("password");
  const key = isPassword
    ? "password"
    : name.includes("email")
      ? "email"
      : name.includes("phone") || name.includes("whatsapp") || name.includes("tel")
        ? "phone"
        : name.includes("company")
          ? "company"
          : name.includes("name")
            ? "name"
            : name.includes("budget")
              ? "budget"
              : name.includes("timeline")
                ? "timeline"
                : name.includes("country")
                  ? "country"
                  : name.includes("message") || name.includes("goals") || field.tagName === "TEXTAREA"
                    ? "message"
                    : name.includes("service")
                      ? "service"
                      : field.getAttribute("type") === "checkbox" ||
                          field.getAttribute("role") === "checkbox" ||
                          field.hasAttribute("aria-pressed")
                        ? "choice"
                        : "default";
  return { text: FORM_COPY[key][isAr ? "ar" : "en"], isPassword };
}

function getDismissed(): boolean {
  try {
    return window.localStorage.getItem(DISMISS_STORAGE_KEY) === "1";
  } catch {
    return false;
  }
}

const dismissListeners = new Set<() => void>();

function subscribeDismissed(onChange: () => void): () => void {
  dismissListeners.add(onChange);
  return () => dismissListeners.delete(onChange);
}

function notifyDismissed() {
  dismissListeners.forEach((listener) => listener());
}

export function CodeSurfer({ locale }: CodeSurferProps) {
  const isAr = locale === "ar";
  const dismissed = useSyncExternalStore(subscribeDismissed, getDismissed, () => false);

  const [whisperText, setWhisperText] = useState("");
  const [whisperVisible, setWhisperVisible] = useState(false);
  const [showCtaLink, setShowCtaLink] = useState(false);
  const [whisperSide, setWhisperSide] = useState<WhisperSide>(isAr ? "right" : "left");
  const [whisperShift, setWhisperShift] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [sleeping, setSleeping] = useState(false);
  const [scanning, setScanning] = useState(false);
  const [settled, setSettled] = useState(true);
  const [pageHidden, setPageHidden] = useState(false);

  // DOM & SVG root refs (sub-part SVG nodes are queried once on mount inside useEffect)
  const rigRef = useRef<HTMLDivElement | null>(null);
  const svgRef = useRef<SVGSVGElement | null>(null);
  const particlePoolRef = useRef<Array<HTMLSpanElement | null>>([]);
  const particleCursorRef = useRef(0);

  useEffect(() => {
    const onStorage = (event: StorageEvent) => {
      if (event.key === DISMISS_STORAGE_KEY) notifyDismissed();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(media.matches);
    sync();
    media.addEventListener("change", sync);
    return () => media.removeEventListener("change", sync);
  }, []);

  useEffect(() => {
    if (dismissed) return;
    const rig = rigRef.current;
    const svg = svgRef.current;
    if (!rig || !svg) return;

    // Query articulated SVG parts once on mount (zero DOM queries during rAF)
    const parts = {
      flip: svg.querySelector<SVGGElement>('[data-part="flip"]'),
      body: svg.querySelector<SVGGElement>('[data-part="body"]'),
      orbit: svg.querySelector<SVGGElement>('[data-part="orbit"]'),
      cape: svg.querySelector<SVGGElement>('[data-part="cape"]'),
      feet: svg.querySelector<SVGGElement>('[data-part="feet"]'),
      flameCrown: svg.querySelector<SVGGElement>('[data-part="flame-crown"]'),
      flameFilterHost: svg.querySelector<SVGGElement>('[data-part="flame-filter-host"]'),
      flameTurbulence: svg.querySelector<SVGFETurbulenceElement>('[data-part="flame-turbulence"]'),
      flameDisplacement: svg.querySelector<SVGFEDisplacementMapElement>('[data-part="flame-displacement"]'),
      raisedArm: svg.querySelector<SVGGElement>('[data-part="raised-arm"]'),
      lowerArm: svg.querySelector<SVGGElement>('[data-part="lower-arm"]'),
      eyeLook: svg.querySelector<SVGGElement>('[data-part="eye-look"]'),
      leftPupil: svg.querySelector<SVGGElement>('[data-part="left-pupil"]'),
      rightPupil: svg.querySelector<SVGGElement>('[data-part="right-pupil"]'),
      leftLid: svg.querySelector<SVGGElement>('[data-part="left-lid"]'),
      rightLid: svg.querySelector<SVGGElement>('[data-part="right-lid"]'),
      yawn: svg.querySelector<SVGGElement>('[data-part="yawn"]'),
      goggleScan: svg.querySelector<SVGGElement>('[data-part="goggle-scan"]'),
      goggleSweep: svg.querySelector<SVGGElement>('[data-part="goggle-sweep"]'),
    };

    // -----------------------------------------------------------------------
    // Cached layout metrics (no DOM reads inside the rAF loop)
    // -----------------------------------------------------------------------
    let vw = window.innerWidth;
    let vh = window.innerHeight;
    let dims = getMascotDimensions(vw);
    const finePointerMedia = window.matchMedia("(pointer: fine) and (hover: hover)");
    let canFollow = !reducedMotion && vw >= 640 && finePointerMedia.matches;
    const unmountDebug = mountDebugPanel(rig);
    dbg("reducedMotion", reducedMotion);
    dbg("finePointer", finePointerMedia.matches);
    dbg("canFollow", canFollow);
    dbg("scrolls", 0);
    dbg("visits", 0);
    dbg("last", "-");

    const initialDock = getDockPoint(vw, vh, dims.width, dims.height, isAr);

    // Place immediately at dock without teleport flash
    rig.style.transform = `translate3d(${initialDock.x.toFixed(1)}px, ${initialDock.y.toFixed(1)}px, 0)`;

    // -----------------------------------------------------------------------
    // Reduced-motion static path: no rAF loop, no follow, no particles
    // -----------------------------------------------------------------------
    let whisperHideTimer: number | null = null;
    const clearWhisperTimer = () => {
      if (whisperHideTimer !== null) {
        window.clearTimeout(whisperHideTimer);
        whisperHideTimer = null;
      }
    };

    const showWhisper = (text: string, cta: boolean, duration = 0, side?: WhisperSide, shift = 0) => {
      clearWhisperTimer();
      setWhisperShift(shift);
      setWhisperText(text);
      setShowCtaLink(cta);
      if (side) setWhisperSide(side);
      setWhisperVisible(true);
      if (duration > 0) {
        whisperHideTimer = window.setTimeout(() => {
          setWhisperVisible(false);
          setShowCtaLink(false);
          whisperHideTimer = null;
        }, duration);
      }
    };

    const hideWhisper = () => {
      clearWhisperTimer();
      setWhisperVisible(false);
      setShowCtaLink(false);
    };

    if (reducedMotion) {
      // Static docked mascot with RTL flip if needed, whispers still functional
      const initialFacing = isAr ? 1 : -1;
      const cx = MASCOT_RIG.bodyPivot.x;
      if (parts.flip) {
        parts.flip.setAttribute("transform", `translate(${cx} 0) scale(${initialFacing} 1) translate(${-cx} 0)`);
      }

      let bottomShown = false;
      // Touch + reduced motion: no flight, but still visit the card in view with a soft fade (fades are motion-safe).
      const touchOnly = !window.matchMedia("(pointer: fine) and (hover: hover)").matches;
      let visitedStatic = new WeakSet<HTMLElement>();
      let settleStatic: number | null = null;
      let returnStatic: number | null = null;
      let fadeStatic: number | null = null;
      let visitingStatic = false;
      let lastVisitStatic = -Infinity;
      rig.style.transition = "opacity 200ms ease";
      const placeStatic = (point: Point, facing: 1 | -1, after?: () => void) => {
        if (fadeStatic !== null) window.clearTimeout(fadeStatic);
        rig.style.opacity = "0";
        fadeStatic = window.setTimeout(() => {
          fadeStatic = null;
          rig.style.transform = `translate3d(${point.x.toFixed(1)}px, ${point.y.toFixed(1)}px, 0)`;
          parts.flip?.setAttribute("transform", `translate(${cx} 0) scale(${facing} 1) translate(${-cx} 0)`);
          rig.style.opacity = "1";
          after?.();
        }, 210);
      };
      const homeStatic = () => {
        if (returnStatic !== null) window.clearTimeout(returnStatic);
        returnStatic = null;
        if (!visitingStatic) return;
        visitingStatic = false;
        hideWhisper();
        placeStatic(getDockPoint(vw, vh, dims.width, dims.height, isAr), initialFacing);
      };
      const visitStatic = () => {
        settleStatic = null;
        if (bottomShown || document.hidden || performance.now() - lastVisitStatic < TOUCH_VISIT_GAP) {
          dbg("last", bottomShown ? "skip:bottom" : document.hidden ? "skip:hidden" : "skip:throttle");
          return;
        }
        const card = findCardInView(vh, visitedStatic);
        if (!card) {
          dbg("last", "skip:no-card");
          return;
        }
        // Only skip the card it just visited, so scrolling back up brings it to earlier cards again.
        visitedStatic = new WeakSet([card]);
        dbg("visits", Number(csDebug.visits) + 1);
        dbg("last", "visit(static)");
        lastVisitStatic = performance.now();
        const r = card.getBoundingClientRect();
        const perch = getCardPerch({ left: r.left, top: r.top, right: r.right, bottom: r.bottom }, vw, vh, dims.width, dims.height, isAr, card);
        visitingStatic = true;
        const desc = describeCard(card, isAr);
        placeStatic(perch.point, perch.faceTargetDir, () =>
          showWhisper(desc.text, desc.cta, 0, perch.side, bubbleShift(perch.point, dims.width, vw, perch.side)),
        );
        returnStatic = window.setTimeout(homeStatic, 4200);
      };
      const onResizeStatic = () => {
        vw = window.innerWidth;
        vh = window.innerHeight;
        dims = getMascotDimensions(vw);
        if (visitingStatic) return; // mobile URL bar show/hide resizes mid-visit; the next scroll sends it home
        const dock = getDockPoint(vw, vh, dims.width, dims.height, isAr);
        rig.style.transform = `translate3d(${dock.x.toFixed(1)}px, ${dock.y.toFixed(1)}px, 0)`;
        setWhisperSide(isAr ? "right" : "left");
      };
      const onHoverStatic = (event: PointerEvent) => {
        const card = event.target instanceof Element ? event.target.closest<HTMLElement>(CARD_SELECTOR) : null;
        if (!card || card.closest(".cs-layer")) return;
        const desc = describeCard(card, isAr);
        showWhisper(desc.text, desc.cta, 0, isAr ? "right" : "left");
      };
      const onOutStatic = (event: PointerEvent) => {
        const card = event.target instanceof Element ? event.target.closest<HTMLElement>(CARD_SELECTOR) : null;
        if (!card) return;
        if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;
        hideWhisper();
      };
      const onFocusStatic = (event: FocusEvent) => {
        const field = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>(FORM_FIELD_SELECTOR) : null;
        if (!field || field.closest(".cs-layer")) return;
        showWhisper(describeField(field, isAr).text, false, 0, isAr ? "right" : "left");
      };
      const onBlurStatic = (event: FocusEvent) => {
        const field = event.target instanceof HTMLElement ? event.target.closest<HTMLElement>(FORM_FIELD_SELECTOR) : null;
        if (!field) return;
        hideWhisper();
      };
      const onScrollStatic = () => {
        dbg("scrolls", Number(csDebug.scrolls) + 1);
        if (touchOnly && vw < 1024) {
          if (visitingStatic) homeStatic();
          if (settleStatic !== null) window.clearTimeout(settleStatic);
          settleStatic = window.setTimeout(visitStatic, TOUCH_SETTLE_MS);
        }
        const docH = document.documentElement.scrollHeight;
        const nearBottom = docH > vh + 120 && window.scrollY + vh >= docH * 0.92;
        if (nearBottom && !bottomShown) {
          bottomShown = true;
          showWhisper(BOTTOM_COPY[isAr ? "ar" : "en"], true, 0, isAr ? "right" : "left");
        } else if (!nearBottom && bottomShown) {
          bottomShown = false;
          hideWhisper();
        }
      };

      window.addEventListener("resize", onResizeStatic);
      document.addEventListener("pointerover", onHoverStatic, true);
      document.addEventListener("pointerout", onOutStatic, true);
      document.addEventListener("focusin", onFocusStatic);
      document.addEventListener("focusout", onBlurStatic);
      window.addEventListener("scroll", onScrollStatic, { passive: true });
      return () => {
        unmountDebug?.();
        clearWhisperTimer();
        for (const t of [settleStatic, returnStatic, fadeStatic]) if (t !== null) window.clearTimeout(t);
        window.removeEventListener("resize", onResizeStatic);
        document.removeEventListener("pointerover", onHoverStatic, true);
        document.removeEventListener("pointerout", onOutStatic, true);
        document.removeEventListener("focusin", onFocusStatic);
        document.removeEventListener("focusout", onBlurStatic);
        window.removeEventListener("scroll", onScrollStatic);
      };
    }

    // -----------------------------------------------------------------------
    // Full animated state machine + critically-damped physics + sleeping rAF
    // -----------------------------------------------------------------------
    const state = {
      mode: "idle" as CompanionMode,
      pos: { x: initialDock.x, y: initialDock.y },
      vel: { x: 0, y: 0 },
      goal: { x: initialDock.x, y: initialDock.y },

      // Pointer & scroll
      hasPointer: false,
      pointer: { x: vw / 2, y: vh / 2 },
      preferLeftSide: !isAr,
      lastPointerMoveTime: performance.now(),
      lastActivityTime: performance.now(),
      lastScrollY: window.scrollY,
      lastScrollTime: performance.now(),
      scrollDriftY: 0,
      scrollDriftVel: 0,
      scrollTilt: 0,

      // Facing (smooth scaleX tween, never flip-flapping)
      facingTarget: (isAr ? 1 : -1) as 1 | -1,
      facingVisual: isAr ? 1 : -1,
      turnFrom: (isAr ? 1 : -1) as 1 | -1,
      turnTo: (isAr ? 1 : -1) as 1 | -1,
      turnT: 1,
      turnSkew: 0,
      turnStretch: 1,

      // Articulated pose values (all smoothly interpolated)
      tiltDeg: 0,
      armAngle: 0,
      armTarget: 0,
      lowerArmAngle: 0,
      feetAngle: 0,
      capeAngle: 0,
      capeSkew: 0,
      capeStretchX: 1,
      flameAngle: 0,
      flameSkew: 0,
      flameScaleX: 1,
      flameScaleY: 1,
      flameFilterActive: false,
      bobPhase: 0,
      wavePhase: 0,

      // Jump / Startle impulse
      jumpTimer: 0,
      jumpDuration: 0,
      jumpHeight: 0,

      // Eyes: blink + look-around
      eyelidClose: 0,
      blinkActive: false,
      blinkElapsed: 0,
      pupilX: 0,
      pupilY: 0,
      pupilTargetX: 0,
      pupilTargetY: 0,
      lookActive: false,
      passwordShy: false,

      // Yawn & Sleep
      yawnElapsed: 0,
      yawnAmount: 0,

      // Goggles scan
      scanBlend: 0,
      scanPhase: 0,

      // Hover / Focus target (cached rect)
      activeTarget: null as HTMLElement | null,
      activeTargetRect: null as Rect | null,
      activeReason: null as "hover" | "focus" | null,

      // Page bottom detection
      nearBottom: false,
      footerVisible: false,
      bottomWhisperShown: false,

      // Trail throttle
      lastTrailSpawn: 0,
    };

    let rafId = 0;
    let lastFrameTime = performance.now();
    let isSettled = true;
    let isDocHidden = document.hidden;

    let blinkTimer: number | null = null;
    let lookTimer: number | null = null;
    let lookReturnTimer: number | null = null;
    let inactivityTimer: number | null = null;
    let idleCheckTimer: number | null = null;
    let returnHoverTimer: number | null = null;
    // Touch screens have no hover: after the visitor stops scrolling, visit the card in view.
    let touchSettleTimer: number | null = null;
    let touchReturnTimer: number | null = null;
    let lastTouchVisitAt = -Infinity;
    let lastTouchHopCheck = -Infinity;
    let touchVisited = new WeakSet<HTMLElement>();
    let hoverDwellTimer: number | null = null;
    let glanceReturnTimer: number | null = null;
    let lastGlanceAt = 0;
    let scrollThrottleTimer: number | null = null;
    let resizeThrottleTimer: number | null = null;

    const clearTimeoutRef = (id: number | null) => {
      if (id !== null) window.clearTimeout(id);
      return null;
    };

    // Pooled DOM particle spawner (fiery trail & click burst; pure CSS transform/opacity)
    const spawnParticle = (
      x: number,
      y: number,
      glyph: string,
      dx: number,
      dy: number,
      kind: "trail" | "burst",
    ) => {
      if (isDocHidden) return;
      const pool = particlePoolRef.current;
      const el = pool[particleCursorRef.current % PARTICLE_POOL_SIZE];
      particleCursorRef.current = (particleCursorRef.current + 1) % PARTICLE_POOL_SIZE;
      if (!el) return;

      el.textContent = glyph;
      el.dataset.kind = kind;
      el.style.setProperty("--p-x", `${x.toFixed(1)}px`);
      el.style.setProperty("--p-y", `${y.toFixed(1)}px`);
      el.style.setProperty("--p-dx", `${dx.toFixed(1)}px`);
      el.style.setProperty("--p-dy", `${dy.toFixed(1)}px`);
      // Toggle between two identical keyframe names to restart animation without forcing layout reflow
      const nextFlip = el.dataset.anim === "a" ? "b" : "a";
      el.dataset.anim = nextFlip;
    };

    const spawnBurst = () => {
      const cx = state.pos.x + dims.width * 0.5;
      const cy = state.pos.y + dims.height * 0.45;
      for (let i = 0; i < 6; i++) {
        const angle = (-Math.PI * 0.9) + (i / 5) * (Math.PI * 0.8) + (Math.random() - 0.5) * 0.22;
        const dist = 34 + Math.random() * 34;
        const glyph = BURST_GLYPHS[i % BURST_GLYPHS.length];
        spawnParticle(cx, cy, glyph, Math.cos(angle) * dist, Math.sin(angle) * dist - 14, "burst");
      }
    };

    const updateMode = (next: CompanionMode) => {
      if (state.mode === next) return;
      const prev = state.mode;
      state.mode = next;
      rig.dataset.mode = next;
      if (next === "sleeping") {
        setSleeping(true);
      } else if (prev === "sleeping") {
        setSleeping(false);
      }
      if (next === "hovering") {
        setScanning(true);
      } else if (prev === "hovering") {
        setScanning(false);
      }
    };

    const wakeLoop = () => {
      if (isDocHidden) return;
      if (isSettled) {
        isSettled = false;
        setSettled(false);
      }
      if (rafId === 0) {
        lastFrameTime = performance.now();
        rafId = window.requestAnimationFrame(tick);
      }
    };

    const pauseLoop = () => {
      if (rafId !== 0) {
        window.cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const triggerJump = (height = 24, duration = 0.48, withBurst = true) => {
      state.jumpHeight = height;
      state.jumpDuration = duration;
      state.jumpTimer = duration;
      if (withBurst) spawnBurst();
      wakeLoop();
    };

    const scheduleBlink = () => {
      blinkTimer = clearTimeoutRef(blinkTimer);
      if (isDocHidden) return;
      const delay = 3000 + Math.random() * 3000;
      blinkTimer = window.setTimeout(() => {
        blinkTimer = null;
        if (!isDocHidden && state.mode !== "sleeping" && state.mode !== "yawning" && !state.passwordShy) {
          state.blinkActive = true;
          state.blinkElapsed = 0;
          wakeLoop();
        }
        scheduleBlink();
      }, delay);
    };

    const scheduleLookAround = () => {
      lookTimer = clearTimeoutRef(lookTimer);
      if (isDocHidden) return;
      const delay = canFollow ? 3600 + Math.random() * 3400 : 1800 + Math.random() * 2000;
      lookTimer = window.setTimeout(() => {
        lookTimer = null;
        if (
          !isDocHidden &&
          (state.mode === "idle" || state.mode === "bottom") &&
          !state.passwordShy
        ) {
          const maxShift = MASCOT_RIG.eyes.maxPupilShift;
          state.pupilTargetX = (Math.random() * 2 - 1) * maxShift.x;
          state.pupilTargetY = (Math.random() * 2 - 1) * maxShift.y;
          state.lookActive = true;
          // Touch has no cursor to chase, so it fidgets with a small hop now and then.
          if (!canFollow && state.mode === "idle" && Math.random() < 0.55) triggerJump(14, 0.42, false);
          wakeLoop();

          lookReturnTimer = clearTimeoutRef(lookReturnTimer);
          lookReturnTimer = window.setTimeout(() => {
            lookReturnTimer = null;
            state.pupilTargetX = 0;
            state.pupilTargetY = 0;
            wakeLoop();
          }, 1150 + Math.random() * 550);
        }
        scheduleLookAround();
      }, delay);
    };

    const resetInactivityTimer = () => {
      state.lastActivityTime = performance.now();
      inactivityTimer = clearTimeoutRef(inactivityTimer);
      if (isDocHidden) return;

      // Wake up from sleep/yawn with a quick startle!
      if (state.mode === "sleeping" || state.mode === "yawning") {
        state.yawnAmount = 0;
        state.yawnElapsed = 0;
        updateMode(state.activeReason === "hover" ? "hovering" : state.nearBottom ? "bottom" : "idle");
        triggerJump(18, 0.36, true);
      }

      inactivityTimer = window.setTimeout(() => {
        inactivityTimer = null;
        if (isDocHidden) return;
        if (state.activeReason) return;
        state.yawnElapsed = 0;
        updateMode("yawning");
        hideWhisper();
        wakeLoop();
      }, INACTIVITY_SLEEP_MS);
    };

    const refreshBottomState = () => {
      const docH = document.documentElement.scrollHeight;
      const scrollNearBottom = docH > vh + 120 && window.scrollY + vh >= docH * 0.92;
      const isBottom = scrollNearBottom || state.footerVisible;
      state.nearBottom = isBottom;

      if (isBottom) {
        if (!state.activeReason && state.mode !== "sleeping" && state.mode !== "yawning") {
          updateMode("bottom");
          if (!state.bottomWhisperShown) {
            state.bottomWhisperShown = true;
            const side = chooseWhisperSide(state.pos, dims.width, dims.height, vw, vh, isAr);
            showWhisper(BOTTOM_COPY[isAr ? "ar" : "en"], true, 0, side);
          }
          wakeLoop();
        }
      } else {
        if (state.bottomWhisperShown) {
          state.bottomWhisperShown = false;
          if (!state.activeReason) hideWhisper();
        }
        if (state.mode === "bottom") {
          updateMode("idle");
        }
      }
    };

    const computePointAngleToTarget = (): number => {
      const rect = state.activeTargetRect;
      if (!rect) return -14;
      const targetCx = (rect.left + rect.right) * 0.5;
      const targetCy = (rect.top + rect.bottom) * 0.5;
      const mascotCx = state.pos.x + dims.width * 0.5;
      const mascotCy = state.pos.y + dims.height * 0.52;
      const dx = (targetCx - mascotCx) * (state.facingTarget >= 0 ? 1 : -1);
      const dy = targetCy - mascotCy;
      // Default raised arm points up-right (~ -38 deg). Rotate gently toward target.
      const rad = Math.atan2(dy, Math.max(40, Math.abs(dx)));
      const deg = (rad * 180) / Math.PI;
      return clamp(deg * 0.55 + 10, -22, 26);
    };

    // -----------------------------------------------------------------------
    // Apply SVG & DOM transforms (transform & opacity only)
    // -----------------------------------------------------------------------
    const applyTransforms = (now: number) => {
      // Root screen position + scroll drift + jump vertical offset
      const jumpProgress =
        state.jumpDuration > 0 && state.jumpTimer > 0
          ? 1 - state.jumpTimer / state.jumpDuration
          : 0;
      const jumpArc = jumpProgress > 0 ? Math.sin(jumpProgress * Math.PI) : 0;
      const jumpOffsetY = -jumpArc * state.jumpHeight;

      const renderX = state.pos.x;
      const renderY = state.pos.y + state.scrollDriftY;
      rig.style.transform = `translate3d(${renderX.toFixed(2)}px, ${renderY.toFixed(2)}px, 0)`;

      // Squash & stretch during jump takeoff / apex / landing
      let squashX = 1;
      let squashY = 1;
      if (jumpProgress > 0) {
        if (jumpProgress < 0.22) {
          const p = Math.sin((jumpProgress / 0.22) * Math.PI);
          squashX = 1 + 0.06 * p;
          squashY = 1 - 0.06 * p;
        } else if (jumpProgress < 0.72) {
          const p = Math.sin(((jumpProgress - 0.22) / 0.5) * Math.PI);
          squashX = 1 - 0.045 * p;
          squashY = 1 + 0.055 * p;
        } else {
          const p = Math.sin(((jumpProgress - 0.72) / 0.28) * Math.PI);
          squashX = 1 + 0.055 * p;
          squashY = 1 - 0.055 * p;
        }
      } else if (state.yawnAmount > 0.01) {
        squashX = 1 - 0.022 * state.yawnAmount;
        squashY = 1 + 0.032 * state.yawnAmount;
      }

      // Smooth horizontal facing around bodyPivot.x
      const { bodyPivot, flameCrown, cape, raisedArm, lowerArm, feet, eyes, mouth } = MASCOT_RIG;
      if (parts.flip) {
        parts.flip.setAttribute(
          "transform",
          `translate(${bodyPivot.x} ${bodyPivot.y}) skewY(${state.turnSkew.toFixed(2)}) scale(${state.facingVisual.toFixed(4)} ${state.turnStretch.toFixed(4)}) translate(${-bodyPivot.x} ${-bodyPivot.y})`,
        );
      }

      // Active float bob (eases smoothly to 0 when approaching idle settle so handoff to CSS float is seamless)
      const activeBobTarget =
        state.mode === "following" || state.mode === "hovering" || state.mode === "bottom"
          ? Math.sin(state.bobPhase) * 12
          : state.mode === "sleeping"
            ? 14
            : 0;
      const bobY = activeBobTarget;
      const svgJumpY = jumpOffsetY * (MASCOT_SOURCE.height / Math.max(1, dims.height));
      const localTilt = (state.tiltDeg + state.scrollTilt) * (state.facingVisual >= 0 ? 1 : -1);

      if (parts.body) {
        parts.body.setAttribute(
          "transform",
          `translate(${bodyPivot.x} ${(bodyPivot.y + bobY + svgJumpY).toFixed(2)}) rotate(${localTilt.toFixed(2)}) scale(${squashX.toFixed(4)} ${squashY.toFixed(4)}) translate(${-bodyPivot.x} ${-bodyPivot.y})`,
        );
      }

      if (parts.orbit) {
        parts.orbit.setAttribute(
          "transform",
          `translate(0 ${(bobY * 0.35 + svgJumpY * 0.22).toFixed(2)})`,
        );
      }

      if (parts.cape) {
        parts.cape.setAttribute(
          "transform",
          `translate(${cape.pivot.x} ${cape.pivot.y}) rotate(${state.capeAngle.toFixed(2)}) skewX(${state.capeSkew.toFixed(2)}) scale(${state.capeStretchX.toFixed(4)} 1) translate(${-cape.pivot.x} ${-cape.pivot.y})`,
        );
      }

      if (parts.flameCrown) {
        parts.flameCrown.setAttribute(
          "transform",
          `translate(${flameCrown.pivot.x} ${flameCrown.pivot.y}) rotate(${state.flameAngle.toFixed(2)}) skewX(${state.flameSkew.toFixed(2)}) scale(${state.flameScaleX.toFixed(4)} ${state.flameScaleY.toFixed(4)}) translate(${-flameCrown.pivot.x} ${-flameCrown.pivot.y})`,
        );
      }

      if (parts.raisedArm) {
        parts.raisedArm.setAttribute(
          "transform",
          `translate(${raisedArm.pivot.x} ${raisedArm.pivot.y}) rotate(${state.armAngle.toFixed(2)}) translate(${-raisedArm.pivot.x} ${-raisedArm.pivot.y})`,
        );
      }

      if (parts.lowerArm) {
        parts.lowerArm.setAttribute(
          "transform",
          `translate(${lowerArm.pivot.x} ${lowerArm.pivot.y}) rotate(${state.lowerArmAngle.toFixed(2)}) translate(${-lowerArm.pivot.x} ${-lowerArm.pivot.y})`,
        );
      }

      if (parts.feet) {
        parts.feet.setAttribute(
          "transform",
          `translate(${feet.pivot.x} ${feet.pivot.y}) rotate(${state.feetAngle.toFixed(2)}) translate(${-feet.pivot.x} ${-feet.pivot.y})`,
        );
      }

      // Eye look-around (opacity 0 at rest so original pixels are untouched)
      const shiftMag = Math.hypot(state.pupilX, state.pupilY);
      const lookOpacity = clamp(shiftMag / 2.2, 0, 1);
      if (parts.eyeLook) {
        parts.eyeLook.setAttribute("opacity", lookOpacity > 0.01 ? lookOpacity.toFixed(3) : "0");
      }
      if (lookOpacity > 0.01) {
        parts.leftPupil?.setAttribute(
          "transform",
          `translate(${state.pupilX.toFixed(2)} ${state.pupilY.toFixed(2)})`,
        );
        parts.rightPupil?.setAttribute(
          "transform",
          `translate(${(state.pupilX * 0.72).toFixed(2)} ${(state.pupilY * 0.85).toFixed(2)})`,
        );
      }

      // Eyelids (blink / sleep / password shy)
      const lid = clamp(state.eyelidClose, 0, 1);
      const updateLid = (el: SVGGElement | null, socket: { cy: number; ry: number }) => {
        if (!el) return;
        if (lid <= 0.01) {
          el.setAttribute("opacity", "0");
        } else {
          const topY = socket.cy - socket.ry - 8;
          el.setAttribute("opacity", "1");
          el.setAttribute("transform", `translate(0 ${topY}) scale(1 ${lid.toFixed(4)}) translate(0 ${-topY})`);
        }
      };
      updateLid(parts.leftLid, eyes.left.socket);
      updateLid(parts.rightLid, eyes.right.socket);

      // Yawn mouth overlay
      if (parts.yawn) {
        if (state.yawnAmount <= 0.01) {
          parts.yawn.setAttribute("opacity", "0");
        } else {
          const ySx = 0.45 + 0.65 * state.yawnAmount;
          const ySy = 0.25 + 0.95 * state.yawnAmount;
          parts.yawn.setAttribute("opacity", Math.min(1, state.yawnAmount * 1.45).toFixed(3));
          parts.yawn.setAttribute(
            "transform",
            `translate(${mouth.yawn.cx} ${mouth.yawn.cy}) scale(${ySx.toFixed(3)} ${ySy.toFixed(3)}) translate(${-mouth.yawn.cx} ${-mouth.yawn.cy})`,
          );
        }
      }

      // Goggles scan sweep (project hover only)
      if (parts.goggleScan) {
        if (state.scanBlend <= 0.01) {
          parts.goggleScan.setAttribute("opacity", "0");
        } else {
          parts.goggleScan.setAttribute("opacity", state.scanBlend.toFixed(3));
          const sweepX = ((state.scanPhase % 1) * 640) - 40;
          parts.goggleSweep?.setAttribute("transform", `translate(${sweepX.toFixed(1)} 0)`);
        }
      }

      // Fast-movement turbulence filter on flame crown ONLY while moving fast; removed when still
      const speed = Math.hypot(state.vel.x, state.vel.y);
      const fastFactor = clamp((speed - FAST_SPEED_THRESHOLD) / 480, 0, 1);
      const host = parts.flameFilterHost;
      const filterId = svg.dataset.flameFilterId;
      if (host && filterId) {
        if (fastFactor > 0.05 && finePointerMedia.matches) {
          if (!state.flameFilterActive) {
            host.setAttribute("filter", `url(#${filterId})`);
            state.flameFilterActive = true;
          }
          const freqX = 0.016 + Math.sin(now * 0.014) * 0.004;
          const freqY = 0.038 + fastFactor * 0.018;
          parts.flameTurbulence?.setAttribute("baseFrequency", `${freqX.toFixed(4)} ${freqY.toFixed(4)}`);
          parts.flameDisplacement?.setAttribute("scale", (3 + fastFactor * 11).toFixed(1));
        } else if (state.flameFilterActive) {
          host.removeAttribute("filter");
          parts.flameDisplacement?.setAttribute("scale", "0");
          state.flameFilterActive = false;
        }
      }
    };

    // -----------------------------------------------------------------------
    // Single rAF loop (sleeps automatically when settled or document.hidden)
    // -----------------------------------------------------------------------
    const tick = (now: number) => {
      rafId = 0;
      if (isDocHidden) return;

      const dt = Math.min(0.05, Math.max(0.001, (now - lastFrameTime) / 1000));
      lastFrameTime = now;

      // 1. Critically-damped spring toward goal position (with max speed cap)
      const omega = state.mode === "hovering" || state.mode === "focusing" ? 11 : 9.5;
      const dx = state.pos.x - state.goal.x;
      const dy = state.pos.y - state.goal.y;
      const exp = Math.exp(-omega * dt);

      const newDx = (dx + (state.vel.x + omega * dx) * dt) * exp;
      const newDy = (dy + (state.vel.y + omega * dy) * dt) * exp;
      let newVx = (state.vel.x - omega * (state.vel.x + omega * dx) * dt) * exp;
      let newVy = (state.vel.y - omega * (state.vel.y + omega * dy) * dt) * exp;

      // Enforce smooth max speed (prevents wild overshoot or teleporting)
      const maxSpeed = 1500;
      const rawSpeed = Math.hypot(newVx, newVy);
      if (rawSpeed > maxSpeed) {
        const s = maxSpeed / rawSpeed;
        newVx *= s;
        newVy *= s;
      }

      state.pos.x = state.goal.x + newDx;
      state.pos.y = state.goal.y + newDy;
      state.vel.x = newVx;
      state.vel.y = newVy;

      const speed = Math.hypot(state.vel.x, state.vel.y);
      const distToGoal = Math.hypot(state.goal.x - state.pos.x, state.goal.y - state.pos.y);

      // 2. Scroll drift spring (settles smoothly back to 0)
      const scrollExp = Math.exp(-9 * dt);
      state.scrollDriftY = (state.scrollDriftY + (state.scrollDriftVel + 9 * state.scrollDriftY) * dt) * scrollExp;
      state.scrollDriftVel = (state.scrollDriftVel - 9 * (state.scrollDriftVel + 9 * state.scrollDriftY) * dt) * scrollExp;
      state.scrollTilt = lerp(state.scrollTilt, clamp(state.scrollDriftY * 0.14, -5.5, 5.5), 1 - Math.exp(-10 * dt));

      // 3. Facing turn: a short in-air yaw instead of a paper-thin scaleX squash.
      //    Width never collapses below TURN_MIN_WIDTH; the mirror swap happens at the
      //    narrowest point, hidden by a small hop, vertical stretch and perspective skew.
      if (state.facingTarget !== state.turnTo) {
        state.turnFrom = state.facingVisual >= 0 ? 1 : -1;
        state.turnTo = state.facingTarget;
        if (state.turnFrom !== state.turnTo) {
          state.turnT = 0;
          if (state.jumpTimer === 0) triggerJump(9, TURN_DURATION + 0.06, false);
        }
      }
      if (state.turnT < 1) {
        state.turnT = Math.min(1, state.turnT + dt / TURN_DURATION);
        const e = easeInOutSine(state.turnT);
        const mid = Math.sin(Math.PI * e);
        const mag = 1 - (1 - TURN_MIN_WIDTH) * mid;
        state.facingVisual = (e < 0.5 ? state.turnFrom : state.turnTo) * mag;
        state.turnSkew = mid * 7 * state.turnTo;
        state.turnStretch = 1 + mid * 0.05;
      } else {
        state.facingVisual = state.turnTo;
        state.turnSkew = 0;
        state.turnStretch = 1;
      }

      // 4. Tilt with horizontal velocity (max ~12 deg)
      const targetTilt = clamp(state.vel.x / 46, -12, 12);
      state.tiltDeg = lerp(state.tiltDeg, targetTilt, 1 - Math.exp(-10 * dt));

      // 5. Fiery trail particles during active flight
      if (canFollow && speed > 145 && now - state.lastTrailSpawn > 85) {
        state.lastTrailSpawn = now;
        const backDir = state.vel.x >= 0 ? -1 : 1;
        const px = state.pos.x + dims.width * (backDir < 0 ? 0.25 : 0.75) + (Math.random() - 0.5) * 16;
        const py = state.pos.y + dims.height * 0.54 + (Math.random() - 0.5) * 18;
        const glyph = TRAIL_GLYPHS[Math.floor(Math.random() * TRAIL_GLYPHS.length)];
        spawnParticle(px, py, glyph, backDir * (22 + Math.random() * 20), -14 - Math.random() * 18, "trail");
      }

      // 6. Jump timer
      if (state.jumpTimer > 0) {
        state.jumpTimer = Math.max(0, state.jumpTimer - dt);
      }

      // 7. Ambient phases & limb targets
      state.bobPhase += dt * 2.2;
      const fastFactor = clamp((speed - FAST_SPEED_THRESHOLD) / 480, 0, 1);
      const moveFactor = clamp(speed / 300, 0, 1);

      // Ambient limb targets: damp gently back to neutral rest pose when idle so rAF can sleep seamlessly
      const isActivelyAnimating =
        state.mode === "following" ||
        state.mode === "hovering" ||
        state.mode === "bottom" ||
        state.mode === "yawning" ||
        state.jumpTimer > 0 ||
        speed > 8;

      const capeWave = isActivelyAnimating ? Math.sin(state.bobPhase * 1.4) * (2.6 + moveFactor * 3.2) : 0;
      const targetCapeAngle = capeWave + fastFactor * 12;
      const targetCapeSkew = (isActivelyAnimating ? Math.sin(state.bobPhase * 1.4 - 0.7) * 2.2 : 0) + fastFactor * 11;
      const targetCapeStretch = 1 + fastFactor * 0.08;
      const limbAlpha = 1 - Math.exp(-11 * dt);
      state.capeAngle = lerp(state.capeAngle, targetCapeAngle, limbAlpha);
      state.capeSkew = lerp(state.capeSkew, targetCapeSkew, limbAlpha);
      state.capeStretchX = lerp(state.capeStretchX, targetCapeStretch, limbAlpha);

      // Flame crown: subtle flicker + dynamic backward streaming on fast flight
      const flameFlicker = isActivelyAnimating ? Math.sin(state.bobPhase * 2.7) * 1.8 : 0;
      const sleepFlameScale = state.mode === "sleeping" ? 0.92 : 1;
      state.flameAngle = lerp(state.flameAngle, flameFlicker - fastFactor * 10, limbAlpha);
      state.flameSkew = lerp(
        state.flameSkew,
        (isActivelyAnimating ? Math.cos(state.bobPhase * 2.3) * 2 : 0) - fastFactor * 14,
        limbAlpha,
      );
      state.flameScaleX = lerp(
        state.flameScaleX,
        (1 + (isActivelyAnimating ? Math.sin(state.bobPhase * 3.1) * 0.018 : 0)) * sleepFlameScale,
        limbAlpha,
      );
      state.flameScaleY = lerp(
        state.flameScaleY,
        (1 + (isActivelyAnimating ? Math.cos(state.bobPhase * 2.9) * 0.025 : 0) + fastFactor * 0.07) * sleepFlameScale,
        limbAlpha,
      );

      // Raised arm: wave at page bottom, point toward hovered card, gentle sway when moving
      if (state.mode === "bottom") {
        state.wavePhase += dt * 8.8;
        state.armTarget = -14 + Math.sin(state.wavePhase) * 15;
      } else if (state.mode === "hovering") {
        state.armTarget = computePointAngleToTarget();
      } else if (state.mode === "sleeping") {
        state.armTarget = 10;
      } else if (state.jumpTimer > 0) {
        state.armTarget = -18;
      } else if (isActivelyAnimating) {
        state.armTarget = Math.sin(state.bobPhase * 0.9) * 2.8 - moveFactor * 6;
      } else {
        state.armTarget = 0;
      }
      state.armAngle = lerp(state.armAngle, state.armTarget, 1 - Math.exp(-10 * dt));

      // Lower arm & feet subtle independent swing
      const targetLowerArm =
        state.mode === "sleeping"
          ? 6
          : isActivelyAnimating
            ? Math.sin(state.bobPhase * 1.15 + 1.2) * 4.5 + fastFactor * 9
            : 0;
      const targetFeet =
        state.mode === "sleeping"
          ? 4
          : isActivelyAnimating
            ? Math.sin(state.bobPhase * 1.25 + 0.5) * 4 + fastFactor * 11 + (state.jumpTimer > 0 ? 10 : 0)
            : 0;
      state.lowerArmAngle = lerp(state.lowerArmAngle, targetLowerArm, limbAlpha);
      state.feetAngle = lerp(state.feetAngle, targetFeet, limbAlpha);

      // 8. Yawn -> Sleep sequence
      if (state.mode === "yawning") {
        state.yawnElapsed += dt;
        const dur = 1.35;
        const p = clamp(state.yawnElapsed / dur, 0, 1);
        state.yawnAmount = Math.sin(p * Math.PI);
        if (state.yawnElapsed >= dur) {
          state.yawnAmount = 0;
          updateMode("sleeping");
        }
      } else {
        state.yawnAmount = lerp(state.yawnAmount, 0, 1 - Math.exp(-14 * dt));
      }

      // 9. Eyelids (blink / yawn droop / sleep / password shy)
      let targetLid = 0;
      if (state.mode === "sleeping" || state.passwordShy) {
        targetLid = 1;
      } else if (state.mode === "yawning") {
        targetLid = 0.58 * state.yawnAmount + 0.35 * clamp(state.yawnElapsed / 1.35, 0, 1);
      } else if (state.blinkActive) {
        state.blinkElapsed += dt;
        const blinkDur = 0.19;
        if (state.blinkElapsed >= blinkDur) {
          state.blinkActive = false;
          targetLid = 0;
        } else {
          targetLid = Math.sin((state.blinkElapsed / blinkDur) * Math.PI);
        }
      }
      state.eyelidClose = lerp(state.eyelidClose, targetLid, 1 - Math.exp(-26 * dt));

      // 10. Eye pupil look-around
      state.pupilX = lerp(state.pupilX, state.pupilTargetX, 1 - Math.exp(-10 * dt));
      state.pupilY = lerp(state.pupilY, state.pupilTargetY, 1 - Math.exp(-10 * dt));
      if (
        state.lookActive &&
        state.pupilTargetX === 0 &&
        state.pupilTargetY === 0 &&
        Math.hypot(state.pupilX, state.pupilY) < 0.15
      ) {
        state.pupilX = 0;
        state.pupilY = 0;
        state.lookActive = false;
      }

      // 11. Goggles hover scan
      const scanTarget = state.mode === "hovering" ? 1 : 0;
      state.scanBlend = lerp(state.scanBlend, scanTarget, 1 - Math.exp(-10 * dt));
      if (state.scanBlend > 0.02) {
        state.scanPhase += dt * 0.82;
      }

      applyTransforms(now);

      // 12. Determine whether everything has settled so the rAF loop can sleep!
      const pointerStill = now - state.lastPointerMoveTime > IDLE_AFTER_MOVE_MS;
      if (state.mode === "following" && pointerStill && distToGoal < 2 && speed < 5) {
        updateMode(state.nearBottom ? "bottom" : "idle");
      }

      const settledNow =
        state.mode !== "following" &&
        state.mode !== "hovering" &&
        state.mode !== "bottom" &&
        state.mode !== "yawning" &&
        distToGoal < 0.6 &&
        speed < 2 &&
        Math.abs(state.scrollDriftY) < 0.5 &&
        Math.abs(state.scrollDriftVel) < 2 &&
        state.jumpTimer === 0 &&
        !state.blinkActive &&
        !state.lookActive &&
        state.turnT >= 1 &&
        state.turnTo === state.facingTarget &&
        Math.abs(state.tiltDeg) < 0.15 &&
        Math.abs(state.eyelidClose - targetLid) < 0.015 &&
        Math.abs(state.armAngle - state.armTarget) < 0.25 &&
        Math.abs(state.capeAngle) < 0.25 &&
        state.yawnAmount < 0.01 &&
        state.scanBlend < 0.01 &&
        !state.flameFilterActive;

      if (settledNow) {
        // Snap tiny residuals to exact clean rest pose and sleep rAF
        state.pos.x = state.goal.x;
        state.pos.y = state.goal.y;
        state.vel.x = 0;
        state.vel.y = 0;
        state.scrollDriftY = 0;
        state.scrollDriftVel = 0;
        state.scrollTilt = 0;
        state.tiltDeg = 0;
        state.facingVisual = state.facingTarget;
        state.eyelidClose = targetLid;
        state.capeAngle = 0;
        state.capeSkew = 0;
        state.capeStretchX = 1;
        state.flameAngle = 0;
        state.flameSkew = 0;
        state.flameScaleX = state.mode === "sleeping" ? 0.92 : 1;
        state.flameScaleY = state.mode === "sleeping" ? 0.92 : 1;
        state.armAngle = state.mode === "sleeping" ? 10 : 0;
        state.lowerArmAngle = state.mode === "sleeping" ? 6 : 0;
        state.feetAngle = state.mode === "sleeping" ? 4 : 0;
        state.bobPhase = 0;
        applyTransforms(now);
        isSettled = true;
        setSettled(true);
        return; // Stop requesting frames!
      }

      rafId = window.requestAnimationFrame(tick);
    };

    // -----------------------------------------------------------------------
    // Event listeners (passive, non-blocking, cached rects)
    // -----------------------------------------------------------------------
    const onPointerMove = (event: PointerEvent) => {
      if (event.pointerType !== "mouse") return;
      state.hasPointer = true;
      state.pointer.x = event.clientX;
      state.pointer.y = event.clientY;
      state.lastPointerMoveTime = performance.now();
      resetInactivityTimer();

      if (!canFollow || state.activeReason || isDocHidden) return;
      if (state.mode !== "idle" && state.mode !== "bottom") return;

      // The mascot stays docked; it only glances toward the cursor (eyes), never chases it.
      const now = performance.now();
      if (now - lastGlanceAt < 120) return;
      lastGlanceAt = now;
      const cx = state.pos.x + dims.width * 0.62;
      const cy = state.pos.y + dims.height * 0.38;
      const dx = state.pointer.x - cx;
      const dy = state.pointer.y - cy;
      const dist = Math.hypot(dx, dy) || 1;
      const maxShift = MASCOT_RIG.eyes.maxPupilShift;
      const reach = clamp(dist / 360, 0, 1);
      state.pupilTargetX = (dx / dist) * maxShift.x * reach * (state.facingVisual >= 0 ? 1 : -1);
      state.pupilTargetY = (dy / dist) * maxShift.y * reach;
      state.lookActive = true;
      wakeLoop();

      glanceReturnTimer = clearTimeoutRef(glanceReturnTimer);
      glanceReturnTimer = window.setTimeout(() => {
        glanceReturnTimer = null;
        state.pupilTargetX = 0;
        state.pupilTargetY = 0;
        wakeLoop();
      }, 1400);
    };

    const onPointerOver = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || !canFollow) return;
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>(CARD_SELECTOR) : null;
      if (!card || card.closest(".cs-layer")) return;
      if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;

      returnHoverTimer = clearTimeoutRef(returnHoverTimer);
      resetInactivityTimer();
      if (card === state.activeTarget) return;

      // Only fly over after the visitor actually lingers on a card (not while sweeping past it).
      hoverDwellTimer = clearTimeoutRef(hoverDwellTimer);
      const dwell = state.activeReason === "hover" ? 260 : 650;
      hoverDwellTimer = window.setTimeout(() => {
        hoverDwellTimer = null;
        if (!card.isConnected || !card.matches(":hover")) return;
        engageCard(card);
      }, dwell);
    };

    const engageCard = (card: HTMLElement) => {
      state.activeTarget = card;
      state.activeReason = "hover";
      state.passwordShy = false;
      const rect = card.getBoundingClientRect();
      state.activeTargetRect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };

      const perch = getCardPerch(state.activeTargetRect, vw, vh, dims.width, dims.height, isAr, state.activeTarget);
      state.goal = perch.point;
      state.facingTarget = perch.faceTargetDir;
      updateMode("hovering");

      const desc = describeCard(card, isAr);
      showWhisper(desc.text, desc.cta, 0, perch.side, bubbleShift(perch.point, dims.width, vw, perch.side));
      wakeLoop();
    };

    const returnToDock = () => {
      state.activeTarget = null;
      state.activeTargetRect = null;
      state.activeReason = null;
      state.passwordShy = false;
      hideWhisper();
      state.goal = getDockPoint(vw, vh, dims.width, dims.height, isAr);
      // Keep the current facing on the way home: turning back is an extra, visible flip.
      updateMode(state.nearBottom ? "bottom" : "idle");
      wakeLoop();
    };

    const tryTouchVisit = () => {
      if (canFollow || isDocHidden || state.activeReason === "focus" || state.nearBottom) {
        dbg("last", canFollow ? "skip:canFollow" : isDocHidden ? "skip:hidden" : state.nearBottom ? "skip:bottom" : "skip:focus");
        return false;
      }
      const now = performance.now();
      if (now - lastTouchVisitAt < TOUCH_VISIT_GAP) {
        dbg("last", "skip:throttle");
        return false;
      }
      const best = findCardInView(vh, touchVisited);
      if (!best) {
        dbg("last", "skip:no-card");
        return false;
      }
      touchVisited = new WeakSet([best]);
      dbg("visits", Number(csDebug.visits) + 1);
      dbg("last", "visit");
      lastTouchVisitAt = now;
      engageCard(best);
      triggerJump(16, 0.4, true);
      touchReturnTimer = clearTimeoutRef(touchReturnTimer);
      touchReturnTimer = window.setTimeout(() => {
        touchReturnTimer = null;
        if (state.activeReason === "hover") returnToDock();
      }, 3200);
      return true;
    };

    const visitCardInView = () => {
      touchSettleTimer = null;
      // Already perched on a card that is still on screen: stay with it a little longer.
      if (touchTargetInView()) {
        touchReturnTimer = clearTimeoutRef(touchReturnTimer);
        touchReturnTimer = window.setTimeout(() => {
          touchReturnTimer = null;
          if (state.activeReason === "hover") returnToDock();
        }, 3200);
        return;
      }
      tryTouchVisit();
    };

    const touchTargetInView = () => {
      const card = state.activeTarget;
      if (!card || state.activeReason !== "hover") return false;
      const r = card.getBoundingClientRect();
      const visible = Math.min(r.bottom, vh) - Math.max(r.top, 0);
      return visible >= Math.min(r.height, vh) * 0.35;
    };

    const onPointerOut = (event: PointerEvent) => {
      const card = event.target instanceof Element ? event.target.closest<HTMLElement>(CARD_SELECTOR) : null;
      if (!card) return;
      if (event.relatedTarget instanceof Node && card.contains(event.relatedTarget)) return;
      hoverDwellTimer = clearTimeoutRef(hoverDwellTimer);
      if (card !== state.activeTarget) return;

      returnHoverTimer = clearTimeoutRef(returnHoverTimer);
      returnHoverTimer = window.setTimeout(() => {
        returnHoverTimer = null;
        returnToDock();
      }, 900);
    };

    const onFocusIn = (event: FocusEvent) => {
      const target = event.target;
      if (!(target instanceof HTMLElement) || target.closest(".cs-layer")) return;
      const field = target.closest<HTMLElement>(FORM_FIELD_SELECTOR);
      if (!field) return;

      returnHoverTimer = clearTimeoutRef(returnHoverTimer);
      resetInactivityTimer();
      state.activeTarget = field;
      state.activeReason = "focus";
      const rect = field.getBoundingClientRect();
      state.activeTargetRect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
      const desc = describeField(field, isAr);
      state.passwordShy = desc.isPassword;

      if (canFollow) {
        const perch = getCardPerch(state.activeTargetRect, vw, vh, dims.width, dims.height, isAr, state.activeTarget);
        state.goal = perch.point;
        state.facingTarget = desc.isPassword ? (perch.faceTargetDir === 1 ? -1 : 1) : perch.faceTargetDir;
        updateMode("focusing");
        showWhisper(desc.text, false, 0, perch.side, bubbleShift(perch.point, dims.width, vw, perch.side));
      } else {
        showWhisper(desc.text, false, 0, isAr ? "right" : "left");
      }
      wakeLoop();
    };

    const onFocusOut = (event: FocusEvent) => {
      const field =
        event.target instanceof HTMLElement ? event.target.closest<HTMLElement>(FORM_FIELD_SELECTOR) : null;
      if (!field || field !== state.activeTarget) return;
      if (event.relatedTarget instanceof Node && field.contains(event.relatedTarget)) return;

      returnHoverTimer = clearTimeoutRef(returnHoverTimer);
      returnHoverTimer = window.setTimeout(() => {
        returnHoverTimer = null;
        returnToDock();
      }, 320);
    };

    const onClick = (event: MouseEvent) => {
      const target = event.target;
      if (!(target instanceof Element)) return;
      if (target.closest(".cs-dismiss") || target.closest(".cs-dock")) return;
      resetInactivityTimer();
      const btn = target.closest(BUTTON_CLICK_SELECTOR);
      if (btn) {
        triggerJump(26, 0.5, true);
      }
    };

    const onKeyDown = () => {
      resetInactivityTimer();
    };

    const onScroll = () => {
      dbg("scrolls", Number(csDebug.scrolls) + 1);
      const now = performance.now();
      const curY = window.scrollY;
      const dy = curY - state.lastScrollY;
      const dt = Math.max(0.016, (now - state.lastScrollTime) / 1000);
      state.lastScrollY = curY;
      state.lastScrollTime = now;

      resetInactivityTimer();

      // A slight opposite drift proportional to scroll velocity, so the mascot rides the scroll.
      // Touch screens get a softer version (the costly blur/turbulence filters are already off there).
      const driftGain = canFollow ? 0.045 : 0.03;
      const scrollVel = clamp(dy / dt, -2600, 2600);
      state.scrollDriftVel = clamp(state.scrollDriftVel - scrollVel * driftGain, -240, 240);
      state.scrollDriftY = clamp(state.scrollDriftY, -34, 34);
      wakeLoop();

      if (!canFollow) {
        // Touch: ride along with the card while it stays on screen, hop to the next card mid-scroll,
        // and head home only on a fast flick or when nothing is left to visit.
        const slowEnough = Math.abs(scrollVel) < TOUCH_HOP_MAX_SCROLL;
        if (state.activeReason === "hover" && (!slowEnough || !touchTargetInView())) {
          touchReturnTimer = clearTimeoutRef(touchReturnTimer);
          if (!(slowEnough && tryTouchVisit())) returnToDock();
        } else if (
          slowEnough &&
          state.activeReason !== "hover" &&
          now - lastTouchVisitAt > TOUCH_HOP_MS &&
          now - lastTouchHopCheck > 250
        ) {
          lastTouchHopCheck = now;
          tryTouchVisit();
        }
        touchSettleTimer = clearTimeoutRef(touchSettleTimer);
        touchSettleTimer = window.setTimeout(visitCardInView, TOUCH_SETTLE_MS);
      }

      // Throttle cached rect & page-bottom recomputation
      if (scrollThrottleTimer === null) {
        scrollThrottleTimer = window.setTimeout(() => {
          scrollThrottleTimer = null;
          if (state.activeTarget && (canFollow || state.activeReason === "hover")) {
            const rect = state.activeTarget.getBoundingClientRect();
            state.activeTargetRect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
            const perch = getCardPerch(state.activeTargetRect, vw, vh, dims.width, dims.height, isAr, state.activeTarget);
            state.goal = perch.point;
            setWhisperSide(perch.side);
            setWhisperShift(bubbleShift(perch.point, dims.width, vw, perch.side));
          }
          refreshBottomState();
        }, 90);
      }
    };

    const onResize = () => {
      if (resizeThrottleTimer !== null) return;
      resizeThrottleTimer = window.setTimeout(() => {
        resizeThrottleTimer = null;
        vw = window.innerWidth;
        vh = window.innerHeight;
        dims = getMascotDimensions(vw);
        canFollow = !reducedMotion && vw >= 640 && finePointerMedia.matches;

        if (!canFollow && state.activeReason !== "hover") {
          state.goal = getDockPoint(vw, vh, dims.width, dims.height, isAr);
          state.facingTarget = isAr ? 1 : -1;
          setWhisperSide(isAr ? "right" : "left");
        } else if (state.activeTarget) {
          const rect = state.activeTarget.getBoundingClientRect();
          state.activeTargetRect = { left: rect.left, top: rect.top, right: rect.right, bottom: rect.bottom };
          const perch = getCardPerch(state.activeTargetRect, vw, vh, dims.width, dims.height, isAr, state.activeTarget);
          state.goal = perch.point;
          setWhisperSide(perch.side);
        } else {
          state.goal = {
            x: clamp(state.goal.x, 14, Math.max(14, vw - dims.width - 14)),
            y: clamp(state.goal.y, 14, Math.max(14, vh - dims.height - 14)),
          };
        }
        refreshBottomState();
        wakeLoop();
      }, 110);
    };

    const onVisibilityChange = () => {
      isDocHidden = document.hidden;
      setPageHidden(isDocHidden);
      if (isDocHidden) {
        pauseLoop();
        blinkTimer = clearTimeoutRef(blinkTimer);
        lookTimer = clearTimeoutRef(lookTimer);
        inactivityTimer = clearTimeoutRef(inactivityTimer);
      } else {
        scheduleBlink();
        scheduleLookAround();
        resetInactivityTimer();
        wakeLoop();
      }
    };

    // Observe footer / contact CTA visibility for bottom wave
    const bottomTargets = Array.from(
      document.querySelectorAll<HTMLElement>("footer, [data-cta-banner-shell], .hs-cta-banner"),
    );
    const visibleBottomEls = new Set<Element>();
    const bottomObserver = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) visibleBottomEls.add(entry.target);
          else visibleBottomEls.delete(entry.target);
        }
        state.footerVisible = visibleBottomEls.size > 0;
        refreshBottomState();
      },
      { threshold: 0.2 },
    );
    bottomTargets.forEach((el) => bottomObserver.observe(el));

    // Initial pose render & timer bootstrap
    applyTransforms(performance.now());
    scheduleBlink();
    scheduleLookAround();
    resetInactivityTimer();
    refreshBottomState();

    finePointerMedia.addEventListener("change", onResize);
    window.addEventListener("pointermove", onPointerMove, { passive: true });
    document.addEventListener("pointerover", onPointerOver, true);
    document.addEventListener("pointerout", onPointerOut, true);
    document.addEventListener("focusin", onFocusIn);
    document.addEventListener("focusout", onFocusOut);
    document.addEventListener("click", onClick, { passive: true });
    window.addEventListener("keydown", onKeyDown, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onResize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);

    return () => {
      pauseLoop();
      clearWhisperTimer();
      blinkTimer = clearTimeoutRef(blinkTimer);
      lookTimer = clearTimeoutRef(lookTimer);
      lookReturnTimer = clearTimeoutRef(lookReturnTimer);
      inactivityTimer = clearTimeoutRef(inactivityTimer);
      idleCheckTimer = clearTimeoutRef(idleCheckTimer);
      returnHoverTimer = clearTimeoutRef(returnHoverTimer);
      hoverDwellTimer = clearTimeoutRef(hoverDwellTimer);
      touchSettleTimer = clearTimeoutRef(touchSettleTimer);
      touchReturnTimer = clearTimeoutRef(touchReturnTimer);
      glanceReturnTimer = clearTimeoutRef(glanceReturnTimer);
      scrollThrottleTimer = clearTimeoutRef(scrollThrottleTimer);
      resizeThrottleTimer = clearTimeoutRef(resizeThrottleTimer);
      bottomObserver.disconnect();
      finePointerMedia.removeEventListener("change", onResize);
      window.removeEventListener("pointermove", onPointerMove);
      document.removeEventListener("pointerover", onPointerOver, true);
      document.removeEventListener("pointerout", onPointerOut, true);
      document.removeEventListener("focusin", onFocusIn);
      document.removeEventListener("focusout", onFocusOut);
      document.removeEventListener("click", onClick);
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("scroll", onScroll);
      unmountDebug?.();
      window.removeEventListener("resize", onResize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
    };
  }, [dismissed, isAr, reducedMotion]);

  const dismiss = () => {
    try {
      window.localStorage.setItem(DISMISS_STORAGE_KEY, "1");
    } catch {
      // Ignore storage access restrictions.
    }
    notifyDismissed();
  };

  const restore = () => {
    try {
      window.localStorage.removeItem(DISMISS_STORAGE_KEY);
    } catch {
      // Ignore storage access restrictions.
    }
    notifyDismissed();
  };

  if (dismissed) {
    return (
      <div className="cs-layer" data-locale={isAr ? "ar" : "en"}>
        <button
          type="button"
          onClick={restore}
          className="cs-dock"
          aria-label={isAr ? "إظهار شخصية CodeLava التفاعلية" : "Show CodeLava interactive companion"}
        >
          <span className="cs-dock-code" aria-hidden="true">
            &lt;/&gt;
          </span>
          <span>{isAr ? "إظهار المستكشف" : "Show guide"}</span>
        </button>
      </div>
    );
  }

  return (
    <div
      className="cs-layer"
      data-locale={isAr ? "ar" : "en"}
      data-reduced={reducedMotion ? "true" : "false"}
      data-hidden={pageHidden ? "true" : "false"}
    >
      {/* Pooled trail & click-burst particles (pointer-events: none, CSS transform/opacity only) */}
      {!reducedMotion ? (
        <div className="cs-fx-pool" aria-hidden="true">
          {Array.from({ length: PARTICLE_POOL_SIZE }, (_, idx) => (
            <span
              key={idx}
              ref={(el) => {
                particlePoolRef.current[idx] = el;
              }}
              className="cs-fx-particle"
            />
          ))}
        </div>
      ) : null}

      <div
        ref={rigRef}
        className="cs-rig"
        data-mode="idle"
        data-settled={settled ? "true" : "false"}
        data-sleeping={sleeping ? "true" : "false"}
      >
        <div
          className="cs-whisper"
          dir={isAr ? "rtl" : "ltr"}
          data-side={whisperSide}
          style={{ ["--cs-shift" as string]: `${whisperShift}px` }}
          data-visible={whisperVisible ? "true" : "false"}
          data-interactive={showCtaLink ? "true" : "false"}
        >
          <span className="cs-whisper-main">
            <span className="cs-whisper-dot" aria-hidden="true" />
            <span className="cs-whisper-text">{whisperText}</span>
          </span>
          {showCtaLink ? (
            <Link href={`/${locale}/quote`} className="cs-whisper-link">
              {isAr ? "ابدأ مشروعك" : "Get a quote"}
            </Link>
          ) : null}
        </div>

        <span className="cs-art-wrap" aria-hidden="true">
          <CodeSurferArt
            svgRef={svgRef}
            reducedMotion={reducedMotion}
            sleeping={sleeping}
            scanning={scanning}
          />
        </span>

        <button
          type="button"
          onClick={dismiss}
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

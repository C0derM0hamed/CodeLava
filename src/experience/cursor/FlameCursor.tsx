"use client";

import { useEffect, useRef } from "react";

interface Rgb {
  r: number;
  g: number;
  b: number;
}

interface Particle {
  active: boolean;
  x: number;
  y: number;
  vx: number;
  vy: number;
  age: number;
  life: number;
  size: number;
  phase: number;
  isSmoke: boolean;
  /** Spawned over a dark band → additive "incandescent" rendering; otherwise warm source-over embers. */
  onDark: boolean;
}

export interface FlameCursorProps {
  /** Override default "View" label shown on [data-cursor="view"] in LTR. */
  viewLabelEn?: string;
  /** Override default "عرض" label shown on [data-cursor="view"] in RTL. */
  viewLabelAr?: string;
  /** Disable custom cursor programmatically (e.g., admin routes). */
  disabled?: boolean;
}

const POOL_SIZE = 72;
const DARK_SURFACE_SELECTOR = '.surface-dark, [data-surface="dark"]';

const INTERACTIVE_SELECTOR =
  'a, button, [role="button"], [role="tab"], summary, label[for], [data-cursor="pointer"], [data-cursor="magnetic"]';

const NATIVE_TEXT_SELECTOR =
  'input:not([type="checkbox"]):not([type="radio"]):not([type="submit"]):not([type="button"]):not([type="range"]), textarea, select, [contenteditable="true"], [data-cursor="native"], [data-cursor="hidden"]';

function parseCssColor(raw: string, fallback: Rgb): Rgb {
  const value = raw.trim();
  if (value.startsWith("#")) {
    const hex = value.slice(1);
    if (hex.length === 3) {
      return {
        r: parseInt(hex[0] + hex[0], 16),
        g: parseInt(hex[1] + hex[1], 16),
        b: parseInt(hex[2] + hex[2], 16),
      };
    }
    if (hex.length >= 6) {
      return {
        r: parseInt(hex.slice(0, 2), 16),
        g: parseInt(hex.slice(2, 4), 16),
        b: parseInt(hex.slice(4, 6), 16),
      };
    }
  }
  const m = value.match(/rgba?\(\s*([\d.]+)[,\s]+([\d.]+)[,\s]+([\d.]+)/);
  if (m) {
    return { r: Number(m[1]), g: Number(m[2]), b: Number(m[3]) };
  }
  return fallback;
}

function lerpRgb(a: Rgb, b: Rgb, t: number): Rgb {
  return {
    r: (a.r + (b.r - a.r) * t) | 0,
    g: (a.g + (b.g - a.g) * t) | 0,
    b: (a.b + (b.b - a.b) * t) | 0,
  };
}

/**
 * CodeLava signature Flame Cursor (v2, light-first).
 * A crisp, familiar arrow (ink blade + white rim on light, inverted on dark bands, molten on hover)
 * trailing a few small warm embers. Over `.surface-dark` bands the embers turn incandescent
 * (additive blend + faint smoke). Fine pointers only; disabled under reduced motion.
 * Zero React state updates per frame; fine-pointer only; disabled for reduced motion.
 */
export function FlameCursor({
  viewLabelEn = "View",
  viewLabelAr = "عرض",
  disabled = false,
}: FlameCursorProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef<HTMLDivElement | null>(null);
  const arrowWrapRef = useRef<HTMLDivElement | null>(null);
  const badgeRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (disabled || typeof window === "undefined") return;

    const mqFine = window.matchMedia("(pointer: fine) and (hover: hover)");
    const mqReduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    if (!mqFine.matches || mqReduced.matches) {
      return;
    }

    const canvas = canvasRef.current;
    const pointerEl = pointerRef.current;
    const arrowWrapEl = arrowWrapRef.current;
    const badgeEl = badgeRef.current;
    if (!canvas || !pointerEl || !arrowWrapEl || !badgeEl) return;

    const ctx = canvas.getContext("2d", { alpha: true });
    if (!ctx) return;

    // Resolve palette once from CSS custom properties (zero hardcoded hex)
    const styles = getComputedStyle(document.documentElement);
    const cCore = parseCssColor(styles.getPropertyValue("--lava-100"), { r: 255, g: 226, b: 199 });
    const cEmber = parseCssColor(styles.getPropertyValue("--ember"), { r: 255, g: 207, b: 74 });
    const cLavaHot = parseCssColor(styles.getPropertyValue("--lava-400"), { r: 255, g: 138, b: 42 });
    const cLava = parseCssColor(styles.getPropertyValue("--lava-500"), { r: 255, g: 106, b: 0 });
    const cCooling = parseCssColor(styles.getPropertyValue("--lava-700"), { r: 184, g: 54, b: 10 });
    const cAsh = parseCssColor(styles.getPropertyValue("--ash-500"), { r: 140, g: 131, b: 121 });
    const cDeep = parseCssColor(styles.getPropertyValue("--lava-600"), { r: 233, g: 78, b: 6 });

    // Pre-bake tip glow sprites once on mount so per-frame painting allocates zero gradients
    const makeAuraSprite = (core: Rgb, mid: Rgb) => {
      const sprite = document.createElement("canvas");
      sprite.width = 64;
      sprite.height = 64;
      const sctx = sprite.getContext("2d");
      if (sctx) {
        const g = sctx.createRadialGradient(32, 32, 0, 32, 32, 32);
        g.addColorStop(0, `rgba(${core.r},${core.g},${core.b},1)`);
        g.addColorStop(0.5, `rgba(${mid.r},${mid.g},${mid.b},0.45)`);
        g.addColorStop(1, `rgba(${mid.r},${mid.g},${mid.b},0)`);
        sctx.fillStyle = g;
        sctx.fillRect(0, 0, 64, 64);
      }
      return sprite;
    };
    const auraSpriteDark = makeAuraSprite(cEmber, cLava);
    const auraSpriteLight = makeAuraSprite(cLavaHot, cLava);

    // Pre-allocated particle pool (zero GC churn)
    const pool: Particle[] = Array.from({ length: POOL_SIZE }, () => ({
      active: false,
      x: 0,
      y: 0,
      vx: 0,
      vy: 0,
      age: 0,
      life: 0.5,
      size: 2,
      phase: 0,
      isSmoke: false,
      onDark: false,
    }));
    let cursorPoolIdx = 0;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();

    // Mutable frame state (no React state)
    let x = -200;
    let y = -200;
    let lastX = -200;
    let lastY = -200;
    let speed = 0;
    let visible = false;
    let isNativeMode = false;
    let isHover = false;
    let isView = false;
    let isPressed = false;
    let isRtlContext = document.documentElement.dir === "rtl";
    let isDarkSurface = false;
    let currentScale = 1;
    let currentRotate = 0;
    let spawnCarry = 0;
    let rafId = 0;
    let lastTime = 0;
    let lastCanvasStep = 0;
    let pointerDirty = false;
    let activeCount = 0;
    let activeClassApplied = false;
    let lastTarget: EventTarget | null = null;
    let lastShownArrow: boolean | null = null;
    let lastTone = "";
    let lastHot = "";
    let lastBadgeKey = "";
    // Track previous frame's painted bounds so we only clear dirty pixels (95%+ less fill-rate)
    let dirtyMinX = 0;
    let dirtyMinY = 0;
    let dirtyMaxX = 0;
    let dirtyMaxY = 0;
    let hasDirty = false;

    const enableCursorClass = (enable: boolean) => {
      if (enable === activeClassApplied) return;
      activeClassApplied = enable;
      document.documentElement.classList.toggle("cursor-flame-active", enable);
    };

    const spawnParticle = (
      px: number,
      py: number,
      boostX: number,
      boostY: number,
      intensity: number,
      smoke = false,
    ) => {
      const p = pool[cursorPoolIdx];
      cursorPoolIdx = (cursorPoolIdx + 1) % POOL_SIZE;
      if (!p.active) activeCount++;

      const spread = (Math.random() - 0.5) * (smoke ? 26 : 16 + intensity * 12);
      p.active = true;
      p.onDark = isDarkSurface;
      p.x = px + (Math.random() - 0.5) * 3.5;
      p.y = py + (Math.random() - 0.5) * 3.5;
      p.vx = spread - boostX * 0.16;
      p.vy = -(22 + Math.random() * (smoke ? 24 : 38 + intensity * 26)) - boostY * 0.12;
      p.age = 0;
      p.life = smoke
        ? 0.52 + Math.random() * 0.38
        : 0.3 + Math.random() * (0.34 + intensity * 0.22);
      p.size = smoke
        ? 2.4 + Math.random() * 2.5
        : isDarkSurface
          ? 1.1 + Math.random() * (1.7 + intensity * 1.1)
          : 0.8 + Math.random() * (1.1 + intensity * 0.7);
      p.phase = Math.random() * Math.PI * 2;
      p.isSmoke = smoke;
    };

    const setBadge = (shown: boolean, label = "", rtl = false) => {
      const key = shown ? `1|${rtl ? "r" : "l"}|${label}` : `0|${rtl ? "r" : "l"}`;
      if (key === lastBadgeKey) return;
      lastBadgeKey = key;
      if (shown) {
        if (badgeEl.textContent !== label) badgeEl.textContent = label;
        badgeEl.dir = rtl ? "rtl" : "ltr";
        badgeEl.style.opacity = "1";
        badgeEl.style.transform = rtl
          ? "translate3d(-14px, 18px, 0) scale(1)"
          : "translate3d(20px, 18px, 0) scale(1)";
      } else {
        badgeEl.style.opacity = "0";
        badgeEl.style.transform = rtl
          ? "translate3d(-10px, 22px, 0) scale(0.9)"
          : "translate3d(16px, 22px, 0) scale(0.9)";
      }
    };

    const inspectTarget = (target: EventTarget | null) => {
      if (target === lastTarget) return;
      lastTarget = target;

      if (!(target instanceof Element)) {
        isNativeMode = false;
        isHover = false;
        isView = false;
        setBadge(false, "", isRtlContext);
        return;
      }

      isDarkSurface = Boolean(target.closest(DARK_SURFACE_SELECTOR));
      const nextTone = isDarkSurface ? "dark" : "light";
      if (nextTone !== lastTone) {
        lastTone = nextTone;
        pointerEl.dataset.cursorTone = nextTone;
      }

      const dirHost = target.closest("[dir]");
      isRtlContext = (dirHost?.getAttribute("dir") ?? document.documentElement.dir) === "rtl";

      if (target.closest(NATIVE_TEXT_SELECTOR)) {
        isNativeMode = true;
        isHover = false;
        isView = false;
        setBadge(false, "", isRtlContext);
        return;
      }

      isNativeMode = false;

      const viewHost = target.closest('[data-cursor="view"], [data-cursor-label]');
      if (viewHost) {
        const customLabel = viewHost.getAttribute("data-cursor-label");
        const labelText = customLabel || (isRtlContext ? viewLabelAr : viewLabelEn);
        isView = true;
        isHover = true;
        setBadge(true, labelText, isRtlContext);
        return;
      }

      isView = false;
      setBadge(false, "", isRtlContext);
      isHover = Boolean(target.closest(INTERACTIVE_SELECTOR));
    };

    const startLoop = () => {
      if (rafId !== 0 || document.hidden) return;
      const now = performance.now();
      lastTime = now;
      lastCanvasStep = now - 34;
      rafId = requestAnimationFrame(tick);
    };

    const stopLoop = () => {
      if (rafId !== 0) {
        cancelAnimationFrame(rafId);
        rafId = 0;
      }
    };

    const tick = (now: number) => {
      rafId = 0;
      const dt = Math.min((now - lastTime) / 1000, 0.05);
      lastTime = now;

      // Velocity & intensity
      const dx = x - lastX;
      const dy = y - lastY;
      const moved = dx !== 0 || dy !== 0;
      const instSpeed = dt > 0 ? Math.hypot(dx, dy) / dt : 0;
      speed = speed * 0.72 + instSpeed * 0.28;
      lastX = x;
      lastY = y;

      const speedNorm = Math.min(speed / 1350, 1);
      const flare = isHover ? 0.55 : 0;
      const intensity = Math.min(1.25, speedNorm * 0.95 + flare + (isPressed ? 0.45 : 0));

      // Imperative pointer arrow positioning — only update DOM attributes/styles when changed
      const showArrow = visible && !isNativeMode;
      if (showArrow !== lastShownArrow) {
        lastShownArrow = showArrow;
        pointerEl.style.opacity = showArrow ? "1" : "0";
      }
      if (showArrow) {
        const targetScale = isPressed ? 0.9 : isView ? 1.12 : isHover ? 1.04 : 1;
        const maxTilt = isHover ? 4 : 10;
        const targetRotate = Math.max(-maxTilt, Math.min(maxTilt, dx * (isHover ? 0.16 : 0.35)));
        const scaleSettled = Math.abs(targetScale - currentScale) <= 0.002 && Math.abs(targetRotate - currentRotate) <= 0.05;
        currentScale += (targetScale - currentScale) * Math.min(1, dt * 18);
        currentRotate += (targetRotate - currentRotate) * Math.min(1, dt * 14);

        if (pointerDirty || moved) {
          pointerEl.style.transform = `translate3d(${x}px, ${y}px, 0)`;
          pointerDirty = false;
        }
        if (!scaleSettled || moved) {
          arrowWrapEl.style.transform = `scale(${currentScale.toFixed(3)}) rotate(${currentRotate.toFixed(2)}deg)`;
        }
        const nextHot = isHover && !isView ? "1" : "0";
        if (nextHot !== lastHot) {
          lastHot = nextHot;
          arrowWrapEl.dataset.hot = nextHot;
        }
      }

      // When moving/clicking update embers smoothly; when stationary throttle canvas work to ~30fps
      const canvasElapsedMs = now - lastCanvasStep;
      const shouldStepCanvas = moved || isPressed || canvasElapsedMs >= 33;
      if (!shouldStepCanvas) {
        if ((showArrow || activeCount > 0) && !document.hidden) {
          rafId = requestAnimationFrame(tick);
        }
        return;
      }
      const cdt = Math.min(canvasElapsedMs / 1000, 0.06);
      lastCanvasStep = now;

      // Emit particles when visible and not over native text inputs
      if (showArrow) {
        const rate = isDarkSurface ? 8 + intensity * 52 : 3 + intensity * 26;
        spawnCarry += rate * cdt;

        const count = Math.min(4, Math.floor(spawnCarry));
        spawnCarry -= count;

        const tipX = x + 3;
        const tipY = y + 4;
        for (let i = 0; i < count; i++) {
          const frac = count > 1 ? i / count : 0;
          const sx = tipX - dx * frac * 0.65;
          const sy = tipY - dy * frac * 0.65;
          spawnParticle(sx, sy, dx, dy, intensity, false);
        }
      }

      // Clear only previous frame's painted dirty rect instead of full viewport
      if (hasDirty) {
        const cx = Math.max(0, Math.floor(dirtyMinX) - 2);
        const cy = Math.max(0, Math.floor(dirtyMinY) - 2);
        const cw = Math.min(width - cx, Math.ceil(dirtyMaxX - cx) + 4);
        const ch = Math.min(height - cy, Math.ceil(dirtyMaxY - cy) + 4);
        if (cw > 0 && ch > 0) {
          ctx.clearRect(cx, cy, cw, ch);
        }
        hasDirty = false;
      }

      if (activeCount > 0) {
        let nextMinX = width;
        let nextMinY = height;
        let nextMaxX = 0;
        let nextMaxY = 0;
        const markDirty = (px: number, py: number, pr: number) => {
          if (px - pr < nextMinX) nextMinX = px - pr;
          if (py - pr < nextMinY) nextMinY = py - pr;
          if (px + pr > nextMaxX) nextMaxX = px + pr;
          if (py + pr > nextMaxY) nextMaxY = py + pr;
          hasDirty = true;
        };

        // Pre-baked tip aura drawn with 0 allocations
        if (showArrow && (isHover || speedNorm > 0.12)) {
          const auraR = (isDarkSurface ? 14 : 10) + intensity * (isDarkSurface ? 14 : 8);
          const auraAlpha = isDarkSurface
            ? Math.min(0.32, 0.1 + intensity * 0.16)
            : Math.min(0.16, 0.05 + intensity * 0.08);
          ctx.save();
          ctx.globalCompositeOperation = isDarkSurface ? "lighter" : "source-over";
          ctx.globalAlpha = auraAlpha;
          ctx.drawImage(
            isDarkSurface ? auraSpriteDark : auraSpriteLight,
            x + 3 - auraR,
            y + 4 - auraR,
            auraR * 2,
            auraR * 2,
          );
          ctx.restore();
          markDirty(x + 3, y + 4, auraR + 1);
        }

        // Pass 1: Fading ash smoke wisps (normal blend)
        ctx.globalCompositeOperation = "source-over";
        for (let i = 0; i < POOL_SIZE; i++) {
          const p = pool[i];
          if (!p.active) continue;

          p.age += cdt;
          if (p.age >= p.life) {
            p.active = false;
            activeCount--;
            continue;
          }

          // Thermal rise + subtle organic turbulence
          const turb = Math.sin(p.age * 11 + p.phase) * 26;
          p.vx += turb * cdt;
          p.vx *= 0.95;
          p.vy -= (p.isSmoke ? 14 : 32) * cdt;
          p.x += p.vx * cdt;
          p.y += p.vy * cdt;

          if (p.isSmoke) {
            const t = p.age / p.life;
            const alpha = (1 - t) * (1 - t) * 0.18;
            const rad = p.size * (1 + t * 1.45);
            ctx.fillStyle = `rgba(${cAsh.r},${cAsh.g},${cAsh.b},${alpha.toFixed(3)})`;
            ctx.beginPath();
            ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
            ctx.fill();
            markDirty(p.x, p.y, rad + 1);
          }
        }

        // Pass 2a: embers over light surfaces — warm, saturated, normal blend (additive vanishes on white)
        for (let i = 0; i < POOL_SIZE; i++) {
          const p = pool[i];
          if (!p.active || p.isSmoke || p.onDark) continue;
          const t = p.age / p.life;
          const col = t < 0.45 ? lerpRgb(cLavaHot, cLava, t / 0.45) : lerpRgb(cLava, cDeep, (t - 0.45) / 0.55);
          const alpha = (1 - t) * (1 - t * 0.3) * 0.62;
          const rad = Math.max(0.4, p.size * (1 - t * 0.6));
          ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
          markDirty(p.x, p.y, rad + 1);
        }

        // Pass 2b: hot embers over dark bands (additive blend for incandescent light)
        ctx.globalCompositeOperation = "lighter";
        for (let i = 0; i < POOL_SIZE; i++) {
          const p = pool[i];
          if (!p.active || p.isSmoke || !p.onDark) continue;

          const t = p.age / p.life;
          let col: Rgb;
          if (t < 0.18) {
            col = lerpRgb(cCore, cEmber, t / 0.18);
          } else if (t < 0.5) {
            col = lerpRgb(cEmber, cLavaHot, (t - 0.18) / 0.32);
          } else if (t < 0.8) {
            col = lerpRgb(cLavaHot, cLava, (t - 0.5) / 0.3);
          } else {
            col = lerpRgb(cLava, cCooling, (t - 0.8) / 0.2);
          }

          const alpha = (1 - t) * (1 - t * 0.45) * 0.8;
          const rad = Math.max(0.45, p.size * (1 - t * 0.72));

          ctx.fillStyle = `rgba(${col.r},${col.g},${col.b},${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(p.x, p.y, rad, 0, Math.PI * 2);
          ctx.fill();
          markDirty(p.x, p.y, rad + 1);
        }
        ctx.globalCompositeOperation = "source-over";

        if (hasDirty) {
          dirtyMinX = nextMinX;
          dirtyMinY = nextMinY;
          dirtyMaxX = nextMaxX;
          dirtyMaxY = nextMaxY;
        }
      }

      // Keep running only while pointer is active or particles are still alive
      if ((showArrow || activeCount > 0) && !document.hidden) {
        rafId = requestAnimationFrame(tick);
      }
    };

    const onPointerMove = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") {
        visible = false;
        enableCursorClass(false);
        return;
      }

      if (!visible) {
        lastX = e.clientX;
        lastY = e.clientY;
        visible = true;
        enableCursorClass(true);
      }
      x = e.clientX;
      y = e.clientY;
      pointerDirty = true;
      inspectTarget(e.target);
      startLoop();
    };

    const onScrollReset = () => {
      lastTarget = null;
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" && e.pointerType !== "pen") return;
      isPressed = true;
      if (visible && !isNativeMode) {
        const burst = isDarkSurface ? 8 : 5;
        for (let i = 0; i < burst; i++) {
          const angle = (Math.PI * 2 * i) / burst + Math.random() * 0.4;
          spawnParticle(
            e.clientX + 3,
            e.clientY + 4,
            Math.cos(angle) * -90,
            Math.sin(angle) * -90,
            1.1,
            false,
          );
        }
        startLoop();
      }
    };

    const onPointerUp = () => {
      isPressed = false;
    };

    const onPointerLeave = () => {
      visible = false;
      isHover = false;
      isView = false;
      isPressed = false;
      lastShownArrow = false;
      pointerEl.style.opacity = "0";
      lastTarget = null;
      setBadge(false, "", isRtlContext);
    };

    const onVisibilityChange = () => {
      if (document.hidden) {
        stopLoop();
      } else if (visible || activeCount > 0) {
        startLoop();
      }
    };

    const onMediaChange = () => {
      if (!mqFine.matches || mqReduced.matches) {
        visible = false;
        enableCursorClass(false);
        stopLoop();
        ctx.clearRect(0, 0, width, height);
        pointerEl.style.opacity = "0";
      }
    };

    window.addEventListener("pointermove", onPointerMove, { passive: true });
    window.addEventListener("pointerdown", onPointerDown, { passive: true });
    window.addEventListener("pointerup", onPointerUp, { passive: true });
    window.addEventListener("scroll", onScrollReset, { passive: true });
    document.documentElement.addEventListener("pointerleave", onPointerLeave, { passive: true });
    window.addEventListener("blur", onPointerLeave, { passive: true });
    window.addEventListener("resize", resize, { passive: true });
    document.addEventListener("visibilitychange", onVisibilityChange);
    mqFine.addEventListener("change", onMediaChange);
    mqReduced.addEventListener("change", onMediaChange);

    return () => {
      stopLoop();
      enableCursorClass(false);
      window.removeEventListener("pointermove", onPointerMove);
      window.removeEventListener("pointerdown", onPointerDown);
      window.removeEventListener("pointerup", onPointerUp);
      window.removeEventListener("scroll", onScrollReset);
      document.documentElement.removeEventListener("pointerleave", onPointerLeave);
      window.removeEventListener("blur", onPointerLeave);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibilityChange);
      mqFine.removeEventListener("change", onMediaChange);
      mqReduced.removeEventListener("change", onMediaChange);
    };
  }, [disabled, viewLabelEn, viewLabelAr]);

  if (disabled) return null;

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-[var(--z-cursor)] overflow-hidden"
    >
      {/* Pooled Canvas 2D ember & heat particle layer */}
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* Natural crisp SVG arrow pointer + contextual View/عرض badge */}
      <div
        ref={pointerRef}
        className="fixed left-0 top-0 bg-transparent opacity-0 will-change-transform"
        style={{ transition: "opacity 140ms ease-out" }}
      >
        <div
          ref={arrowWrapRef}
          data-hot="0"
          className="group/arrow relative origin-[2px_2px] will-change-transform"
        >
          <svg
            width="20"
            height="24"
            viewBox="0 0 23 27"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="block overflow-visible drop-shadow-[0_2px_4px_rgb(21_26_41/0.28)] transition-[opacity,transform] duration-150 ease-out group-data-[hot='1']/arrow:scale-75 group-data-[hot='1']/arrow:opacity-0"
          >
            {/* Classic arrow: ink blade + white rim on light; inverted on dark bands; molten on hover */}
            <path
              d="M2.2 1.8L20.4 15.1L12.1 16.4L15.7 23.6L12.7 25.1L9.1 17.8L3.4 22.7L2.2 1.8Z"
              strokeWidth="1.6"
              strokeLinejoin="round"
              className="fill-ink-900 stroke-pearl-50 transition-[fill,stroke] duration-200 group-data-[hot='1']/arrow:fill-lava-600 [[data-cursor-tone='dark']_&]:fill-pearl-50 [[data-cursor-tone='dark']_&]:stroke-ink-900 [[data-cursor-tone='dark']_&]:group-data-[hot='1']/arrow:fill-lava-400"
            />
            {/* Ember glint at the tip */}
            <circle cx="3.6" cy="4.4" r="1.35" fill="var(--lava-400)" />
          </svg>

          {/* Hover state: sculpted volcanic pointing hand (index tip anchored at pointer hotspot) */}
          <svg
            width="23"
            height="25"
            viewBox="0 0 24 26"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="pointer-events-none absolute -left-[5px] -top-[1px] block overflow-visible opacity-0 scale-75 drop-shadow-[0_3px_6px_rgb(21_26_41/0.34)] transition-[opacity,transform] duration-150 ease-out group-data-[hot='1']/arrow:scale-100 group-data-[hot='1']/arrow:opacity-100"
          >
            <path
              d="M6.2 11.8V3.4C6.2 2.4 7.0 1.6 7.8 1.6C8.7 1.6 9.4 2.4 9.4 3.4V10.4C9.5 9.2 10.6 8.5 11.7 8.9C12.5 9.2 12.8 9.9 12.8 10.9C13.0 9.8 14.0 9.2 15.1 9.6C15.9 9.9 16.2 10.6 16.2 11.6C16.4 10.8 17.4 10.3 18.3 10.8C19.0 11.2 19.3 12.0 19.3 13.1V16.6C19.3 20.5 16.4 23.4 12.3 23.4H10.0C7.0 23.4 4.9 21.4 3.3 18.6L1.6 15.7C1.0 14.6 1.4 13.2 2.5 12.7C3.5 12.2 4.7 12.6 5.3 13.6L6.2 15.1V11.8Z"
              strokeWidth="1.55"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="fill-lava-600 stroke-pearl-50 transition-[fill,stroke] duration-150 [[data-cursor-tone='dark']_&]:fill-pearl-50 [[data-cursor-tone='dark']_&]:stroke-ink-900"
            />
            <circle
              cx="7.8"
              cy="3.9"
              r="1.15"
              className="fill-ember [[data-cursor-tone='dark']_&]:fill-lava-500"
            />
          </svg>
        </div>

        {/* Floating contextual label for [data-cursor="view"] */}
        <div
          ref={badgeRef}
          className="absolute left-0 top-0 whitespace-nowrap rounded-[var(--radius-pill)] px-3 py-1.5 text-xs font-semibold text-pearl-50 opacity-0 shadow-[var(--shadow-lava)] will-change-transform [background-image:var(--gradient-cta)]"
          style={{
            transition: "opacity 160ms var(--ease-out-expo), transform 180ms var(--ease-out-expo)",
          }}
        >
          {viewLabelEn}
        </div>
      </div>
    </div>
  );
}

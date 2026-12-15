import manifest from "../../../public/media/hero/seq/manifest.json";
import { createVolcanoFire } from "./volcano-fire";

type Tier = keyof typeof manifest.tiers;
type Frame = { index: number; tier: Tier; bitmap: ImageBitmap };
type Request = Pick<Frame, "index" | "tier">;

const last = manifest.frameCount - 1;
const frameVersion = "version" in manifest && manifest.version ? `?v=${manifest.version}` : "";
const anchors = [0, 0.25, 0.5, 0.75, 1].map((p) => Math.round(last * p));
const IDLE_FRAME_INTERVAL_MS = 34; // ~29fps ambient embers when not scrolling (prevents 120Hz burn)
const key = ({ index, tier }: Request) => tier + "/" + String(index).padStart(3, "0");
const clamp = (n: number) => Math.max(0, Math.min(1, n));
const smoothstep = (edge0: number, edge1: number, x: number) => {
  const t = clamp((x - edge0) / (edge1 - edge0));
  return t * t * (3 - 2 * t);
};

export function mountDaylight(art: HTMLElement, signal: AbortSignal, onProgress?: (progress: number) => void) {
  const stage = art.closest<HTMLElement>(".dl-stage");
  const pin = stage?.querySelector<HTMLElement>(".dl-pin");
  const canvas = art.querySelector<HTMLCanvasElement>(".dl-sequence");
  const context = canvas?.getContext("2d", { alpha: false });
  if (!stage || !pin || !canvas || !context || signal.aborted || typeof createImageBitmap !== "function") return null;

  const phases = Array.from(stage.querySelectorAll<HTMLElement>("[data-dl-phase]"));
  const rtl = stage.dir === "rtl";
  const backdrop = getComputedStyle(pin).backgroundColor;
  const fire = createVolcanoFire();
  const cache = new Map<string, Frame>();
  const pending = new Map<string, AbortController>();
  const failures = new Map<string, number>();
  let tier: Tier = "desktop";
  let currentDpr = 1;
  let active = false;
  let disposed = false;
  let raf = 0;
  let lastPaintTime = 0;
  let lastFrameRendered = -1;
  let lastPinHeight = "";
  let target = 0;
  let direction = 1;
  let start = 0;
  let travel = 1;
  let progress = -1;
  let phase = -1;
  let cachedFeatherKey = "";
  let featherLeft: CanvasGradient | null = null;
  let featherRight: CanvasGradient | null = null;
  let featherTop: CanvasGradient | null = null;
  let featherBottom: CanvasGradient | null = null;

  function ensureFeatherGradients(x: number, y: number, width: number, height: number) {
    if (!context) return;
    const geomKey = `${x.toFixed(1)},${y.toFixed(1)},${width.toFixed(1)},${height.toFixed(1)}`;
    if (geomKey === cachedFeatherKey) return;
    cachedFeatherKey = geomKey;

    const fadeW = Math.max(36, width * 0.16);
    const fadeH = Math.max(36, height * 0.18);
    const transparent = "rgba(0,0,0,0)";

    const gL = context.createLinearGradient(x, 0, x + fadeW, 0);
    gL.addColorStop(0, backdrop);
    gL.addColorStop(1, transparent);
    featherLeft = gL;

    const gR = context.createLinearGradient(x + width - fadeW, 0, x + width, 0);
    gR.addColorStop(0, transparent);
    gR.addColorStop(1, backdrop);
    featherRight = gR;

    const gT = context.createLinearGradient(0, y, 0, y + fadeH);
    gT.addColorStop(0, backdrop);
    gT.addColorStop(1, transparent);
    featherTop = gT;

    const gB = context.createLinearGradient(0, y + height - fadeH, 0, y + height);
    gB.addColorStop(0, transparent);
    gB.addColorStop(1, backdrop);
    featherBottom = gB;
  }

  function paint(dt: number) {
    let best: Frame | undefined;
    for (const frame of cache.values()) {
      const distance = Math.abs(frame.index - target);
      const previous = best ? Math.abs(best.index - target) : Infinity;
      if (distance < previous || (distance === previous && frame.tier === tier)) best = frame;
    }
    if (!best || !context || !canvas) return;
    const id = key(best);
    cache.delete(id);
    cache.set(id, best);
    lastFrameRendered = best.index;

    const { width: w, height: h } = canvas;
    const img = best.bitmap;
    const compact = art.clientWidth <= 900;
    const cover = Math.max(w / img.width, h / img.height);
    const clampedProgress = Math.max(0, progress);
    const reveal = smoothstep(0.66, 0.82, clampedProgress);

    const endScale = compact ? Math.min(cover * 0.86, (w * 1.15) / img.width) : cover * 0.68;
    const scale = cover + (endScale - cover) * reveal;
    const width = img.width * scale;
    const height = img.height * scale;

    const startX = (w - img.width * cover) * (compact ? 0.68 : rtl ? 0.66 : 0.34);
    const startY = (h - img.height * cover) * (compact ? 0.42 : 0.46);
    const endX = (compact ? w * 0.5 : rtl ? w * 0.30 : w * 0.70) - width * 0.5;
    const endY = (compact ? h * 0.33 : h * 0.50) - height * 0.5;

    const x = startX + (endX - startX) * reveal;
    const y = startY + (endY - startY) * reveal;

    context.fillStyle = backdrop;
    context.fillRect(0, 0, w, h);
    context.drawImage(img, x, y, width, height);

    const frameRect = {
      x,
      y,
      width,
      height,
      reveal,
      progress: clampedProgress,
      compact,
      dpr: currentDpr,
    };

    // Volumetric crater bloom, convective shimmer & ballistic lava arcs
    fire.renderCraterLayer(context, dt, frameRect);

    // Subtle edge feathering during final logo identity reveal + delicate crown embers
    if (reveal > 0.01) {
      ensureFeatherGradients(x, y, width, height);
      const fadeW = Math.max(36, width * 0.16);
      const fadeH = Math.max(36, height * 0.18);
      context.save();
      context.globalAlpha = reveal;
      if (featherLeft) {
        context.fillStyle = featherLeft;
        context.fillRect(x - 2, y - 2, fadeW + 4, height + 4);
      }
      if (featherRight) {
        context.fillStyle = featherRight;
        context.fillRect(x + width - fadeW - 2, y - 2, fadeW + 4, height + 4);
      }
      if (featherTop) {
        context.fillStyle = featherTop;
        context.fillRect(x - 2, y - 2, width + 4, fadeH + 4);
      }
      if (featherBottom) {
        context.fillStyle = featherBottom;
        context.fillRect(x - 2, y + height - fadeH - 2, width + 4, fadeH + 4);
      }
      context.restore();
      fire.renderIdentityLayer(context, frameRect);
    }

    canvas.style.opacity = String(clamp(target / Math.max(1, last * 0.12)));
    art.dataset.sequenceReady = "";
  }

  function wanted(): Request[] {
    const requests: Request[] = [{ index: target, tier }];
    const radius = tier === "hidpi" ? 1 : 2;
    for (let d = 1; d <= radius; d++) {
      for (const sign of [direction, -direction]) {
        const index = target + sign * d;
        if (index >= 0 && index <= last) requests.push({ index, tier });
      }
    }
    // Warm sparse keyframe anchors in the active tier only (never fetch mobile frames on desktop).
    if (cache.size > 0) {
      for (const index of anchors) {
        if (index === 0 && tier !== "mobile") continue;
        requests.push({ index, tier });
      }
    }
    return requests;
  }

  function trim() {
    const limit = tier === "hidpi" ? 4 : 8;
    const detail = [...cache].filter(([, f]) => !anchors.includes(f.index));
    for (const [id, frame] of detail.slice(0, Math.max(0, detail.length - limit))) {
      cache.delete(id);
      frame.bitmap.close();
    }
  }

  async function load(request: Request) {
    const id = key(request);
    const controller = new AbortController();
    pending.set(id, controller);
    try {
      const response = await fetch(`/media/hero/seq/${id}.${manifest.format}${frameVersion}`, { signal: controller.signal, cache: "force-cache" });
      if (!response.ok) throw new Error(String(response.status));
      const blob = await response.blob();
      if (controller.signal.aborted) return;
      const bitmap = await createImageBitmap(blob);
      if (disposed || controller.signal.aborted) { bitmap.close(); return; }
      cache.set(id, { ...request, bitmap });
      trim();
    } catch {
      if (!controller.signal.aborted) failures.set(id, (failures.get(id) ?? 0) + 1);
    } finally {
      pending.delete(id);
      schedule();
    }
  }

  function update(now: number) {
    raf = 0;
    if (!active || disposed) return;

    const next = clamp((scrollY - start) / travel);
    const scrollChanged = Math.abs(next - progress) > 0.0005;
    if (scrollChanged) {
      direction = next >= progress ? 1 : -1;
      progress = next;
      onProgress?.(next);
      target = Math.round(next * last);
      stage!.style.setProperty("--dl-progress", next.toFixed(4));
      stage!.style.setProperty("--dl-copy-y", (-20 * clamp((next - 0.5) / 0.5)).toFixed(1) + "px");
      const index = next < 0.16 ? 0 : next < 0.36 ? 1 : next < 0.56 ? 2 : next < 0.76 ? 3 : 4;
      if (index !== phase) {
        phases.forEach((node, i) => {
          node.dataset.active = i === index ? "true" : "false";
        });
        phase = index;
      }
    }

    const needNewFrame = target !== lastFrameRendered;
    const elapsedMs = lastPaintTime > 0 ? now - lastPaintTime : IDLE_FRAME_INTERVAL_MS;
    if (scrollChanged || needNewFrame || elapsedMs >= IDLE_FRAME_INTERVAL_MS) {
      const dt = lastPaintTime > 0 ? Math.min(elapsedMs / 1000, 0.05) : 1 / 60;
      lastPaintTime = now;
      paint(dt);
    }

    for (const frame of wanted()) {
      if (pending.size >= 2) break;
      const id = key(frame);
      if (!cache.has(id) && !pending.has(id) && (failures.get(id) ?? 0) < 2) void load(frame);
    }

    schedule();
  }

  function schedule() {
    if (active && !disposed && !raf) raf = requestAnimationFrame(update);
  }

  function measure() {
    if (!canvas || !pin || !stage) return;
    // Read all layout metrics before any CSS writes to avoid forced synchronous reflow.
    const w = art.clientWidth;
    const h = art.clientHeight;
    const pinHeight = pin.offsetHeight;
    const stageTop = stage.getBoundingClientRect().top + scrollY;
    const stageHeight = stage.offsetHeight;
    const isStory = stage.hasAttribute("data-daylight-stage");

    const dpr = Math.min(devicePixelRatio || 1, 1.35, 2560 / Math.max(1, w, h));
    currentDpr = dpr;
    const width = Math.max(1, Math.round(w * dpr));
    const height = Math.max(1, Math.round(h * dpr));
    tier = w <= 900 ? "mobile" : width > 2100 ? "hidpi" : "desktop";
    if (width !== canvas.width || height !== canvas.height) {
      canvas.width = width;
      canvas.height = height;
    }

    const pinStr = pinHeight + "px";
    if (pinStr !== lastPinHeight) {
      lastPinHeight = pinStr;
      stage.style.setProperty("--dl-pin-height", pinStr);
    }
    start = stageTop + Math.max(0, pinHeight - innerHeight);
    travel = Math.max(1, isStory ? stageHeight - pinHeight : pinHeight);
    schedule();
  }

  const observer = new ResizeObserver(measure);
  observer.observe(art);
  window.addEventListener("resize", measure, { passive: true });
  window.addEventListener("scroll", schedule, { passive: true });

  function setVisible(value: boolean) {
    if (disposed || active === value) return;
    active = value;
    if (value) {
      lastPaintTime = 0;
      if (stage!.hasAttribute("data-daylight-stage")) stage!.dataset.story = "";
      measure();
    } else {
      cancelAnimationFrame(raf);
      raf = 0;
      lastPaintTime = 0;
      pending.forEach(controller => controller.abort());
    }
  }

  function dispose() {
    setVisible(false);
    disposed = true;
    fire.reset();
    observer.disconnect();
    window.removeEventListener("resize", measure);
    window.removeEventListener("scroll", schedule);
    signal.removeEventListener("abort", dispose);
    cache.forEach(frame => frame.bitmap.close());
    cache.clear();
    canvas!.width = canvas!.height = 1;
    delete art.dataset.sequenceReady;
    delete stage!.dataset.story;
    for (const prop of ["--dl-pin-height", "--dl-progress", "--dl-copy-y"]) stage!.style.removeProperty(prop);
    phases.forEach((node, i) => {
      node.dataset.active = i === 0 ? "true" : "false";
    });
  }

  signal.addEventListener("abort", dispose, { once: true });
  return { setVisible, dispose };
}

"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { cn } from "@/components/ui/cn";
import type { AppLocale } from "@/i18n/routing";
import { VolcanicHeading, VolcanicWaveEdge } from "../home/HomePrimitives";
import { DeviceFrame } from "./DeviceFrame";
import { hasStatusBar, screenRatio, screensFor, type DeviceKind } from "./device";
import type { CaseStudyGalleryItem } from "./types";

export interface DeviceShowcaseProps {
  locale: AppLocale;
  device: DeviceKind;
  projectTitle: string;
  gallery: CaseStudyGalleryItem[];
  headingTitle: string;
  eyebrowLabel?: string;
  labels: { previousSlide: string; nextSlide: string; goToSlidePrefix: string };
}

/** A floating device whose screen swipes through the project's shots, with a thumbnail rail below. */
export function DeviceShowcase({ locale, device, projectTitle, gallery, headingTitle, eyebrowLabel, labels }: DeviceShowcaseProps) {
  const isRtl = locale === "ar";
  const items = screensFor(gallery.map((g) => ({ ...g.media, caption: g.caption })), device);
  const [active, setActive] = useState(0);
  const swipe = useRef<{ x: number; y: number; id: number } | null>(null);
  const thumbsRef = useRef<HTMLUListElement>(null);
  const interacted = useRef(false);

  // Keep the active thumbnail visible inside the rail (horizontal only — never scrolls the page).
  useEffect(() => {
    const rail = thumbsRef.current;
    const thumb = rail?.children[active] as HTMLElement | undefined;
    if (!rail || !thumb || !interacted.current) return;
    const r = rail.getBoundingClientRect();
    const t = thumb.getBoundingClientRect();
    const delta = t.left + t.width / 2 - (r.left + r.width / 2);
    rail.scrollBy({ left: delta, behavior: "smooth" });
  }, [active]);

  const goTo = useCallback(
    (i: number) => {
      interacted.current = true;
      setActive(Math.max(0, Math.min(items.length - 1, i)));
    },
    [items.length],
  );

  // Keyboard arrows when the device has focus (RTL-aware).
  const onKeyDown = (e: React.KeyboardEvent) => {
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
    e.preventDefault();
    const forward = (e.key === "ArrowRight") !== isRtl;
    goTo(active + (forward ? 1 : -1));
  };

  const onPointerDown = (e: React.PointerEvent) => {
    swipe.current = { x: e.clientX, y: e.clientY, id: e.pointerId };
  };
  const onPointerUp = (e: React.PointerEvent) => {
    const start = swipe.current;
    swipe.current = null;
    if (!start || start.id !== e.pointerId) return;
    const dx = e.clientX - start.x;
    const dy = e.clientY - start.y;
    if (Math.abs(dx) < 40 || Math.abs(dx) < Math.abs(dy)) return;
    // Swiping toward the reading start reveals the next shot.
    const next = isRtl ? dx > 0 : dx < 0;
    goTo(active + (next ? 1 : -1));
  };

  if (items.length === 0) return null;
  const hint = isRtl
    ? device === "phone" ? "اسحب على شاشة الموبايل أو اختر لقطة من تحت" : "اسحب على الشاشة أو اختر لقطة من تحت"
    : device === "phone" ? "Swipe the phone screen or pick a shot below" : "Swipe the screen or pick a shot below";

  return (
    <section id="gallery" aria-labelledby="case-gallery-title" className="hs-volcanic-band scroll-mt-[calc(var(--header-h)+2.5rem)]">
      <VolcanicWaveEdge position="top" outerBg="#fbf9f7" innerBg="#130e14" />
      <div className="hs-volcanic-band__body">
        <div aria-hidden="true" className="hs-volcanic-band__grid" />
        <div className="container-lava relative z-10 space-y-10 sm:space-y-12">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <VolcanicHeading
              eyebrow={eyebrowLabel || (isRtl ? "لقطات ونماذج" : "Visuals & mockups")}
              title={headingTitle}
              titleId="case-gallery-title"
              surface="dark"
            />
            <p className="text-xs font-medium text-[#d4c8c0]/75 sm:pb-1">{hint}</p>
          </div>

          <div className={cn("dv-showcase", device === "phone" ? "dv-showcase--phone" : "dv-showcase--desktop")}>
            <div aria-hidden="true" className="dv-showcase__glow" />
            <div className="dv-float">
              <DeviceFrame
                kind={device}
                ratio={device === "phone" && items[active] ? screenRatio(items[active]) : undefined}
                island={!items[active] || hasStatusBar(items[active])}
              >
                <div
                  className="dv-stack"
                  tabIndex={0}
                  role="group"
                  aria-roledescription="carousel"
                  aria-label={projectTitle}
                  onKeyDown={onKeyDown}
                  onPointerDown={onPointerDown}
                  onPointerUp={onPointerUp}
                  onPointerCancel={() => (swipe.current = null)}
                >
                  {items.map((m, i) => (
                    <div key={m.id} className="dv-slide" data-active={i === active || undefined} aria-hidden={i !== active}>
                      <Image
                        src={m.url}
                        alt={m.alt || m.caption || `${projectTitle} ${i + 1}`}
                        fill
                        sizes={device === "phone" ? "300px" : "(max-width: 1023px) 92vw, 900px"}
                        placeholder={m.blurDataUrl ? "blur" : "empty"}
                        blurDataURL={m.blurDataUrl ?? undefined}
                        className="object-cover object-top"
                        draggable={false}
                        loading="eager"
                        priority={i === 0}
                      />
                    </div>
                  ))}
                </div>
              </DeviceFrame>
            </div>
            <div aria-hidden="true" className="dv-shadow" />

            {items.length > 1 ? (
              <div className="dv-controls">
                <button type="button" className="dv-arrow" onClick={() => goTo(active - 1)} disabled={active === 0} aria-label={labels.previousSlide}>
                  {isRtl ? <ArrowRight className="size-4" /> : <ArrowLeft className="size-4" />}
                </button>
                <span dir="ltr" className="font-mono text-xs text-white/60 tabular-nums">
                  {active + 1} / {items.length}
                </span>
                <button type="button" className="dv-arrow" onClick={() => goTo(active + 1)} disabled={active === items.length - 1} aria-label={labels.nextSlide}>
                  {isRtl ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />}
                </button>
              </div>
            ) : null}
          </div>

          {items.length > 1 ? (
            <ul ref={thumbsRef} className={cn("dv-thumbs", device === "phone" ? "dv-thumbs--phone" : "dv-thumbs--desktop")}>
              {items.map((m, i) => (
                <li key={m.id}>
                  <button
                    type="button"
                    onClick={() => goTo(i)}
                    aria-current={i === active}
                    aria-label={`${labels.goToSlidePrefix.replace("{index}", String(i + 1)).replace("{number}", String(i + 1))}`}
                    className="dv-thumb"
                    style={device === "phone" ? ({ ["--r" as string]: screenRatio(m).toFixed(4) } as React.CSSProperties) : undefined}
                  >
                    <Image src={m.url} alt="" fill sizes={device === "phone" ? "96px" : "200px"} className="object-cover object-top" />
                  </button>
                </li>
              ))}
            </ul>
          ) : null}
        </div>
      </div>
      <VolcanicWaveEdge position="bottom" emblem outerBg="#fbf9f7" innerBg="#120d13" />
    </section>
  );
}

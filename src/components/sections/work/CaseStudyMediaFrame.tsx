"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import type { MediaView } from "@/server/queries";
import { cn } from "@/components/ui/cn";
import { CodeEmblemTag } from "../home/HomePrimitives";
import { PhoneStage } from "./PhoneStage";
import { screensFor } from "./device";

export interface CaseStudyMediaFrameProps {
  title: string;
  cover: MediaView | null;
  video: MediaView | null;
  chromeMeta?: string;
  categoryName?: string;
  playLabel: string;
  pauseLabel: string;
  /** Mobile projects: show the screens in phones instead of one portrait shot letterboxed in a wide frame. */
  phoneScreens?: MediaView[];
}

export function CaseStudyMediaFrame({
  title,
  cover,
  video,
  chromeMeta,
  categoryName,
  playLabel,
  pauseLabel,
  phoneScreens,
}: CaseStudyMediaFrameProps) {
  const frameRef = useRef<HTMLDivElement | null>(null);
  const mediaInnerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [reducedMotion, setReducedMotion] = useState(false);
  const [userPaused, setUserPaused] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => setReducedMotion(mq.matches);
    sync();
    mq.addEventListener("change", sync);
    return () => mq.removeEventListener("change", sync);
  }, []);

  // Subtle GPU scale settle on viewport entry without global ScrollTrigger listeners
  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    const inner = mediaInnerRef.current;
    const frame = frameRef.current;
    if (!inner || !frame) return;

    inner.style.transition = "transform 700ms cubic-bezier(0.22, 1, 0.36, 1)";
    inner.style.transform = "scale(1.03)";
    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          inner.style.transform = "scale(1)";
          io.disconnect();
        }
      },
      { threshold: 0.15 },
    );
    io.observe(frame);
    return () => io.disconnect();
  }, [reducedMotion]);

  // Autoplay-on-visible video when not reduced motion
  useEffect(() => {
    const vid = videoRef.current;
    const frame = frameRef.current;
    if (!vid || !frame || !video || reducedMotion) return;

    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries[0]?.isIntersecting ?? false;
        if (visible && !userPaused) {
          void vid.play().then(
            () => setIsPlaying(true),
            () => setIsPlaying(false),
          );
        } else {
          vid.pause();
          setIsPlaying(false);
        }
      },
      { threshold: 0.25 },
    );

    io.observe(frame);
    return () => io.disconnect();
  }, [video, reducedMotion, userPaused]);

  const togglePlayback = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      setUserPaused(false);
      void vid.play().then(
        () => setIsPlaying(true),
        () => setIsPlaying(false),
      );
    } else {
      setUserPaused(true);
      vid.pause();
      setIsPlaying(false);
    }
  };

  if (!cover && !video) return null;

  const phones = !video && phoneScreens ? screensFor(phoneScreens, "phone") : [];
  const showPhones = phones.length > 0 && phones.some((m) => m.width && m.height && m.height > m.width);

  return (
    <div className="wk-case-stage">
      <div ref={frameRef} className="wk-case-frame">
        {/* Minimal volcanic studio chrome bar */}
        <div className="hs-work-chrome">
          <div className="flex min-w-0 items-center gap-2.5">
            {chromeMeta ? (
              <span aria-hidden="true" className="size-1.5 shrink-0 rounded-full bg-[#ff8a24]" />
            ) : null}
            {chromeMeta ? (
              <span className="truncate font-mono text-[0.72rem] text-white/55">
                {chromeMeta}
              </span>
            ) : null}
          </div>

          <CodeEmblemTag label={categoryName} className="shrink-0" />
        </div>

        <div className="relative overflow-hidden rounded-[19px] bg-[#0e0a0e]">
          <div
            ref={mediaInnerRef}
            className={cn(
              "relative w-full overflow-hidden will-change-transform",
              showPhones ? "aspect-[5/4] sm:aspect-[16/9]" : "aspect-[16/9]",
            )}
          >
            {showPhones ? (
              <PhoneStage screens={phones} title={title} max={5} sizes="(max-width: 640px) 45vw, 280px" priority />
            ) : null}
            {/* Poster / Cover Image (always rendered as LCP anchor & reduced-motion fallback) */}
            {cover && !showPhones ? (
              <Image
                src={cover.url}
                alt={cover.alt || title}
                width={cover.width ?? 1920}
                height={cover.height ?? 1080}
                sizes="(max-width: 768px) 100vw, (max-width: 1440px) 92vw, 1360px"
                priority
                placeholder={cover.blurDataUrl ? "blur" : "empty"}
                blurDataURL={cover.blurDataUrl ?? undefined}
                className="h-full w-full object-contain"
              />
            ) : null}

            {/* Muted autoplay-on-visible video when present and reduced motion is off */}
            {video && !reducedMotion ? (
              <video
                ref={videoRef}
                src={video.url}
                poster={cover?.url}
                muted
                loop
                playsInline
                preload="metadata"
                aria-label={title}
                className={cn(
                  "absolute inset-0 h-full w-full object-contain transition-opacity duration-500",
                  isPlaying || !cover ? "opacity-100" : "opacity-0",
                )}
              />
            ) : null}
          </div>

          {video && !reducedMotion ? (
            <button
              type="button"
              onClick={togglePlayback}
              aria-label={isPlaying ? pauseLabel : playLabel}
              data-cursor="pointer"
              className="absolute end-4 bottom-4 z-10 inline-flex h-10 items-center gap-2 rounded-full border border-white/18 bg-[#120c10]/85 px-4 text-sm font-semibold text-white shadow-lg backdrop-blur-md transition-colors hover:border-[#ff8a24]/65 hover:bg-[#1e120e]"
            >
              <span
                aria-hidden="true"
                className={cn(
                  "size-2 rounded-full",
                  isPlaying
                    ? "bg-[#ff8a1f] shadow-[0_0_8px_#ff8a1f]"
                    : "bg-white/45",
                )}
              />
              <span>{isPlaying ? pauseLabel : playLabel}</span>
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}

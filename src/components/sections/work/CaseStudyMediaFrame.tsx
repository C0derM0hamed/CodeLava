"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { MediaView } from "@/server/queries";
import { cn } from "@/components/ui/cn";
import { CodeEmblemTag } from "../home/HomePrimitives";

export interface CaseStudyMediaFrameProps {
  title: string;
  cover: MediaView | null;
  video: MediaView | null;
  chromeMeta?: string;
  categoryName?: string;
  playLabel: string;
  pauseLabel: string;
}

export function CaseStudyMediaFrame({
  title,
  cover,
  video,
  chromeMeta,
  categoryName,
  playLabel,
  pauseLabel,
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

  // GSAP subtle depth scale on scroll (ScrollTrigger + Lenis aware)
  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    const inner = mediaInnerRef.current;
    const frame = frameRef.current;
    if (!inner || !frame) return;

    gsap.registerPlugin(ScrollTrigger);
    const ctx = gsap.context(() => {
      gsap.fromTo(
        inner,
        { scale: 1.05 },
        {
          scale: 1,
          ease: "none",
          scrollTrigger: {
            trigger: frame,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
          },
        },
      );
    }, frame);

    return () => ctx.revert();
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

  return (
    <div className="wk-case-stage">
      <div ref={frameRef} className="wk-case-frame">
        {/* Minimal volcanic studio chrome bar */}
        <div className="hs-work-chrome">
          <div className="flex min-w-0 items-center gap-2.5">
            <span aria-hidden="true" className="hs-work-dots">
              <span className="hs-work-dot hs-work-dot--hot" />
              <span className="hs-work-dot" />
              <span className="hs-work-dot" />
            </span>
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
            className="relative aspect-[16/9] w-full overflow-hidden will-change-transform"
          >
            {/* Poster / Cover Image (always rendered as LCP anchor & reduced-motion fallback) */}
            {cover ? (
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

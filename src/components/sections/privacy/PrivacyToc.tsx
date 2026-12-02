"use client";

import { List } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";

export interface PrivacyTocItem {
  id: string;
  number: string;
  heading: string;
}

/**
 * Sticky scroll-spy Table of Contents for the Privacy Policy page.
 * Mirrors the Blog ArticleToc pattern with numbered legal clauses and RTL-safe borders.
 */
export function PrivacyToc({
  items,
  label,
  hideHeading = false,
}: {
  items: PrivacyTocItem[];
  label: string;
  hideHeading?: boolean;
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const sections = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (sections.length === 0) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActive(visible[0].target.id);
        } else if (sections[0] && sections[0].getBoundingClientRect().top > window.innerHeight * 0.35) {
          setActive(sections[0].id);
        }
      },
      { rootMargin: "-18% 0px -66% 0px", threshold: 0 },
    );

    for (const section of sections) observer.observe(section);

    const onScrollTop = () => {
      if (sections[0] && sections[0].getBoundingClientRect().top > window.innerHeight * 0.35) {
        setActive(sections[0].id);
      }
    };
    window.addEventListener("scroll", onScrollTop, { passive: true });
    return () => {
      observer.disconnect();
      window.removeEventListener("scroll", onScrollTop);
    };
  }, [items]);

  return (
    <nav aria-label={label}>
      {!hideHeading ? (
        <p className="mb-4 inline-flex items-center gap-2 font-display text-sm font-bold text-[#151c2c]">
          <List aria-hidden="true" className="size-4 text-daylight-accent" />
          <span>{label}</span>
        </p>
      ) : null}

      <ol className="space-y-1 border-s border-[#151c2c]/10">
        {items.map((item) => {
          const selected = item.id === active;
          return (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                aria-current={selected ? "location" : undefined}
                data-cursor="pointer"
                className={cn(
                  "-ms-px flex items-baseline gap-2.5 rounded-e-[10px] border-s-2 py-2 ps-4 pe-2.5 text-sm leading-snug rtl:leading-relaxed transition-[color,border-color,background-color] duration-200",
                  selected
                    ? "border-[#ff7a18] bg-[#fff4eb] font-semibold text-daylight-accent-strong"
                    : "border-transparent text-[#52596a] hover:bg-[#f8f3ef] hover:text-[#151c2c]",
                )}
              >
                <span
                  dir="ltr"
                  className={cn(
                    "font-mono text-xs font-semibold tabular-nums",
                    selected ? "text-daylight-accent" : "text-daylight-muted",
                  )}
                >
                  {item.number}
                </span>
                <span className="min-w-0">{item.heading}</span>
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

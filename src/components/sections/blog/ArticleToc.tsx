"use client";

import { List } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/components/ui/cn";

export interface TocItem {
  id: string;
  text: string;
  level: number;
}

/** "In this article" scroll-spy navigation. Falls back cleanly to plain anchors without JS. */
export function ArticleToc({
  items,
  label,
  hideHeading = false,
}: {
  items: TocItem[];
  label: string;
  hideHeading?: boolean;
}) {
  const [active, setActive] = useState(items[0]?.id ?? "");

  useEffect(() => {
    const headings = items
      .map((item) => document.getElementById(item.id))
      .filter((el): el is HTMLElement => el !== null);
    if (headings.length === 0) return;
    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible[0]) {
          setActive(visible[0].target.id);
        } else if (headings[0] && headings[0].getBoundingClientRect().top > window.innerHeight * 0.35) {
          setActive(headings[0].id);
        }
      },
      { rootMargin: "-18% 0px -68% 0px", threshold: 0 },
    );
    for (const heading of headings) observer.observe(heading);
    const onScrollTop = () => {
      if (headings[0] && headings[0].getBoundingClientRect().top > window.innerHeight * 0.35) {
        setActive(headings[0].id);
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
          <List aria-hidden="true" className="size-4 text-[#e45500]" />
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
                  "-ms-px block rounded-e-[10px] border-s-2 py-2 pe-2.5 text-sm leading-snug rtl:leading-relaxed transition-[color,border-color,background-color] duration-200",
                  item.level >= 3 ? "ps-6" : "ps-4",
                  selected
                    ? "border-[#ff7a18] bg-[#fff4eb] font-semibold text-daylight-accent-strong"
                    : "border-transparent text-daylight-body hover:bg-[#f8f3ef] hover:text-[#151c2c]",
                )}
              >
                {item.text}
              </a>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

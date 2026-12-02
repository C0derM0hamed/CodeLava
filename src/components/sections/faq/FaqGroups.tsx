"use client";

import { Check, Link2, Search, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useEffect, useState, useSyncExternalStore, type KeyboardEvent } from "react";
import { Accordion } from "@/components/ui/Accordion";
import { cn } from "@/components/ui/cn";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";
import "@/components/sections/work/work-prose.css";
import "@/components/sections/home/home-sections.css";
import "./faq.css";

type Question = { id: string; question: string; answerHtml: string };
type Group = { id: string; title: string; items: Question[] };

function subscribe(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}
const hashSnapshot = () => window.location.hash.slice(1);
const initialHash = () => "";

function searchText(text: string, locale: AppLocale) {
  return text
    .normalize("NFKD")
    .toLocaleLowerCase(locale)
    .replace(/[\p{M}\u0640]/gu, "")
    .replace(/[أإآ]/g, "ا")
    .replaceAll("ى", "ي")
    .replaceAll("ة", "ه");
}

function handleKeys(event: KeyboardEvent<HTMLDivElement>) {
  if (!(event.target instanceof HTMLButtonElement) || !event.target.hasAttribute("aria-expanded")) return;
  if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
  const triggers = [...event.currentTarget.querySelectorAll<HTMLButtonElement>("h3 > button[aria-expanded]")];
  const current = triggers.indexOf(event.target);
  if (current < 0) return;
  event.preventDefault();
  event.stopPropagation();
  const next =
    event.key === "Home"
      ? 0
      : event.key === "End"
        ? triggers.length - 1
        : (current + (event.key === "ArrowDown" ? 1 : triggers.length - 1)) % triggers.length;
  triggers[next]?.focus();
}

/**
 * Reusable FAQ Accordion list (also embedded on /services/[slug] with searchable={false}).
 * Renders numbered volcanic porcelain cards harmonized with the CodeLava design system.
 */
export function FaqGroups({
  groups,
  locale,
  searchable = true,
}: {
  groups: Group[];
  locale: AppLocale;
  searchable?: boolean;
}) {
  const t = useTranslations("faq");
  const c = useTranslations("common");
  const [filter, setFilter] = useState({ query: "", topic: "", hash: "" });
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const hash = useSyncExternalStore(subscribe, hashSnapshot, initialHash);
  const query = filter.hash === hash ? filter.query : "";
  const activeTopic = filter.hash === hash ? filter.topic : "";

  const searchLabel = locale === "en" ? "Search questions" : "ابحث في الأسئلة";
  const searchPlaceholder = locale === "en" ? "Search questions or topics…" : "ابحث في الأسئلة…";
  const deepLink = locale === "en" ? "Copy link" : "نسخ الرابط";
  const copiedLabel = locale === "en" ? "Link copied" : "تم نسخ الرابط";

  const tokens = searchText(query, locale).trim().split(/\s+/).filter(Boolean);
  const visible = groups
    .filter((group) => !activeTopic || group.id === activeTopic)
    .map((group) => ({
      ...group,
      items: group.items.filter(({ question, answerHtml }) => {
        if (!tokens.length) return true;
        const value = searchText(`${group.title} ${question} ${answerHtml.replace(/<[^>]*>/g, " ")}`, locale);
        return tokens.every((token) => value.includes(token));
      }),
    }))
    .filter(({ items }) => items.length);

  const totalQuestions = groups.reduce((count, group) => count + group.items.length, 0);
  const resultCount = visible.reduce((count, group) => count + group.items.length, 0);
  const formattedTotal = formatNumber(totalQuestions, locale, { useGrouping: false });

  useEffect(() => {
    if (!hash) return;
    const frame = requestAnimationFrame(() => {
      const target = document.getElementById(hash);
      if (!target?.classList.contains("faq-question")) return;
      target.querySelector<HTMLButtonElement>("h3 > button")?.focus({ preventScroll: true });
      target.scrollIntoView({ block: "start", behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, [hash]);

  const copyPermalink = (questionId: string) => {
    if (typeof window === "undefined") return;
    const url = `${window.location.origin}${window.location.pathname}#${questionId}`;
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(url).catch(() => {});
    }
    setCopiedId(questionId);
    window.setTimeout(() => {
      setCopiedId((prev) => (prev === questionId ? null : prev));
    }, 2000);
  };

  return (
    <div className="faq-browser">
      {searchable && groups.length ? (
        <div className="space-y-4 rounded-[22px] border border-white/95 bg-white p-4 shadow-[0_14px_34px_-18px_rgba(32,20,18,0.1)] sm:p-5">
          <div className="relative flex items-center">
            <label htmlFor="faq-inline-search" className="sr-only">
              {searchLabel}
            </label>
            <Search size={17} aria-hidden="true" className="pointer-events-none absolute start-3.5 text-daylight-muted" />
            <input
              id="faq-inline-search"
              type="search"
              autoComplete="off"
              dir="auto"
              placeholder={searchPlaceholder}
              value={query}
              onChange={(event) => setFilter({ query: event.target.value, topic: activeTopic, hash })}
              className="min-h-12 w-full rounded-[14px] border border-[#151c2c]/12 bg-[#fbf9f7] py-2.5 ps-11 pe-11 text-sm text-[#151c2c] transition-colors placeholder:text-daylight-muted focus:border-[#f26a00] focus:bg-white focus:outline-none"
            />
            {query ? (
              <button
                type="button"
                onClick={() => setFilter({ query: "", topic: activeTopic, hash })}
                aria-label={c("clearFilters")}
                data-cursor="pointer"
                className="absolute end-2.5 grid size-7 place-items-center rounded-full text-[#5c6375] transition-colors hover:bg-[#f7f3f1] hover:text-[#151c2c]"
              >
                <X size={15} aria-hidden="true" />
              </button>
            ) : null}
          </div>

          {groups.length > 1 ? (
            <div role="group" aria-label={t("allTopics")} className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={activeTopic === ""}
                onClick={() => setFilter({ query, topic: "", hash })}
                data-cursor="pointer"
                className={cn("faq-tab-pill", activeTopic === "" && "faq-tab-pill--active")}
              >
                <span>{t("allTopics")}</span>
                <span dir="ltr" className="font-mono text-[0.7rem] tabular-nums opacity-80">
                  {formattedTotal}
                </span>
              </button>
              {groups.map((group) => {
                if (!group.title) return null;
                const selected = activeTopic === group.id;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => setFilter({ query, topic: selected ? "" : group.id, hash })}
                    data-cursor="pointer"
                    className={cn("faq-tab-pill", selected && "faq-tab-pill--active")}
                  >
                    <span>{group.title}</span>
                    <span dir="ltr" className="font-mono text-[0.7rem] tabular-nums opacity-80">
                      {formatNumber(group.items.length, locale, { useGrouping: false })}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}
        </div>
      ) : null}

      {!resultCount ? (
        <div className="faq-empty-card">
          <p className="text-sm font-medium text-[#52596b]">{groups.length ? c("noResults") : t("empty")}</p>
          {query || activeTopic ? (
            <button
              type="button"
              onClick={() => setFilter({ query: "", topic: "", hash })}
              data-cursor="pointer"
              className="mt-4 inline-flex items-center rounded-full border border-[#ff8a1f]/40 bg-[#fff3ea] px-4 py-1.5 text-xs font-semibold text-[#c2470a] transition-colors hover:bg-[#ffe6d3]"
            >
              {c("clearFilters")}
            </button>
          ) : null}
        </div>
      ) : null}

      {visible.map(({ title, id, items }) => (
        <div
          key={id}
          className="faq-group"
          onKeyDownCapture={handleKeys}
        >
          {title ? (
            <div className="faq-group-header">
              <h2 className="faq-group-title">{title}</h2>
              <span
                dir="ltr"
                className="rounded-full border border-[#151c2c]/10 bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-[#5c6375] tabular-nums"
              >
                {formatNumber(items.length, locale, { minimumIntegerDigits: locale === "ar" ? 1 : 2, useGrouping: false })}
              </span>
            </div>
          ) : null}
          <div className="hs-faq-stack">
            <Accordion
              key={`${id}-${hash}`}
              variant="cards"
              numbered
              defaultOpenIds={
                items.some((item) => item.id === hash)
                  ? [hash]
                  : items[0]
                    ? [items[0].id]
                    : []
              }
              items={items.map(({ id: questionId, question, answerHtml }) => {
                const isCopied = copiedId === questionId;
                return {
                  id: questionId,
                  question,
                  answer: (
                    <div id={questionId} className="faq-question">
                      <div className="work-prose" dangerouslySetInnerHTML={{ __html: answerHtml }} />
                      <a
                        className="faq-permalink mt-3.5"
                        href={`#${questionId}`}
                        onClick={() => copyPermalink(questionId)}
                        aria-label={`${deepLink} · ${question}`}
                      >
                        {isCopied ? (
                          <>
                            <Check size={13} aria-hidden="true" />
                            <span>{copiedLabel}</span>
                          </>
                        ) : (
                          <>
                            <Link2 size={13} aria-hidden="true" />
                            <span>{deepLink}</span>
                          </>
                        )}
                      </a>
                    </div>
                  ),
                };
              })}
            />
          </div>
        </div>
      ))}
    </div>
  );
}

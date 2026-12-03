"use client";

import { VolcanoImage } from "@/components/site/VolcanoImage";
import {
  useCallback,
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FormEvent,
  type KeyboardEvent,
} from "react";
import {
  Check,
  ChevronsDownUp,
  ChevronsUpDown,
  Cloud,
  Globe,
  HelpCircle,
  Layers,
  Link2,
  MessageCircleQuestion,
  PenTool,
  RotateCcw,
  Search,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  X,
  type LucideIcon,
} from "lucide-react";
import {
  VolcanicFissureArt,
  VolcanicHeading,
} from "@/components/sections/home/HomePrimitives";
import {
  ServiceBrushSwoosh,
  ServiceCodeTag,
  ServiceHeroBracket,
  ServiceWaveEdge,
  splitServiceHeadline,
} from "@/components/sections/services/ServicesPrimitives";
import { ArrowRightIcon } from "@/components/ui/Icons";
import { cn } from "@/components/ui/cn";
import { Reveal } from "@/experience/fx/Reveal";
import { Link } from "@/i18n/navigation";
import type { AppLocale } from "@/i18n/routing";
import { formatNumber } from "@/lib/i18n-content";

export interface FaqQuestionItem {
  id: string;
  question: string;
  answerHtml: string;
}

export interface FaqCategoryGroup {
  id: string;
  title: string;
  items: FaqQuestionItem[];
}

export interface FaqQuickSearch {
  key: string;
  label: string;
  query: string;
}

export interface FaqExperienceProps {
  locale: AppLocale;
  groups: FaqCategoryGroup[];
  hero: {
    eyebrow: string;
    statusBadge: string;
    title: string;
    description?: string;
    searchLabel: string;
    searchPlaceholder: string;
    searchAction: string;
    quickSearchLabel: string;
    quickSearches: FaqQuickSearch[];
    console: {
      badge: string;
      subtitle: string;
      answersLabel: string;
      answersCount: string;
      topicsLabel: string;
      topicsCount: string;
      directoryLabel: string;
      footnote: string;
    };
  };
  browser: {
    eyebrow: string;
    title: string;
    description: string;
    allTopicsLabel: string;
    sidebarTag: string;
    sidebarHint: string;
    sidebarHelpPrompt: string;
    sidebarHelpCta: string;
    expandAll: string;
    collapseAll: string;
    copyLink: string;
    copiedLink: string;
    clearFilters: string;
    emptyDb: string;
    noMatchesTitle: string;
    noMatchesBody: string;
    askDirectly: string;
    showingTemplate: string;
    searchingTemplate: string;
  };
}

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  general: HelpCircle,
  "custom-web-platforms": Globe,
  "mobile-apps": Smartphone,
  "ai-solutions-automation": Sparkles,
  "product-design": PenTool,
  ecommerce: ShoppingBag,
  "cloud-devops": Cloud,
};

function subscribeHash(listener: () => void) {
  window.addEventListener("hashchange", listener);
  return () => window.removeEventListener("hashchange", listener);
}

const getHashSnapshot = () => window.location.hash.slice(1);
const getServerHashSnapshot = () => "";

function normalizeSearch(text: string, locale: AppLocale) {
  return text
    .normalize("NFKD")
    .toLocaleLowerCase(locale)
    .replace(/[\p{M}\u0640]/gu, "")
    .replace(/[أإآ]/g, "ا")
    .replaceAll("ى", "ي")
    .replaceAll("ة", "ه");
}

function stripHtml(html: string) {
  return html.replace(/<[^>]*>/g, " ");
}

function interpolate(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

/**
 * Interactive Volcanic FAQ Experience:
 * - Band 1: Dark volcanic hero with integrated live search capsule, popular search chips,
 *   and Obsidian Topic Index Console.
 * - Band 2: Warm pearl Knowledge Base Explorer with horizontal mobile category tabs,
 *   sticky desktop obsidian category sidebar, expand/collapse controls, and polished
 *   numbered volcanic accordion cards with deep-link permalinks.
 */
export function FaqExperience({ locale, groups, hero, browser }: FaqExperienceProps) {
  const uid = useId();
  const browserRef = useRef<HTMLElement | null>(null);
  const searchInputRef = useRef<HTMLInputElement | null>(null);
  const hash = useSyncExternalStore(subscribeHash, getHashSnapshot, getServerHashSnapshot);

  const [query, setQuery] = useState("");
  const [activeTopic, setActiveTopic] = useState("");
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const firstQuestionId = groups[0]?.items[0]?.id ?? "";
  const [openIds, setOpenIds] = useState<string[]>(() =>
    firstQuestionId ? [firstQuestionId] : [],
  );

  const [heroLine1, heroLine2] = splitServiceHeadline(hero.title);

  const totalQuestions = useMemo(
    () => groups.reduce((acc, g) => acc + g.items.length, 0),
    [groups],
  );

  const allQuestionIds = useMemo(
    () => new Set(groups.flatMap((g) => g.items.map((item) => item.id))),
    [groups],
  );

  const tokens = useMemo(
    () => normalizeSearch(query, locale).trim().split(/\s+/).filter(Boolean),
    [query, locale],
  );

  // Per-group query match counts (so sidebar & tabs show live search counts per category)
  const queryFilteredGroups = useMemo(() => {
    return groups.map((group) => ({
      ...group,
      items: group.items.filter(({ question, answerHtml }) => {
        if (tokens.length === 0) return true;
        const haystack = normalizeSearch(
          `${group.title} ${question} ${stripHtml(answerHtml)}`,
          locale,
        );
        return tokens.every((token) => haystack.includes(token));
      }),
    }));
  }, [groups, tokens, locale]);

  const countByTopic = useMemo(() => {
    const map = new Map<string, number>();
    for (const g of queryFilteredGroups) {
      map.set(g.id, g.items.length);
    }
    return map;
  }, [queryFilteredGroups]);

  const totalQueryMatches = useMemo(
    () => queryFilteredGroups.reduce((acc, g) => acc + g.items.length, 0),
    [queryFilteredGroups],
  );

  const visibleGroups = useMemo(() => {
    return queryFilteredGroups
      .filter((group) => !activeTopic || group.id === activeTopic)
      .filter((group) => group.items.length > 0);
  }, [queryFilteredGroups, activeTopic]);

  const visibleItemsFlat = useMemo(
    () => visibleGroups.flatMap((g) => g.items),
    [visibleGroups],
  );

  const visibleCount = visibleItemsFlat.length;

  // Map each visible question to its 1-based ordinal in the current view
  const ordinalById = useMemo(() => {
    const map = new Map<string, string>();
    visibleItemsFlat.forEach((item, index) => {
      map.set(
        item.id,
        formatNumber(index + 1, locale, { minimumIntegerDigits: 2, useGrouping: false }),
      );
    });
    return map;
  }, [visibleItemsFlat, locale]);

  // Deep-link hash support: clear filters if needed, open the target item, and scroll to it
  useEffect(() => {
    if (!hash || !allQuestionIds.has(hash)) return;
    const frame = requestAnimationFrame(() => {
      setQuery("");
      setActiveTopic("");
      setOpenIds((prev) => (prev.includes(hash) ? prev : [...prev, hash]));
      const target = document.getElementById(hash);
      if (target) {
        target.scrollIntoView({ block: "start", behavior: "smooth" });
        target.querySelector<HTMLButtonElement>("h3 > button")?.focus({ preventScroll: true });
      }
    });
    return () => cancelAnimationFrame(frame);
  }, [hash, allQuestionIds]);

  const scrollToBrowser = useCallback(() => {
    browserRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }, []);

  const handleHeroSearchSubmit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    scrollToBrowser();
  };

  const handleSelectTopic = (topicId: string, shouldScroll = false) => {
    setActiveTopic((prev) => (prev === topicId && topicId !== "" ? "" : topicId));
    if (shouldScroll) {
      scrollToBrowser();
    }
  };

  const handleQuickSearch = (chipQuery: string) => {
    const isSame = normalizeSearch(query, locale) === normalizeSearch(chipQuery, locale);
    const next = isSame ? "" : chipQuery;
    setQuery(next);
    setActiveTopic("");
    if (next) {
      // Auto-expand first match when picking a quick chip
      const nextTokens = normalizeSearch(next, locale).trim().split(/\s+/).filter(Boolean);
      for (const g of groups) {
        const hit = g.items.find(({ question, answerHtml }) => {
          const hay = normalizeSearch(`${g.title} ${question} ${stripHtml(answerHtml)}`, locale);
          return nextTokens.every((tok) => hay.includes(tok));
        });
        if (hit) {
          setOpenIds([hit.id]);
          break;
        }
      }
      scrollToBrowser();
    }
  };

  const handleClearFilters = () => {
    setQuery("");
    setActiveTopic("");
    if (firstQuestionId) {
      setOpenIds([firstQuestionId]);
    }
    searchInputRef.current?.focus();
  };

  const toggleItem = (id: string) => {
    setOpenIds((prev) => (prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]));
  };

  const allVisibleOpen =
    visibleItemsFlat.length > 0 && visibleItemsFlat.every((item) => openIds.includes(item.id));

  const toggleAllVisible = () => {
    if (allVisibleOpen) {
      setOpenIds([]);
    } else {
      setOpenIds(visibleItemsFlat.map((item) => item.id));
    }
  };

  const handleAccordionKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (!(event.target instanceof HTMLButtonElement) || !event.target.hasAttribute("aria-expanded")) {
      return;
    }
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const triggers = [
      ...event.currentTarget.querySelectorAll<HTMLButtonElement>("h3 > button[aria-expanded]"),
    ];
    const current = triggers.indexOf(event.target);
    if (current < 0) return;
    event.preventDefault();
    const next =
      event.key === "Home"
        ? 0
        : event.key === "End"
          ? triggers.length - 1
          : (current + (event.key === "ArrowDown" ? 1 : triggers.length - 1)) % triggers.length;
    triggers[next]?.focus();
  };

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

  const formattedVisible = formatNumber(visibleCount, locale, { useGrouping: false });
  const formattedTotal = formatNumber(totalQuestions, locale, { useGrouping: false });
  const formattedQueryTotal = formatNumber(totalQueryMatches, locale, { useGrouping: false });

  const showingText = interpolate(browser.showingTemplate, {
    visible: formattedVisible,
    total: formattedTotal,
  });

  const activeFilters = Boolean(query.trim() || activeTopic);

  return (
    <>
      {/* ======================================================== 01. DARK VOLCANIC HERO WITH SEARCH */}
      <section data-hero-dark="true" aria-labelledby="faq-hero-title" className="faq-hero">
        <VolcanoImage className="faq-hero__volcano" />
        <div aria-hidden="true" className="faq-hero__grid" />

        <div className="container-lava relative z-10">
          <div className="grid items-center gap-[var(--space-split)] lg:grid-cols-12">
            {/* Start Column: Framed Volcanic Copy + Integrated Search */}
            <div className="svc-hero-copy lg:col-span-7">
              <ServiceHeroBracket />

              <div className="mb-4 flex flex-wrap items-center gap-3">
                <p className="svc-hero-eyebrow !mb-0">
                  <span className="svc-hero-eyebrow__label">{hero.eyebrow}</span>
                  <span aria-hidden="true" className="svc-hero-eyebrow__streak" />
                </p>

                {totalQuestions > 0 ? (
                  <span className="faq-hero-status">
                    <span aria-hidden="true" className="faq-hero-status__dot" />
                    <span>{hero.statusBadge}</span>
                  </span>
                ) : null}
              </div>

              <h1 id="faq-hero-title" className="svc-title svc-title--hero svc-heading--dark">
                {heroLine1 ? <span className="svc-title__line1 text-white">{heroLine1}</span> : null}
                {heroLine2 ? (
                  <span className="svc-title__accent-wrap">
                    <span
                      className="svc-title__line2"
                      style={{
                        backgroundImage:
                          "linear-gradient(96deg, #ff9d3b 0%, #ff7a18 52%, #f25800 100%)",
                      }}
                    >
                      {heroLine2}
                    </span>
                    <ServiceBrushSwoosh />
                  </span>
                ) : null}
              </h1>

              {hero.description ? (
                <p className="svc-lead !text-[#ebe0d8]/82">{hero.description}</p>
              ) : null}

              {/* Integrated Hero Search Capsule */}
              {totalQuestions > 0 ? (
                <div className="faq-hero-search-wrap">
                  <form
                    role="search"
                    aria-label={hero.searchLabel}
                    onSubmit={handleHeroSearchSubmit}
                    className="faq-hero-search"
                  >
                    <label htmlFor="faq-hero-search-input" className="sr-only">
                      {hero.searchLabel}
                    </label>
                    <Search
                      size={18}
                      strokeWidth={2}
                      aria-hidden="true"
                      className="faq-hero-search__icon"
                    />
                    <input
                      ref={searchInputRef}
                      id="faq-hero-search-input"
                      type="search"
                      autoComplete="off"
                      dir={query ? "auto" : locale === "ar" ? "rtl" : "ltr"}
                      value={query}
                      onChange={(e) => setQuery(e.target.value)}
                      placeholder={hero.searchPlaceholder}
                      className="faq-hero-search__input"
                    />
                    {query ? (
                      <button
                        type="button"
                        onClick={() => {
                          setQuery("");
                          searchInputRef.current?.focus();
                        }}
                        aria-label={browser.clearFilters}
                        data-cursor="pointer"
                        className="faq-hero-search__clear"
                      >
                        <X size={14} strokeWidth={2.2} aria-hidden="true" />
                      </button>
                    ) : null}
                    <button
                      type="submit"
                      data-cursor="pointer"
                      className="faq-hero-search__btn"
                    >
                      <span>{hero.searchAction}</span>
                      <span
                        dir="ltr"
                        className="hidden rounded-full bg-black/22 px-2 py-0.5 font-mono text-[0.72rem] font-bold tabular-nums sm:inline-block"
                      >
                        {formattedVisible}
                      </span>
                    </button>
                  </form>

                  {/* Popular Quick-Search Chips */}
                  {hero.quickSearches.length > 0 ? (
                    <div className="mt-3.5 flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/65 uppercase rtl:tracking-normal rtl:normal-case">
                        {hero.quickSearchLabel}:
                      </span>
                      {hero.quickSearches.map((chip) => {
                        const pressed =
                          Boolean(query.trim()) &&
                          normalizeSearch(query, locale) === normalizeSearch(chip.query, locale);
                        return (
                          <button
                            key={chip.key}
                            type="button"
                            aria-pressed={pressed}
                            onClick={() => handleQuickSearch(chip.query)}
                            data-cursor="pointer"
                            className="faq-quick-chip"
                          >
                            <span>{chip.label}</span>
                          </button>
                        );
                      })}
                    </div>
                  ) : null}
                </div>
              ) : null}
            </div>

            {/* End Column: Obsidian Topic Index Console */}
            <Reveal mode="block" immediate className="min-w-0 lg:col-span-5">
              <aside className="faq-hero-console" aria-label={hero.console.badge}>
                <VolcanicFissureArt className="opacity-65" />

                <div className="relative z-10 space-y-4">
                  {/* Console Header */}
                  <div className="flex flex-wrap items-start justify-between gap-3 border-b border-white/12 pb-3.5">
                    <div className="space-y-1">
                      <ServiceCodeTag label={hero.console.badge} />
                      <p className="text-xs text-[#d6c9bf]/78">{hero.console.subtitle}</p>
                    </div>
                    <span aria-hidden="true" className="hs-work-dots pt-1.5">
                      <span className="hs-work-dot hs-work-dot--hot" />
                      <span className="hs-work-dot" />
                      <span className="hs-work-dot" />
                    </span>
                  </div>

                  {/* Answers & Topics KPI Telemetry */}
                  <dl className="grid grid-cols-2 gap-2.5">
                    <div className="faq-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <HelpCircle aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{hero.console.answersLabel}</dt>
                      </div>
                      <dd dir="ltr" className="faq-hero-kpi__value tabular-nums">
                        {hero.console.answersCount}
                      </dd>
                    </div>

                    <div className="faq-hero-kpi">
                      <div className="flex w-full items-center gap-1.5 text-[11px] font-medium text-[#d8cbc2]/85">
                        <Layers aria-hidden="true" className="size-3.5 shrink-0 text-[#ff9638]" />
                        <dt className="truncate">{hero.console.topicsLabel}</dt>
                      </div>
                      <dd dir="ltr" className="faq-hero-kpi__value tabular-nums">
                        {hero.console.topicsCount}
                      </dd>
                    </div>
                  </dl>

                  {/* Interactive Category Quick-Jump List */}
                  {groups.length > 0 ? (
                    <div className="space-y-2 border-t border-white/10 pt-3.5">
                      <p className="text-[11px] font-semibold tracking-[0.14em] text-[#d6c9bf]/75 uppercase rtl:tracking-normal rtl:normal-case">
                        {hero.console.directoryLabel}
                      </p>
                      <ul className="space-y-1.5">
                        {groups.slice(0, 5).map((group, idx) => {
                          const isSelected = activeTopic === group.id;
                          const ordinal = formatNumber(idx + 1, locale, {
                            minimumIntegerDigits: 2,
                            useGrouping: false,
                          });
                          const groupCount = formatNumber(group.items.length, locale, {
                            useGrouping: false,
                          });
                          return (
                            <li key={group.id}>
                              <button
                                type="button"
                                onClick={() => handleSelectTopic(group.id, true)}
                                data-cursor="pointer"
                                className={cn(
                                  "faq-console-topic group",
                                  isSelected && "faq-console-topic--active",
                                )}
                              >
                                <span dir="ltr" className="faq-console-topic__num">
                                  {ordinal}
                                </span>
                                <span className="min-w-0 flex-1 truncate font-display text-[0.88rem] font-semibold text-[#fbf7f2] transition-colors group-hover:text-[#ffb066]">
                                  {group.title}
                                </span>
                                <span
                                  dir="ltr"
                                  className="inline-flex min-w-[1.6rem] items-center justify-center rounded-full border border-white/12 bg-white/[0.06] px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-[#e8dcd3] tabular-nums"
                                >
                                  {groupCount}
                                </span>
                              </button>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ) : null}

                  {/* Editorial Authority Footnote */}
                  <div className="flex items-start gap-2.5 rounded-[14px] border border-white/10 bg-white/[0.035] px-3.5 py-2.5 text-xs text-[#e6dbd3]/82">
                    <ShieldCheck
                      aria-hidden="true"
                      className="mt-0.5 size-3.5 shrink-0 text-[#ff9638]"
                    />
                    <p className="min-w-0 leading-relaxed">{hero.console.footnote}</p>
                  </div>
                </div>
              </aside>
            </Reveal>
          </div>
        </div>
      </section>

      {/* Luminous Wave Transition with </> Emblem: Dark Hero -> Warm Pearl */}
      <ServiceWaveEdge position="bottom" emblem outerBg="#f7f3f1" innerBg="#0c080d" />

      {/* ======================================================== 02. WARM PEARL KNOWLEDGE BROWSER */}
      <section
        ref={browserRef}
        id="faq-browser"
        aria-labelledby="faq-browser-title"
        className="hs-band hs-band--pearl scroll-mt-[calc(var(--header-h)+0.75rem)]"
      >
        <div className="container-lava relative z-10 space-y-8 sm:space-y-11">
          {/* Top Editorial Heading + Live Status & Expand/Collapse Bar */}
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <VolcanicHeading
              eyebrow={browser.eyebrow}
              title={browser.title}
              description={browser.description}
              titleId="faq-browser-title"
              size="lg"
              className="max-w-2xl"
            />

            <div className="flex flex-wrap items-center gap-2.5">
              <p
                role="status"
                aria-live="polite"
                className="inline-flex items-center gap-2 rounded-full border border-[#151c2c]/10 bg-white/92 px-3.5 py-1.5 text-xs font-semibold text-[#151c2c] shadow-[0_8px_20px_-14px_rgba(32,20,18,0.16)] tabular-nums"
              >
                <span
                  aria-hidden="true"
                  className="size-1.5 shrink-0 rounded-full bg-[#ff7a18] shadow-[0_0_8px_#ff7a18]"
                />
                <span>{showingText}</span>
              </p>

              {visibleCount > 1 ? (
                <button
                  type="button"
                  onClick={toggleAllVisible}
                  data-cursor="pointer"
                  className="faq-toolbar-btn"
                >
                  {allVisibleOpen ? (
                    <>
                      <ChevronsDownUp size={14} aria-hidden="true" className="text-[#d94e04]" />
                      <span>{browser.collapseAll}</span>
                    </>
                  ) : (
                    <>
                      <ChevronsUpDown size={14} aria-hidden="true" className="text-[#d94e04]" />
                      <span>{browser.expandAll}</span>
                    </>
                  )}
                </button>
              ) : null}

              {activeFilters ? (
                <button
                  type="button"
                  onClick={handleClearFilters}
                  data-cursor="pointer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#ff8a1f]/40 bg-[#fff3ea] px-3.5 py-1.5 text-xs font-semibold text-[#c2470a] transition-colors hover:bg-[#ffe6d3]"
                >
                  <RotateCcw size={12} aria-hidden="true" />
                  <span>{browser.clearFilters}</span>
                </button>
              ) : null}
            </div>
          </div>

          {/* Mobile & Tablet Horizontal Category Tabs */}
          {groups.length > 1 ? (
            <div role="group" aria-label={browser.sidebarTag} className="faq-tab-rail">
              <button
                type="button"
                aria-pressed={activeTopic === ""}
                onClick={() => handleSelectTopic("")}
                data-cursor="pointer"
                className={cn("faq-tab-pill", activeTopic === "" && "faq-tab-pill--active")}
              >
                <Layers
                  size={14}
                  aria-hidden="true"
                  className={activeTopic === "" ? "text-[#ff9c3c]" : "text-[#c2470a]"}
                />
                <span>{browser.allTopicsLabel}</span>
                <span
                  dir="ltr"
                  className={cn(
                    "inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold tabular-nums",
                    activeTopic === ""
                      ? "bg-white/16 text-[#ffe2c7]"
                      : "bg-[#f5efeb] text-[#5c6375]",
                  )}
                >
                  {formattedQueryTotal}
                </span>
              </button>

              {groups.map((group) => {
                const selected = activeTopic === group.id;
                const Icon = CATEGORY_ICONS[group.id] ?? Layers;
                const matchCount = countByTopic.get(group.id) ?? 0;
                return (
                  <button
                    key={group.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectTopic(group.id)}
                    data-cursor="pointer"
                    className={cn(
                      "faq-tab-pill",
                      selected && "faq-tab-pill--active",
                      matchCount === 0 && !selected && "opacity-55",
                    )}
                  >
                    <Icon
                      size={14}
                      aria-hidden="true"
                      className={selected ? "text-[#ff9c3c]" : "text-[#c2470a]"}
                    />
                    <span>{group.title}</span>
                    <span
                      dir="ltr"
                      className={cn(
                        "inline-flex min-w-[1.35rem] items-center justify-center rounded-full px-1.5 py-0.5 font-mono text-[0.7rem] font-semibold tabular-nums",
                        selected ? "bg-white/16 text-[#ffe2c7]" : "bg-[#f5efeb] text-[#5c6375]",
                      )}
                    >
                      {formatNumber(matchCount, locale, { useGrouping: false })}
                    </span>
                  </button>
                );
              })}
            </div>
          ) : null}

          {/* Main 2-Column Layout: Sticky Obsidian Sidebar (Desktop) + Numbered Accordions */}
          <div className="faq-workspace-layout">
            {/* Desktop Sticky Obsidian Category Sidebar */}
            {groups.length > 1 ? (
              <aside
                aria-label={browser.sidebarTag}
                className="hidden lg:sticky lg:top-[calc(var(--header-h)+2rem)] lg:block"
              >
                <div className="faq-sidebar-nav">
                  <VolcanicFissureArt className="opacity-55" />

                  <div className="relative z-10 space-y-4">
                    <div className="space-y-1.5 border-b border-white/12 pb-3.5">
                      <ServiceCodeTag label={browser.sidebarTag} />
                      <p className="text-xs leading-relaxed text-[#d6c9bf]/78">
                        {browser.sidebarHint}
                      </p>
                    </div>

                    <div role="group" aria-label={browser.sidebarTag} className="space-y-1">
                      <button
                        type="button"
                        aria-pressed={activeTopic === ""}
                        onClick={() => handleSelectTopic("")}
                        data-cursor="pointer"
                        className={cn(
                          "faq-sidebar-btn",
                          activeTopic === "" && "faq-sidebar-btn--active",
                        )}
                      >
                        <span className="faq-sidebar-btn__badge">
                          <Layers size={14} aria-hidden="true" />
                        </span>
                        <span className="min-w-0 flex-1 truncate font-display text-[0.9rem] font-semibold">
                          {browser.allTopicsLabel}
                        </span>
                        <span
                          dir="ltr"
                          className="rounded-full bg-white/10 px-2 py-0.5 font-mono text-[0.7rem] font-semibold text-[#ffe2c7] tabular-nums"
                        >
                          {formattedQueryTotal}
                        </span>
                      </button>

                      {groups.map((group, idx) => {
                        const selected = activeTopic === group.id;
                        const matchCount = countByTopic.get(group.id) ?? 0;
                        const ordinal = formatNumber(idx + 1, locale, {
                          minimumIntegerDigits: 2,
                          useGrouping: false,
                        });
                        return (
                          <button
                            key={group.id}
                            type="button"
                            aria-pressed={selected}
                            onClick={() => handleSelectTopic(group.id)}
                            data-cursor="pointer"
                            className={cn(
                              "faq-sidebar-btn",
                              selected && "faq-sidebar-btn--active",
                              matchCount === 0 && !selected && "faq-sidebar-btn--empty",
                            )}
                          >
                            <span dir="ltr" className="faq-sidebar-btn__badge">
                              {ordinal}
                            </span>
                            <span className="min-w-0 flex-1 font-display text-[0.86rem] font-semibold leading-snug">
                              {group.title}
                            </span>
                            <span
                              dir="ltr"
                              className={cn(
                                "rounded-full px-2 py-0.5 font-mono text-[0.7rem] font-semibold tabular-nums",
                                selected
                                  ? "bg-[#ff7a14]/28 text-[#ffe6d2]"
                                  : "bg-white/[0.07] text-[#d6c9bf]/80",
                              )}
                            >
                              {formatNumber(matchCount, locale, { useGrouping: false })}
                            </span>
                          </button>
                        );
                      })}
                    </div>

                    {/* Direct shortcut to "Still have questions" section */}
                    <div className="border-t border-white/12 pt-3.5">
                      <p className="text-xs text-[#d6c9bf]/76">{browser.sidebarHelpPrompt}</p>
                      <a
                        href="#still-have-questions"
                        data-cursor="pointer"
                        className="group mt-1.5 inline-flex items-center gap-2 text-sm font-semibold text-[#ff9b3d] transition-colors hover:text-[#ffc27a]"
                      >
                        <span>{browser.sidebarHelpCta}</span>
                        <span
                          aria-hidden="true"
                          className="inline-grid size-6 place-items-center rounded-full border border-[#ff8f26]/40 bg-[#ff6a00]/18 text-[#ff9b3d] transition-all duration-300 group-hover:border-transparent group-hover:bg-[linear-gradient(135deg,#ff8f26_0%,#f55900_100%)] group-hover:text-white"
                        >
                          <ArrowRightIcon
                            size={12}
                            className="transition-transform duration-300 group-hover:translate-x-0.5 rtl:group-hover:-translate-x-0.5"
                          />
                        </span>
                      </a>
                    </div>
                  </div>
                </div>
              </aside>
            ) : null}

            {/* Primary Content Column: Active Search Banner + Grouped Numbered Accordions */}
            <div className="min-w-0 space-y-9" onKeyDownCapture={handleAccordionKeyDown}>
              {query.trim() ? (
                <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#ff8a1f]/32 bg-white/90 px-4 py-3 shadow-[0_10px_24px_-16px_rgba(32,20,18,0.12)]">
                  <div className="flex min-w-0 items-center gap-2.5 text-sm font-semibold text-[#151c2c]">
                    <Search size={15} aria-hidden="true" className="shrink-0 text-[#e45500]" />
                    <span className="truncate">
                      {interpolate(browser.searchingTemplate, { query: query.trim() })}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    data-cursor="pointer"
                    className="inline-flex items-center gap-1 rounded-full bg-[#f7f3f1] px-2.5 py-1 text-xs font-semibold text-[#4f5668] transition-colors hover:bg-[#ffead6] hover:text-[#c2470a]"
                  >
                    <X size={12} aria-hidden="true" />
                    <span>{browser.clearFilters}</span>
                  </button>
                </div>
              ) : null}

              {/* Empty State */}
              {visibleCount === 0 ? (
                <div className="faq-empty-card">
                  <span
                    aria-hidden="true"
                    className="mx-auto mb-4 inline-grid size-13 place-items-center rounded-2xl border border-[#ff8a1f]/28 bg-[#fff3ea] text-[#d94e04]"
                  >
                    <MessageCircleQuestion size={24} strokeWidth={1.8} />
                  </span>
                  <h3 className="font-display text-xl font-extrabold text-[#151c2c]">
                    {totalQuestions > 0 ? browser.noMatchesTitle : browser.emptyDb}
                  </h3>
                  {totalQuestions > 0 ? (
                    <p className="mx-auto mt-2 max-w-[44ch] text-sm leading-relaxed text-[#52596b]">
                      {browser.noMatchesBody}
                    </p>
                  ) : null}
                  <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
                    {activeFilters ? (
                      <button
                        type="button"
                        onClick={handleClearFilters}
                        data-cursor="pointer"
                        className="inline-flex items-center gap-2 rounded-full bg-[linear-gradient(135deg,#ff8a1f_0%,#f26a00_58%,#e04d00_100%)] px-5 py-2.5 text-sm font-bold text-white shadow-[0_12px_24px_-10px_rgba(242,92,5,0.55)] transition-transform hover:-translate-y-0.5"
                      >
                        <RotateCcw size={14} aria-hidden="true" />
                        <span>{browser.clearFilters}</span>
                      </button>
                    ) : null}
                    <Link
                      href="/contact"
                      data-cursor="pointer"
                      className="inline-flex items-center gap-2 rounded-full border border-[#151c2c]/14 bg-white px-5 py-2.5 text-sm font-semibold text-[#151c2c] transition-colors hover:border-[#ff8a1f]/55 hover:text-[#c2470a]"
                    >
                      <span>{browser.askDirectly}</span>
                      <ArrowRightIcon size={14} />
                    </Link>
                  </div>
                </div>
              ) : (
                visibleGroups.map((group) => {
                  const GroupIcon = CATEGORY_ICONS[group.id] ?? Layers;
                  const groupCountFormatted = formatNumber(group.items.length, locale, {
                    minimumIntegerDigits: locale === "ar" ? 1 : 2,
                    useGrouping: false,
                  });

                  return (
                    <div
                      key={group.id}
                      id={`topic-${group.id}`}
                      className="faq-group-section"
                    >
                      {group.title ? (
                        <div className="faq-group-head">
                          <div className="flex min-w-0 flex-1 items-center gap-3">
                            <span aria-hidden="true" className="faq-group-head__icon">
                              <GroupIcon size={17} strokeWidth={1.95} />
                            </span>
                            <h2 className="min-w-0 font-display text-lg font-extrabold leading-snug tracking-[-0.018em] text-[#151c2c] rtl:tracking-normal sm:text-[1.35rem]">
                              {group.title}
                            </h2>
                          </div>
                          <span
                            dir="ltr"
                            className="inline-flex shrink-0 items-center rounded-full border border-[#151c2c]/10 bg-white px-2.5 py-0.5 font-mono text-xs font-semibold text-[#5c6375] shadow-[0_4px_10px_-8px_rgba(32,20,18,0.16)] tabular-nums"
                          >
                            {groupCountFormatted}
                          </span>
                        </div>
                      ) : null}

                      <div className="faq-card-list">
                        {group.items.map((item) => {
                          const isOpen = openIds.includes(item.id);
                          const isCopied = copiedId === item.id;
                          const triggerId = `${uid}-trigger-${item.id}`;
                          const panelId = `${uid}-panel-${item.id}`;
                          const ordinal = ordinalById.get(item.id) ?? "01";

                          return (
                            <article
                              key={item.id}
                              id={item.id}
                              data-state={isOpen ? "open" : "closed"}
                              className="faq-card-item"
                            >
                              <h3>
                                <button
                                  id={triggerId}
                                  type="button"
                                  aria-expanded={isOpen}
                                  aria-controls={panelId}
                                  onClick={() => toggleItem(item.id)}
                                  data-cursor="pointer"
                                  className="faq-card-trigger group"
                                >
                                  <span className="flex min-w-0 items-center gap-3.5 sm:gap-4">
                                    <span dir="ltr" className="faq-card-num">
                                      {ordinal}
                                    </span>
                                    <span
                                      className={cn(
                                        "min-w-0 font-display text-[1rem] font-bold leading-snug transition-colors duration-250 sm:text-[1.09rem]",
                                        isOpen
                                          ? "text-[#151c2c]"
                                          : "text-[#151c2c] group-hover:text-[#c2470a]",
                                      )}
                                    >
                                      {item.question}
                                    </span>
                                  </span>

                                  <span aria-hidden="true" className="faq-card-plus">
                                    <span className="absolute h-[1.75px] w-3.5 rounded-full bg-current" />
                                    <span
                                      className={cn(
                                        "absolute h-3.5 w-[1.75px] rounded-full bg-current transition-transform duration-300 ease-[var(--ease-out-expo)]",
                                        isOpen ? "scale-y-0" : "scale-y-100",
                                      )}
                                    />
                                  </span>
                                </button>
                              </h3>

                              <div
                                id={panelId}
                                role="region"
                                aria-labelledby={triggerId}
                                className="faq-card-panel"
                                style={{
                                  gridTemplateRows: isOpen ? "1fr" : "0fr",
                                  opacity: isOpen ? 1 : 0,
                                }}
                              >
                                <div className="overflow-hidden" inert={!isOpen}>
                                  <div className="faq-card-panel__inner">
                                    <div
                                      className="work-prose"
                                      dangerouslySetInnerHTML={{ __html: item.answerHtml }}
                                    />
                                    <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-[#151c2c]/8 pt-3.5">
                                      {group.title ? (
                                        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f7f3f1] px-2.5 py-1 text-[0.72rem] font-semibold text-[#5c6375]">
                                          <span
                                            aria-hidden="true"
                                            className="size-1.5 rounded-full bg-[#ff7a18]"
                                          />
                                          <span>{group.title}</span>
                                        </span>
                                      ) : (
                                        <span />
                                      )}

                                      <a
                                        href={`#${item.id}`}
                                        onClick={() => copyPermalink(item.id)}
                                        aria-label={`${browser.copyLink} · ${item.question}`}
                                        data-cursor="pointer"
                                        className="faq-permalink"
                                      >
                                        {isCopied ? (
                                          <>
                                            <Check size={13} aria-hidden="true" />
                                            <span>{browser.copiedLink}</span>
                                          </>
                                        ) : (
                                          <>
                                            <Link2 size={13} aria-hidden="true" />
                                            <span>{browser.copyLink}</span>
                                          </>
                                        )}
                                      </a>
                                    </div>
                                  </div>
                                </div>
                              </div>
                            </article>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  );
}

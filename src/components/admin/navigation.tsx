"use client";

import {
  Briefcase,
  Building2,
  ChevronDown,
  Cpu,
  ExternalLink,
  FileText,
  FolderKanban,
  GitBranch,
  HelpCircle,
  Image as ImageIcon,
  Inbox,
  Languages,
  Layers,
  LayoutDashboard,
  LayoutTemplate,
  LogOut,
  Menu,
  MessageSquareQuote,
  PanelLeftClose,
  PanelLeftOpen,
  ScrollText,
  SearchCheck,
  Settings,
  ShieldCheck,
  Tags,
  Trophy,
  Users,
  X,
} from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Logo } from "@/components/brand";
import { AdminLocaleToggle } from "./locale-toggle";
import { buttonClass } from "./ui/styles";

export type AdminIconKey =
  | "overview"
  | "leads"
  | "media"
  | "page_builder"
  | "page_sections"
  | "page_meta"
  | "ui_translations"
  | "services"
  | "projects"
  | "project_categories"
  | "technologies"
  | "testimonials"
  | "client_logos"
  | "achievements"
  | "team_members"
  | "process_steps"
  | "faqs"
  | "articles"
  | "settings"
  | "access"
  | "audit";

export type AdminNavLink = {
  label: string;
  href: string;
  icon: AdminIconKey;
};

export type AdminNavGroup = {
  label: string;
  links: AdminNavLink[];
};

const ICONS: Record<AdminIconKey, typeof LayoutDashboard> = {
  overview: LayoutDashboard,
  leads: Inbox,
  media: ImageIcon,
  page_builder: LayoutTemplate,
  page_sections: Layers,
  page_meta: SearchCheck,
  ui_translations: Languages,
  services: Briefcase,
  projects: FolderKanban,
  project_categories: Tags,
  technologies: Cpu,
  testimonials: MessageSquareQuote,
  client_logos: Building2,
  achievements: Trophy,
  team_members: Users,
  process_steps: GitBranch,
  faqs: HelpCircle,
  articles: FileText,
  settings: Settings,
  access: ShieldCheck,
  audit: ScrollText,
};

export function SessionHeartbeat() {
  const path = usePathname();
  const lastRefresh = useRef(0);
  useEffect(() => {
    function refreshSession() {
      if (Date.now() - lastRefresh.current < 300_000) return;
      lastRefresh.current = Date.now();
      void fetch("/api/admin/session", { method: "POST", credentials: "same-origin" }).catch(() => {
        lastRefresh.current = 0;
      });
    }
    refreshSession();
    window.addEventListener("focus", refreshSession);
    window.addEventListener("pointerdown", refreshSession, { passive: true });
    window.addEventListener("keydown", refreshSession);
    return () => {
      window.removeEventListener("focus", refreshSession);
      window.removeEventListener("pointerdown", refreshSession);
      window.removeEventListener("keydown", refreshSession);
    };
  }, [path]);
  return null;
}

export function AdminNavigation({
  groups,
  collapsed = false,
  onNavigate,
}: {
  groups: AdminNavGroup[];
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const path = usePathname();
  const t = useTranslations("admin.common");

  return (
    <nav aria-label={t("navigationAria")} className="grid gap-5">
      {groups
        .filter(({ links }) => links.length > 0)
        .map((group) => (
          <section key={group.label}>
            {!collapsed && (
              <h2 className="admin-nav-group-label mb-1.5 px-3 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-[var(--sidebar-faint)]">
                {group.label}
              </h2>
            )}
            <div className="grid gap-0.5">
              {group.links.map(({ href, label, icon }) => {
                const selected =
                  href === "/admin"
                    ? path === href
                    : path === href ||
                      path.startsWith(href === "/admin/pages/home" ? "/admin/pages/" : href + "/");
                const Icon = ICONS[icon] ?? Layers;
                return (
                  <Link
                    key={href}
                    href={href}
                    title={collapsed ? label : undefined}
                    aria-current={selected ? "page" : undefined}
                    onClick={() => onNavigate?.()}
                    className={`group relative flex items-center gap-2.5 rounded-xl px-3 py-2 text-[13.5px] font-medium transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70 ${
                      collapsed ? "justify-center px-2" : ""
                    } ${
                      selected
                        ? "bg-[var(--sidebar-active-bg)] text-[var(--sidebar-text)] shadow-[inset_0_0_0_1px_var(--sidebar-active-border)]"
                        : "text-[var(--sidebar-muted)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)]"
                    }`}
                  >
                    {selected && (
                      <span
                        className="absolute inset-y-2 start-0 w-[3px] rounded-full bg-[image:var(--gradient-admin-cta)]"
                        aria-hidden
                      />
                    )}
                    <Icon
                      size={17}
                      aria-hidden
                      className={`shrink-0 transition-colors ${
                        selected
                          ? "text-lava-400"
                          : "text-[var(--sidebar-faint)] group-hover:text-[var(--sidebar-text)]"
                      }`}
                    />
                    {!collapsed && <span className="truncate">{label}</span>}
                  </Link>
                );
              })}
            </div>
          </section>
        ))}
    </nav>
  );
}

export function AdminShell({
  groups,
  user,
  roleLabel,
  preview,
  accountActions,
  signOutAction,
  children,
}: {
  groups: AdminNavGroup[];
  user: { name: string; email: string; role: string };
  roleLabel: string;
  preview: boolean;
  accountActions: ReactNode;
  signOutAction?: () => Promise<void>;
  children: ReactNode;
}) {
  const t = useTranslations("admin.common");
  const locale = useLocale();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!mobileOpen && !menuOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setMobileOpen(false);
        setMenuOpen(false);
      }
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen, menuOpen]);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
        setMenuOpen(false);
      }
    }
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, [menuOpen]);

  const initials =
    user.name
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((part) => part[0]?.toUpperCase() ?? "")
      .join("") || "CL";

  function renderSidebarFooter(isCollapsed: boolean) {
    if (isCollapsed) {
      return (
        <div className="flex flex-col items-center gap-2.5 border-t border-[var(--sidebar-border)] bg-[var(--sidebar-surface)]/65 p-3">
          <AdminLocaleToggle variant="compact" />
          <span
            title={`${user.name} · ${roleLabel}`}
            className="flex size-9 items-center justify-center rounded-xl bg-[image:var(--gradient-admin-cta)] text-xs font-bold text-white shadow-xs"
          >
            {initials}
          </span>
          {signOutAction && (
            <form action={signOutAction}>
              <button
                type="submit"
                title={t("signOut")}
                aria-label={t("signOut")}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--sidebar-border-strong)] bg-[var(--sidebar-surface)] text-[var(--sidebar-muted)] transition-colors hover:border-lava-400/50 hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70"
              >
                <LogOut size={15} className="rtl-flip" aria-hidden />
              </button>
            </form>
          )}
        </div>
      );
    }

    return (
      <div className="grid gap-3 border-t border-[var(--sidebar-border)] bg-[var(--sidebar-surface)]/70 p-3.5">
        <AdminLocaleToggle variant="sidebar" />
        <div className="flex items-center gap-2.5 rounded-xl border border-[var(--sidebar-border)] bg-[var(--sidebar-bg)]/60 px-2.5 py-2">
          <span className="flex size-8 shrink-0 items-center justify-center rounded-lg bg-[image:var(--gradient-admin-cta)] text-xs font-bold text-white shadow-xs">
            {initials}
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-xs font-semibold text-[var(--sidebar-text)]">{user.name}</p>
            <p className="truncate text-[11px] text-[var(--sidebar-muted)]">{roleLabel}</p>
          </div>
          {signOutAction && (
            <form action={signOutAction}>
              <button
                type="submit"
                title={t("signOut")}
                aria-label={t("signOut")}
                className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-[var(--sidebar-muted)] transition-colors hover:border-[var(--sidebar-border-strong)] hover:bg-[var(--sidebar-hover)] hover:text-[var(--sidebar-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70"
              >
                <LogOut size={15} className="rtl-flip" aria-hidden />
              </button>
            </form>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-dvh">
      <SessionHeartbeat />
      <a
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-50 focus:rounded-xl focus:border focus:border-lava-500 focus:bg-surface focus:px-4 focus:py-2.5 focus:text-sm focus:font-medium focus:text-text focus:shadow-pop"
        href="#admin-main"
      >
        {t("skipToContent")}
      </a>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" id="admin-mobile-drawer">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
            aria-hidden
          />
          <aside className="admin-sidebar fixed inset-y-0 start-0 flex w-[min(18.5rem,86vw)] flex-col border-e border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] text-[var(--sidebar-text)] shadow-pop">
            <div className="flex h-16 shrink-0 items-center justify-between border-b border-[var(--sidebar-border)] px-4">
              <Link
                href="/admin"
                onClick={() => setMobileOpen(false)}
                className="inline-flex min-w-0 items-center gap-2.5"
              >
                <Logo size="sm" tone="dark" />
                <span className="rounded-md border border-lava-400/35 bg-lava-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-lava-300 rtl:tracking-normal rtl:normal-case">
                  {t("adminBadge")}
                </span>
              </Link>
              <button
                type="button"
                aria-label={t("closeMenu")}
                onClick={() => setMobileOpen(false)}
                className="inline-flex size-9 items-center justify-center rounded-xl border border-[var(--sidebar-border-strong)] bg-[var(--sidebar-surface)] text-[var(--sidebar-muted)] transition-colors hover:border-lava-400/40 hover:text-[var(--sidebar-text)]"
              >
                <X size={16} />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto px-3 py-4">
              <AdminNavigation groups={groups} onNavigate={() => setMobileOpen(false)} />
            </div>
            {renderSidebarFooter(false)}
          </aside>
        </div>
      )}

      {/* Main layout grid: full-height dark charcoal sidebar + light content column */}
      <div
        className={`grid w-full transition-[grid-template-columns] duration-200 ${
          collapsed ? "lg:grid-cols-[4.75rem_minmax(0,1fr)]" : "lg:grid-cols-[17rem_minmax(0,1fr)]"
        }`}
      >
        <aside className="admin-sidebar sticky top-0 hidden h-dvh flex-col border-e border-[var(--sidebar-border)] bg-[var(--sidebar-bg)] text-[var(--sidebar-text)] lg:flex">
          <div className="admin-lava-bar h-px w-full shrink-0 opacity-70" aria-hidden />
          <div
            className={`flex h-16 shrink-0 items-center border-b border-[var(--sidebar-border)] ${
              collapsed ? "justify-center px-2" : "justify-between px-4"
            }`}
          >
            <Link
              href="/admin"
              aria-label={t("overviewAria")}
              className="inline-flex min-w-0 items-center gap-2.5 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-400/70"
            >
              {collapsed ? (
                <Logo variant="mark" size="sm" tone="dark" />
              ) : (
                <>
                  <Logo size="sm" tone="dark" />
                  <span className="rounded-md border border-lava-400/35 bg-lava-500/15 px-1.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-lava-300">
                    {t("adminBadge")}
                  </span>
                </>
              )}
            </Link>
          </div>
          <div className="flex-1 overflow-y-auto px-3 py-5">
            <AdminNavigation groups={groups} collapsed={collapsed} />
          </div>
          {renderSidebarFooter(collapsed)}
        </aside>

        <div className="flex min-w-0 flex-col">
          {/* Light Topbar */}
          <header className="sticky top-0 z-30 border-b border-line bg-[var(--surface-glass)] backdrop-blur-xl">
            <div className="admin-lava-bar h-px w-full opacity-60 lg:hidden" aria-hidden />
            <div className="flex min-h-16 items-center justify-between gap-3 px-4 py-2 sm:px-6">
              <div className="flex min-w-0 items-center gap-2.5">
                {/* Mobile menu trigger */}
                <button
                  type="button"
                  onClick={() => setMobileOpen(true)}
                  aria-expanded={mobileOpen}
                  aria-controls="admin-mobile-drawer"
                  className={`${buttonClass} min-h-9 px-3 lg:hidden`}
                >
                  <Menu size={16} aria-hidden />
                  <span>{t("menu")}</span>
                </button>

                {/* Mobile logo */}
                <Link
                  href="/admin"
                  aria-label={t("overviewAria")}
                  className="inline-flex min-w-0 items-center gap-2 rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-500/60 lg:hidden"
                >
                  <span className="inline-flex sm:hidden">
                    <Logo variant="mark" size="sm" tone="light" />
                  </span>
                  <span className="hidden items-center gap-2 sm:inline-flex">
                    <Logo size="sm" tone="light" />
                    <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                      {t("adminBadge")}
                    </span>
                  </span>
                </Link>

                {/* Desktop sidebar collapse toggle */}
                <button
                  type="button"
                  onClick={() => setCollapsed((value) => !value)}
                  aria-label={collapsed ? t("menu") : t("closeMenu")}
                  aria-pressed={collapsed}
                  className="hidden size-9 items-center justify-center rounded-xl border border-line-strong bg-surface text-muted shadow-xs transition-colors hover:border-line-lava-strong hover:bg-accent-soft hover:text-accent-text focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-500/60 lg:inline-flex"
                >
                  {collapsed ? (
                    <PanelLeftOpen size={16} className="rtl-flip" aria-hidden />
                  ) : (
                    <PanelLeftClose size={16} className="rtl-flip" aria-hidden />
                  )}
                </button>
              </div>

              <div className="flex shrink-0 items-center gap-2">
                {preview && (
                  <form method="post" action="/api/preview/disable" className="flex items-center gap-2">
                    <span className="hidden items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-800 md:inline-flex">
                      <span className="size-1.5 rounded-full bg-amber-500" aria-hidden />
                      {t("previewActive")}
                    </span>
                    <button className={`${buttonClass} min-h-9 border-amber-300 text-amber-800 hover:bg-amber-50`}>
                      {t("exitPreview")}
                    </button>
                  </form>
                )}

                <div className="hidden sm:block">
                  <AdminLocaleToggle />
                </div>

                <a
                  href={`/${locale}`}
                  target="_blank"
                  rel="noreferrer"
                  className={`${buttonClass} max-md:hidden! min-h-10`}
                >
                  <span>{t("viewSite")}</span>
                  <ExternalLink size={14} className="rtl-flip" aria-hidden />
                </a>

                {/* Account dropdown */}
                <div ref={menuRef} className="relative">
                  <button
                    type="button"
                    aria-expanded={menuOpen}
                    aria-haspopup="menu"
                    aria-label={t("accountMenu")}
                    onClick={() => setMenuOpen((value) => !value)}
                    className="inline-flex min-h-10 max-w-44 items-center gap-2 rounded-xl border border-line-strong bg-surface ps-1.5 pe-2.5 py-1 text-sm font-medium text-text shadow-xs transition-all hover:border-line-lava-strong hover:bg-surface-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-lava-500/60 sm:max-w-56"
                  >
                    <span className="flex size-7 shrink-0 items-center justify-center rounded-lg bg-[image:var(--gradient-admin-cta)] text-xs font-bold text-white shadow-xs">
                      {initials}
                    </span>
                    <span className="hidden truncate sm:inline">{user.name}</span>
                    <ChevronDown
                      size={14}
                      className={`shrink-0 text-muted transition-transform ${menuOpen ? "rotate-180" : ""}`}
                      aria-hidden
                    />
                  </button>

                  {menuOpen && (
                    <div
                      role="menu"
                      className="absolute end-0 top-full z-40 mt-2 grid w-64 gap-3 rounded-2xl border border-line-strong bg-surface p-4 shadow-pop"
                    >
                      <div className="border-b border-line pb-3">
                        <p className="truncate text-sm font-semibold text-text">{user.name}</p>
                        <p className="mt-0.5 truncate text-xs text-muted" dir="ltr">
                          {user.email}
                        </p>
                        <span className="mt-2 inline-flex rounded-full border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-accent-text">
                          {roleLabel}
                        </span>
                      </div>
                      <a
                        href={`/${locale}`}
                        target="_blank"
                        rel="noreferrer"
                        className={`${buttonClass} w-full justify-between md:hidden`}
                      >
                        <span>{t("viewSite")}</span>
                        <ExternalLink size={14} className="rtl-flip" aria-hidden />
                      </a>
                      <div className="grid gap-2">{accountActions}</div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </header>

          <main id="admin-main" tabIndex={-1} className="min-w-0 w-full flex-1 px-4 py-6 sm:px-6 lg:px-8 xl:px-10 lg:py-8">
            <div className="mx-auto w-full max-w-[1640px]">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

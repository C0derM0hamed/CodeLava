import { Inbox, Layers, ShieldCheck } from "lucide-react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminLocaleToggle } from "@/components/admin/locale-toggle";
import { LoginForm } from "@/components/admin/login";
import { Logo } from "@/components/brand";
import { getAdminTranslations } from "@/server/admin-locale";
import { getCurrentUser } from "@/server/auth/session";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getAdminTranslations();
  return { title: t("meta.signInTitle") };
}

export default async function Login() {
  if (await getCurrentUser()) redirect("/admin");
  const t = await getAdminTranslations();

  const highlights = [
    {
      icon: Layers,
      title: t("login.highlights.contentTitle"),
      desc: t("login.highlights.contentDesc"),
    },
    {
      icon: Inbox,
      title: t("login.highlights.leadsTitle"),
      desc: t("login.highlights.leadsDesc"),
    },
    {
      icon: ShieldCheck,
      title: t("login.highlights.mediaTitle"),
      desc: t("login.highlights.mediaDesc"),
    },
  ];

  return (
    <div className="admin-login-backdrop relative flex min-h-dvh flex-col overflow-x-clip">
      <div className="magma-grid-bg pointer-events-none absolute inset-0 opacity-60" aria-hidden />

      {/* Top utility bar with language switcher */}
      <header className="relative z-10 mx-auto flex w-full max-w-7xl items-center justify-between gap-4 px-5 py-5 sm:px-8">
        <div className="inline-flex items-center gap-2.5">
          <Logo tone="light" size="sm" />
          <span className="rounded-md border border-orange-200 bg-orange-50 px-2 py-0.5 text-[11px] font-semibold text-accent-text">
            {t("common.adminBadge")}
          </span>
        </div>
        <AdminLocaleToggle />
      </header>

      <main className="relative z-10 mx-auto grid w-full max-w-7xl flex-1 items-center gap-10 px-5 pb-12 pt-4 sm:px-8 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,28rem)] lg:gap-14 lg:py-10">
        {/* Brand column */}
        <div className="min-w-0 space-y-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-orange-200 bg-orange-50 px-3 py-1 text-xs font-semibold text-accent-text">
            <span className="size-1.5 rounded-full bg-lava-500" aria-hidden />
            {t("login.subtitle")}
          </div>

          <div className="space-y-4">
            <div className="hidden sm:block">
              <Logo tone="light" size="xl" animated />
            </div>
            <h1 className="font-display text-3xl font-bold tracking-tight text-text sm:text-4xl lg:text-[2.6rem] lg:leading-[1.12]">
              {t("login.headline")}
            </h1>
            <p className="max-w-xl text-sm leading-relaxed text-muted sm:text-base">
              {t("login.description")}
            </p>
          </div>

          <div className="hidden gap-3 pt-2 sm:grid sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {highlights.map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className="rounded-2xl border border-line-strong bg-surface/90 p-4 shadow-card backdrop-blur-xs"
              >
                <span className="mb-3 inline-flex size-9 items-center justify-center rounded-xl border border-orange-200 bg-orange-50 text-accent-text">
                  <Icon size={17} aria-hidden />
                </span>
                <h2 className="text-sm font-semibold text-text">{title}</h2>
                <p className="mt-1 text-xs leading-relaxed text-muted">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Sign-in card */}
        <section className="relative overflow-hidden rounded-3xl border border-line-strong bg-surface p-6 shadow-pop sm:p-8">
          <div className="admin-lava-bar absolute inset-x-0 top-0 h-[2px]" aria-hidden />
          <div className="mb-6">
            <h2 className="font-display text-2xl font-bold tracking-tight text-text">
              {t("login.heading")}
            </h2>
            <p className="mt-1 text-sm text-muted">{t("login.subheading")}</p>
          </div>
          <LoginForm />
        </section>
      </main>
    </div>
  );
}

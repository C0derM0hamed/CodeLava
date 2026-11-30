import type { Metadata } from "next";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { ToastProvider } from "@/components/admin/ui/feedback";
import { dirOf } from "@/i18n/routing";
import { getAdminLocale, getAdminMessages, getAdminTranslations } from "@/server/admin-locale";
import { fontVariables } from "../fonts";
import "../globals.css";
import "./admin.css";

export async function generateMetadata(): Promise<Metadata> {
  const t = await getAdminTranslations();
  return {
    title: {
      default: t("meta.titleDefault"),
      template: t("meta.titleTemplate"),
    },
    robots: { index: false, follow: false },
  };
}

export default async function AdminLayout({ children }: { children: ReactNode }) {
  const locale = await getAdminLocale();
  const messages = await getAdminMessages(locale);

  return (
    <html lang={locale} dir={dirOf(locale)} data-admin="true" className={fontVariables}>
      <body className="min-h-dvh bg-bg font-sans text-text antialiased">
        <NextIntlClientProvider locale={locale} messages={messages}>
          <ToastProvider>{children}</ToastProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}

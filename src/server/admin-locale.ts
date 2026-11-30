import "server-only";
import { createTranslator } from "next-intl";
import { cookies } from "next/headers";
import { cache } from "react";
import type { AppLocale } from "@/i18n/routing";
import arMessages from "@/i18n/messages/ar.json";
import enMessages from "@/i18n/messages/en.json";

export const ADMIN_LOCALE_COOKIE = "cl_admin_locale";

const catalogs = {
  en: enMessages,
  ar: arMessages,
} as const;

export const getAdminLocale = cache(async (): Promise<AppLocale> => {
  const value = (await cookies()).get(ADMIN_LOCALE_COOKIE)?.value;
  return value === "ar" ? "ar" : "en";
});

export async function getAdminMessages(locale?: AppLocale) {
  const active = locale ?? (await getAdminLocale());
  return { admin: catalogs[active].admin };
}

export async function getAdminTranslations(locale?: AppLocale) {
  const active = locale ?? (await getAdminLocale());
  const messages = catalogs[active];
  return createTranslator({ locale: active, messages, namespace: "admin" });
}

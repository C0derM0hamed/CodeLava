"use server";

import { revalidatePath } from "next/cache";
import { cookies } from "next/headers";
import type { AppLocale } from "@/i18n/routing";

const ADMIN_LOCALE_COOKIE = "cl_admin_locale";

export async function setAdminLocale(nextLocale: AppLocale) {
  const locale: AppLocale = nextLocale === "ar" ? "ar" : "en";
  (await cookies()).set(ADMIN_LOCALE_COOKIE, locale, {
    path: "/",
    sameSite: "lax",
    httpOnly: false,
    secure: process.env.NODE_ENV === "production",
    maxAge: 60 * 60 * 24 * 365,
  });
  revalidatePath("/admin", "layout");
  return { ok: true as const, locale };
}

"use client";

import { AlertCircle, ArrowRight, Lock, Mail } from "lucide-react";
import { useTranslations } from "next-intl";
import { useActionState } from "react";
import { login } from "@/server/auth/actions";
import { Label } from "./ui/frame";
import { inputClass, primaryClass } from "./ui/styles";

export function LoginForm() {
  const t = useTranslations("admin.login");
  const [state, action, pending] = useActionState(async (_previous: string, data: FormData) => {
    const result = await login(data);
    return result.ok ? "" : result.error;
  }, "");

  return (
    <form action={action} className="grid gap-4">
      <Label title={t("email")}>
        <div className="relative">
          <Mail
            size={16}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-faint"
            aria-hidden
          />
          <input
            name="email"
            type="email"
            dir="ltr"
            autoComplete="username"
            placeholder={t("emailPlaceholder")}
            required
            className={`${inputClass} ps-10`}
          />
        </div>
      </Label>
      <Label title={t("password")}>
        <div className="relative">
          <Lock
            size={16}
            className="pointer-events-none absolute start-3.5 top-1/2 -translate-y-1/2 text-faint"
            aria-hidden
          />
          <input
            name="password"
            type="password"
            autoComplete="current-password"
            placeholder={t("passwordPlaceholder")}
            required
            className={`${inputClass} ps-10`}
          />
        </div>
      </Label>
      <div role="status" aria-live="polite" className="min-h-1">
        {state && (
          <div className="flex items-start gap-2.5 rounded-xl border border-red-500/35 bg-red-500/10 px-3.5 py-2.5 text-sm text-red-200">
            <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-400" aria-hidden />
            <span>{state}</span>
          </div>
        )}
      </div>
      <button className={`${primaryClass} w-full`} disabled={pending}>
        <span>{pending ? t("submitting") : t("submit")}</span>
        {!pending && <ArrowRight size={16} className="rtl-flip" aria-hidden />}
      </button>
    </form>
  );
}

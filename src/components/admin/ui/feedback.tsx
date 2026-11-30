"use client";

import { AlertCircle, CheckCircle2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { createContext, useContext, useRef, useState, type ReactNode } from "react";

type Notice = (message: string, error?: boolean) => void;
const ToastContext = createContext<Notice>(() => {});
export const useToast = () => useContext(ToastContext);

export function ToastProvider({ children }: { children: ReactNode }) {
  const t = useTranslations("admin.common");
  const [notice, setNotice] = useState<{ message: string; error?: boolean }>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

  function notify(message: string, error?: boolean) {
    clearTimeout(timer.current);
    setNotice({ message, error });
    if (!error) timer.current = setTimeout(() => setNotice(undefined), 4500);
  }

  return (
    <ToastContext.Provider value={notify}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 bottom-4 z-50 flex justify-end">
        <div aria-live="polite" aria-atomic="true">
          {notice && (
            <div
              className={`pointer-events-auto flex max-w-md items-center gap-3 rounded-2xl border bg-obsidian-850/95 px-4 py-3 text-ash-50 shadow-pop backdrop-blur-md ${
                notice.error ? "border-red-500/45" : "border-lava-400/45"
              }`}
            >
              {notice.error ? (
                <AlertCircle size={18} className="shrink-0 text-red-400" aria-hidden />
              ) : (
                <CheckCircle2 size={18} className="shrink-0 text-emerald-400" aria-hidden />
              )}
              <p className="text-sm font-medium">{notice.message}</p>
              <button
                aria-label={t("dismissNotification")}
                type="button"
                className="ms-1 inline-flex size-8 shrink-0 items-center justify-center rounded-lg border border-line bg-obsidian-800 text-muted transition-colors hover:border-line-strong hover:text-ash-50"
                onClick={() => setNotice(undefined)}
              >
                <X size={15} />
              </button>
            </div>
          )}
        </div>
      </div>
    </ToastContext.Provider>
  );
}

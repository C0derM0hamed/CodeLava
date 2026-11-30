import { Inbox } from "lucide-react";
import type { ReactNode } from "react";
import { paneClass } from "./styles";

export function PageHeading({
  title,
  detail,
  actions,
  eyebrow,
}: {
  title: string;
  detail?: string;
  actions?: ReactNode;
  eyebrow?: string;
}) {
  return (
    <header className="mb-7 flex flex-wrap items-end justify-between gap-4 border-b border-line-strong pb-5">
      <div className="min-w-0">
        {eyebrow && (
          <p className="mb-1.5 inline-flex items-center gap-2 text-xs font-semibold text-accent-text">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-lava-500" aria-hidden />
            {eyebrow}
          </p>
        )}
        <h1 className="font-display text-2xl font-bold tracking-tight text-text sm:text-3xl">
          {title}
        </h1>
        {detail && <p className="mt-1.5 max-w-4xl text-sm text-muted">{detail}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </header>
  );
}

export function Empty({
  children,
  action,
  icon,
}: {
  children: ReactNode;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className={`${paneClass} flex flex-col items-center justify-center gap-3 py-12 text-center`}>
      <span className="flex size-11 items-center justify-center rounded-2xl border border-line-strong bg-surface-2 text-muted">
        {icon ?? <Inbox size={20} aria-hidden />}
      </span>
      <p className="max-w-md text-sm text-muted">{children}</p>
      {action && <div className="mt-1">{action}</div>}
    </div>
  );
}

export function Label({ title, children }: { title: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1.5 text-xs font-medium text-muted">
      <span className="font-semibold text-text">{title}</span>
      {children}
    </label>
  );
}

export type BadgeTone = "lava" | "success" | "warning" | "danger" | "info" | "violet" | "neutral";

const TONE_STYLES: Record<BadgeTone, string> = {
  lava: "border-orange-200 bg-orange-50 text-orange-800",
  success: "border-emerald-200 bg-emerald-50 text-emerald-800",
  warning: "border-amber-200 bg-amber-50 text-amber-800",
  danger: "border-red-200 bg-red-50 text-red-700",
  info: "border-sky-200 bg-sky-50 text-sky-800",
  violet: "border-violet-200 bg-violet-50 text-violet-800",
  neutral: "border-line-strong bg-surface-2 text-muted",
};

const DOT_STYLES: Record<BadgeTone, string> = {
  lava: "bg-lava-500",
  success: "bg-emerald-500",
  warning: "bg-amber-500",
  danger: "bg-red-500",
  info: "bg-sky-500",
  violet: "bg-violet-500",
  neutral: "bg-faint",
};

function inferTone(raw: string): BadgeTone {
  const s = raw.toLowerCase();
  if (s === "published" || s === "visible" || s === "won") return "success";
  if (s === "new" || s === "draft" || s.includes("draft")) return "lava";
  if (s === "contacted") return "info";
  if (s === "qualified") return "violet";
  if (s === "proposal") return "warning";
  if (s === "lost" || s === "spam" || s === "login_failed" || s === "delete") return "danger";
  return "neutral";
}

export function Badge({
  children,
  status,
  tone,
  dot = false,
}: {
  children: ReactNode;
  status?: string;
  tone?: BadgeTone;
  dot?: boolean;
}) {
  const key = status ?? (typeof children === "string" ? children : "");
  const resolved = tone ?? inferTone(key);
  return (
    <span
      className={`inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 text-xs font-medium capitalize ${TONE_STYLES[resolved]}`}
    >
      {dot && <span className={`size-1.5 shrink-0 rounded-full ${DOT_STYLES[resolved]}`} aria-hidden />}
      {children}
    </span>
  );
}

export function Panel({
  title,
  action,
  children,
}: {
  title: string;
  action?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className={paneClass}>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-line pb-3.5">
        <h2 className="font-display text-lg font-semibold text-text">{title}</h2>
        {action}
      </div>
      {children}
    </section>
  );
}

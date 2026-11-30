"use client";

import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import type { ActionResult } from "@/server/changes";
import { useToast } from "./feedback";
import { dangerClass, primaryClass } from "./styles";

export function MutationForm({
  children,
  action,
  success,
  label,
  resetOnSuccess = false,
}: {
  children: ReactNode;
  action: (form: FormData) => Promise<ActionResult>;
  success: string;
  label?: string;
  resetOnSuccess?: boolean;
}) {
  const t = useTranslations("admin.common");
  const notify = useToast();
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const submitLabel = label ?? t("saveChanges");

  return (
    <form
      className="grid gap-4"
      onSubmit={async (event) => {
        event.preventDefault();
        const form = event.currentTarget;
        const data = new FormData(form);
        setPending(true);
        try {
          const result = await action(data);
          notify(result.ok ? success : result.error, !result.ok);
          if (result.ok) {
            if (resetOnSuccess) form.reset();
            router.refresh();
          }
        } finally {
          setPending(false);
        }
      }}
    >
      <fieldset className="grid min-w-0 gap-3.5" disabled={pending}>
        {children}
      </fieldset>
      <button disabled={pending} className={`${primaryClass} justify-self-start`}>
        {pending ? t("saving") : submitLabel}
      </button>
    </form>
  );
}

export function DeleteButton({
  action,
  item,
  onDeleted,
}: {
  action: () => Promise<ActionResult>;
  item: string;
  onDeleted?: string;
}) {
  const t = useTranslations("admin.common");
  const toast = useToast();
  const router = useRouter();
  const [pending, setPending] = useState(false);

  return (
    <button
      className={dangerClass}
      type="button"
      disabled={pending}
      onClick={async () => {
        if (!window.confirm(t("confirmDelete", { item }))) return;
        setPending(true);
        try {
          const result = await action();
          toast(result.ok ? t("deleted") : result.error, !result.ok);
          if (result.ok) {
            if (onDeleted) router.push(onDeleted);
            router.refresh();
          }
        } finally {
          setPending(false);
        }
      }}
    >
      <Trash2 size={15} aria-hidden />
      {pending ? t("deleting") : t("deleteItem", { item })}
    </button>
  );
}

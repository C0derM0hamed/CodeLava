"use client";

import { ImagePlus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import Image from "next/image";
import { useId, useRef, useState } from "react";
import { SortableList } from "./ui/sortable";
import { buttonClass, inputClass, primaryClass } from "./ui/styles";

export type MediaOption = { id: string; url: string; name: string; kind: string; folder: string };

export function MediaThumbnail({ asset, className = "h-12 w-16" }: { asset: MediaOption; className?: string }) {
  return (
    <div
      className={`relative grid shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-surface-3 ${className}`}
    >
      {asset.kind === "image" ? (
        <Image src={asset.url} alt="" fill unoptimized className="object-cover" />
      ) : (
        <span className="font-mono text-xs uppercase text-muted">{asset.kind}</span>
      )}
    </div>
  );
}

export function MediaPicker({
  label,
  assets,
  selected,
  onChange,
  multiple = false,
  reorderable = true,
  kind,
}: {
  label: string;
  assets: MediaOption[];
  selected: string[];
  onChange: (ids: string[]) => void;
  multiple?: boolean;
  reorderable?: boolean;
  kind?: string;
}) {
  const t = useTranslations("admin.media");
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const [query, search] = useState("");
  const [folder, setFolder] = useState("");
  const available = assets.filter((asset) => !kind || asset.kind === kind);
  const folders = [...new Set(available.map((asset) => asset.folder))].sort();
  const matches = available.filter(
    (asset) =>
      (!folder || asset.folder === folder) &&
      asset.name.toLowerCase().includes(query.toLowerCase().trim()),
  );
  const byId = new Map(assets.map((asset) => [asset.id, asset]));
  const selectedItems = selected.map((id) => ({ id, label: byId.get(id)?.name ?? id }));

  function renderItem(id: string) {
    const asset = byId.get(id);
    return (
      <div className="flex min-w-0 items-center gap-2.5 rounded-xl border border-line-strong bg-surface-2 p-2 text-sm">
        {asset && <MediaThumbnail asset={asset} />}
        <span className="min-w-0 flex-1 truncate text-text">{asset?.name ?? t("unavailableAsset")}</span>
        <button
          className={`${buttonClass} size-9 shrink-0 rounded-lg p-0!`}
          type="button"
          onClick={() => onChange(selected.filter((item) => item !== id))}
          aria-label={t("removeAsset", { name: asset?.name ?? t("deleteAssetItem") })}
        >
          <X size={15} />
        </button>
      </div>
    );
  }

  return (
    <div className="grid gap-2.5">
      {selected.length > 0 &&
        (multiple && reorderable ? (
          <SortableList items={selectedItems} onChange={onChange}>
            {(item) => renderItem(item.id)}
          </SortableList>
        ) : (
          selected.map((id) => <div key={id}>{renderItem(id)}</div>)
        ))}

      <button
        type="button"
        className={`${buttonClass} justify-self-start`}
        onClick={() => {
          search("");
          setFolder("");
          ref.current?.showModal();
        }}
      >
        <ImagePlus size={16} aria-hidden />
        {t("choose", { label })}
      </button>

      <dialog
        ref={ref}
        aria-labelledby={titleId}
        className="fixed inset-0 m-auto max-h-[85dvh] w-[min(48rem,calc(100%-2rem))] overflow-y-auto rounded-2xl border border-line-strong bg-surface p-5 text-text shadow-pop backdrop:bg-black/45 backdrop:backdrop-blur-xs sm:p-6"
      >
        <div className="flex items-center justify-between gap-3 border-b border-line pb-4">
          <h2 id={titleId} className="font-display text-xl font-semibold text-text">
            {t("choose", { label })}
          </h2>
          <button
            className={`${buttonClass} size-9 rounded-lg p-0!`}
            type="button"
            onClick={() => ref.current?.close()}
            aria-label={t("closePicker")}
          >
            <X size={16} />
          </button>
        </div>

        <div className="my-4 grid gap-2.5 sm:grid-cols-[1fr_12rem]">
          <input
            className={inputClass}
            type="search"
            aria-label={t("searchAssets")}
            value={query}
            onChange={(event) => search(event.target.value)}
          />
          <select
            className={inputClass}
            aria-label={t("assetFolder")}
            value={folder}
            onChange={(event) => setFolder(event.target.value)}
          >
            <option value="">{t("allFolders")}</option>
            {folders.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </div>

        {matches.length ? (
          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            {matches.map((asset) => {
              const isSelected = selected.includes(asset.id);
              return (
                <button
                  key={asset.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    onChange(
                      multiple
                        ? isSelected
                          ? selected.filter((id) => id !== asset.id)
                          : [...selected, asset.id]
                        : [asset.id],
                    );
                    if (!multiple) ref.current?.close();
                  }}
                  className={`min-w-0 rounded-xl border p-2 text-start text-sm transition-all ${
                    isSelected
                      ? "border-lava-500 bg-orange-50 text-text ring-1 ring-lava-500/30"
                      : "border-line-strong bg-surface-2 text-text hover:border-line-lava-strong hover:bg-surface"
                  }`}
                >
                  <MediaThumbnail asset={asset} className="aspect-video w-full" />
                  <span className="mt-1.5 block truncate text-xs font-medium">{asset.name}</span>
                </button>
              );
            })}
          </div>
        ) : (
          <p className="py-6 text-center text-sm text-muted">{t("noMatchingPicker")}</p>
        )}

        {multiple && (
          <div className="mt-5 flex justify-end border-t border-line pt-4">
            <button type="button" className={primaryClass} onClick={() => ref.current?.close()}>
              {t("doneCount", { count: selected.length })}
            </button>
          </div>
        )}
      </dialog>
    </div>
  );
}

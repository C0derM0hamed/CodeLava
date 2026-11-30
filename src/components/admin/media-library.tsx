"use client";

import { ChevronDown, Image as ImageIcon, Search, Upload } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRouter } from "next/navigation";
import { useRef, useState } from "react";
import { deleteMedia, updateMedia } from "@/server/storage/admin";
import { MediaThumbnail, type MediaOption } from "./media-picker";
import { useToast } from "./ui/feedback";
import { Empty, Label } from "./ui/frame";
import { DeleteButton, MutationForm } from "./ui/mutation-form";
import { buttonClass, inputClass, paneClass } from "./ui/styles";

type Asset = MediaOption & {
  alt: { en: string; ar: string };
  width: number | null;
  height: number | null;
  size: number;
};
type UploadJob = { id: string; name: string; progress: number; error?: string };

function uploadFile(
  file: File,
  folder: string,
  onProgress: (progress: number) => void,
  errors: { interrupted: string; failed: string },
) {
  return new Promise<void>((resolve, reject) => {
    const request = new XMLHttpRequest();
    request.open("POST", "/api/admin/media");
    request.responseType = "json";
    request.upload.onprogress = (event) => {
      if (event.lengthComputable) onProgress(Math.min(99, Math.round((event.loaded / event.total) * 100)));
    };
    request.onerror = () => reject(new Error(errors.interrupted));
    request.onload = () =>
      request.status === 201 ? resolve() : reject(new Error(request.response?.error ?? errors.failed));
    const data = new FormData();
    data.set("file", file);
    data.set("folder", folder);
    request.send(data);
  });
}

export function MediaLibrary({
  assets,
  canWrite,
  canDelete,
}: {
  assets: Asset[];
  canWrite: boolean;
  canDelete: boolean;
}) {
  const t = useTranslations("admin");
  const [query, setQuery] = useState("");
  const [folder, setFolder] = useState("");
  const [target, setTarget] = useState("general");
  const [jobs, setJobs] = useState<UploadJob[]>([]);
  const [dragging, setDragging] = useState(false);
  const [pending, setPending] = useState(false);
  const busy = useRef(false);
  const toast = useToast();
  const router = useRouter();
  const folders = [...new Set(assets.map((item) => item.folder))].sort();
  const matches = assets.filter(
    (item) =>
      (!folder || folder === item.folder) &&
      [item.name, item.alt.en, item.alt.ar].some((value) =>
        value.toLowerCase().includes(query.trim().toLowerCase()),
      ),
  );

  async function upload(files: FileList | File[]) {
    if (!canWrite || busy.current || !files.length) return;
    busy.current = true;
    setPending(true);
    const incoming = Array.from(files).map((file) => ({ file, id: crypto.randomUUID() }));
    setJobs(incoming.map(({ file, id }) => ({ id, name: file.name, progress: 0 })));
    let success = 0;
    try {
      for (const { file, id } of incoming) {
        try {
          await uploadFile(
            file,
            target,
            (progress) =>
              setJobs((items) => items.map((item) => (item.id === id ? { ...item, progress } : item))),
            {
              interrupted: t("media.connectionInterrupted"),
              failed: t("media.uploadFailed"),
            },
          );
          setJobs((items) => items.map((item) => (item.id === id ? { ...item, progress: 100 } : item)));
          success++;
        } catch (error) {
          setJobs((items) =>
            items.map((item) =>
              item.id === id
                ? { ...item, error: error instanceof Error ? error.message : t("media.uploadFailed") }
                : item,
            ),
          );
        }
      }
      if (success) {
        toast(t("media.uploadedToast", { count: success }));
        router.refresh();
      }
    } finally {
      busy.current = false;
      setPending(false);
    }
  }

  return (
    <div className="grid gap-5">
      {canWrite && (
        <section className={`${paneClass} grid gap-4`} aria-label={t("media.uploadAria")}>
          <div className="grid gap-4 sm:grid-cols-[1fr_14rem] sm:items-end">
            <label
              className={`group flex min-h-32 cursor-pointer flex-col items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-5 text-center text-sm transition-all focus-within:ring-2 focus-within:ring-lava-400/70 ${
                dragging
                  ? "border-lava-400 bg-accent-soft shadow-lava"
                  : "border-line-strong bg-obsidian-900/70 hover:border-line-lava hover:bg-obsidian-900"
              }`}
              onDragOver={(event) => {
                event.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(event) => {
                event.preventDefault();
                setDragging(false);
                void upload(event.dataTransfer.files);
              }}
            >
              <span className="flex size-10 items-center justify-center rounded-xl border border-lava-500/30 bg-lava-500/12 text-lava-400 transition-transform group-hover:scale-105">
                <Upload size={19} aria-hidden />
              </span>
              <span className="font-medium text-ash-50">{t("media.dropPrompt")}</span>
              <span className="text-xs text-muted">{t("media.formatsHint")}</span>
              <input
                type="file"
                multiple
                disabled={pending}
                aria-label={t("media.uploadFilesAria")}
                className="sr-only"
                accept=".jpg,.jpeg,.png,.webp,.avif,.pdf,.mp4,.webm"
                onChange={(event) => {
                  if (event.target.files) void upload(event.target.files);
                  event.target.value = "";
                }}
              />
            </label>
            <Label title={t("media.uploadFolder")}>
              <input
                className={inputClass}
                list="media-folders"
                maxLength={96}
                value={target}
                disabled={pending}
                onChange={(event) => setTarget(event.target.value)}
              />
            </Label>
            <datalist id="media-folders">
              {folders.map((item) => (
                <option key={item} value={item} />
              ))}
            </datalist>
          </div>

          {jobs.length > 0 && (
            <ul aria-label={t("media.uploadProgressAria")} className="grid gap-2 text-sm">
              {jobs.map((job) => (
                <li
                  key={job.id}
                  className="flex flex-wrap items-center gap-3 rounded-xl border border-line bg-obsidian-900/75 px-3.5 py-2"
                >
                  <span className="max-w-[20rem] truncate font-medium text-ash-50">{job.name}</span>
                  {job.error ? (
                    <span role="status" className="text-xs text-red-400">
                      {job.error}
                    </span>
                  ) : (
                    <>
                      <progress
                        aria-label={t("media.uploadProgressFor", { name: job.name })}
                        className="h-2 flex-1 accent-lava-500"
                        value={job.progress}
                        max={100}
                      />
                      <span className="font-mono text-xs text-muted">
                        {job.progress === 100 ? t("media.uploaded") : `${job.progress}%`}
                      </span>
                    </>
                  )}
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      <div className={`${paneClass} grid gap-3 sm:grid-cols-[minmax(0,1fr)_15rem]`}>
        <Label title={t("common.search")}>
          <div className="relative">
            <Search
              size={15}
              className="pointer-events-none absolute start-3 top-1/2 -translate-y-1/2 text-faint"
              aria-hidden
            />
            <input
              className={`${inputClass} ps-9`}
              value={query}
              type="search"
              onChange={(event) => setQuery(event.target.value)}
            />
          </div>
        </Label>
        <Label title={t("media.folder")}>
          <select className={inputClass} value={folder} onChange={(event) => setFolder(event.target.value)}>
            <option value="">{t("media.allFolders")}</option>
            {folders.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </select>
        </Label>
      </div>

      {matches.length ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
          {matches.map((asset) => (
            <article key={asset.id} className={`${paneClass} flex min-w-0 flex-col gap-3 p-4!`}>
              <MediaThumbnail asset={asset} className="aspect-[5/3] w-full rounded-xl border border-line" />
              <div className="min-w-0 space-y-1">
                <h2 className="break-all text-sm font-semibold text-ash-50">
                  <a href={asset.url} target="_blank" rel="noreferrer" className="hover:text-lava-300">
                    {asset.name}
                  </a>
                </h2>
                <p className="font-mono text-xs text-muted" dir="ltr">
                  {asset.folder} · {Math.max(1, Math.round(asset.size / 1024))} KB
                  {asset.width && asset.height ? ` · ${asset.width} × ${asset.height}` : ""}
                </p>
              </div>
              <div className="mt-auto grid gap-2 pt-1">
                {canWrite && (
                  <details className="group">
                    <summary className={`${buttonClass} w-full cursor-pointer justify-between`}>
                      <span>{t("media.editMetadata")}</span>
                      <ChevronDown
                        size={15}
                        className="text-muted transition-transform group-open:rotate-180"
                        aria-hidden
                      />
                    </summary>
                    <div className="mt-3 rounded-xl border border-line bg-obsidian-900/75 p-3.5">
                      <MutationForm
                        success={t("media.mediaUpdated")}
                        action={(form) =>
                          updateMedia({
                            id: asset.id,
                            alt: { en: form.get("en"), ar: form.get("ar") },
                            folder: form.get("folder"),
                          })
                        }
                      >
                        <Label title={t("media.altEn")}>
                          <input
                            name="en"
                            dir="ltr"
                            defaultValue={asset.alt.en}
                            className={inputClass}
                            maxLength={500}
                          />
                        </Label>
                        <Label title={t("media.altAr")}>
                          <input
                            name="ar"
                            lang="ar"
                            dir="rtl"
                            defaultValue={asset.alt.ar}
                            className={inputClass}
                            maxLength={500}
                          />
                        </Label>
                        <Label title={t("media.folderName")}>
                          <input
                            name="folder"
                            defaultValue={asset.folder}
                            className={inputClass}
                            maxLength={96}
                            required
                          />
                        </Label>
                      </MutationForm>
                    </div>
                  </details>
                )}
                {canDelete && (
                  <DeleteButton item={t("media.deleteAssetItem")} action={() => deleteMedia(asset.id)} />
                )}
              </div>
            </article>
          ))}
        </div>
      ) : (
        <Empty icon={<ImageIcon size={20} aria-hidden />}>
          {query || folder ? t("media.emptyFiltered") : t("media.emptyInitial")}
        </Empty>
      )}
    </div>
  );
}

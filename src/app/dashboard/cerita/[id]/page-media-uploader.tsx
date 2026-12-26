"use client";

import {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useMemo,
  useRef,
  useState,
  useTransition,
} from "react";
import { deleteMedia, uploadMedia } from "@/server/actions/media";
import { compressImage, uploadImageErrorMessage } from "@/lib/image-compress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export type PageMediaItem = {
  id: string;
  kind: string;
  mimeType: string;
  altText: string | null;
  sortOrder: number;
  studentId: string | null;
  student: { id: string; displayName: string } | null;
};

export type StudentOption = { id: string; displayName: string };

export type UploadedMediaPayload = {
  id: string;
  kind: string;
  mimeType: string;
  altText: string | null;
  sortOrder: number;
  studentId: string | null;
};

export type PageMediaUploaderHandle = {
  /**
   * Unggah file gambar umum pending.
   * No-op jika kosong. Mengembalikan daftar media halaman terbaru.
   */
  uploadPending: () => Promise<
    | { error: string; media?: undefined }
    | {
        error: null;
        uploaded: UploadedMediaPayload[];
        media: PageMediaItem[];
      }
  >;
};

async function fetchSignedMediaUrl(mediaId: string): Promise<string> {
  const res = await fetch(`/api/media/${mediaId}`, {
    credentials: "same-origin",
    cache: "no-store",
  });
  const body = (await res.json()) as { url?: string; error?: string };
  if (!res.ok || !body.url) {
    throw new Error(body.error ?? "Gagal memuat pratinjau");
  }
  return body.url;
}

function MediaPreview({
  item,
  compact,
  localSrc,
}: {
  item?: PageMediaItem | null;
  compact?: boolean;
  localSrc?: string | null;
}) {
  const [url, setUrl] = useState<string | null>(localSrc ?? null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (localSrc) {
      setUrl(localSrc);
      setError(null);
      return;
    }

    if (!item?.id) {
      setUrl(null);
      return;
    }

    let cancelled = false;
    setError(null);
    void fetchSignedMediaUrl(item.id)
      .then((fresh) => {
        if (!cancelled) setUrl(fresh);
      })
      .catch(() => {
        if (!cancelled) setError("Gagal memuat pratinjau");
      });
    return () => {
      cancelled = true;
    };
  }, [item?.id, localSrc]);

  if (error) {
    return (
      <p className="text-xs text-[var(--danger,#9b2c2c)]" role="status">
        {error}
      </p>
    );
  }
  if (!url) {
    return (
      <p className="text-xs text-[var(--cermin-muted,#5c6b73)]" role="status">
        Memuat…
      </p>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={url}
      alt={item?.altText ?? ""}
      className={
        compact
          ? "h-full w-full object-cover"
          : "max-h-48 w-full rounded-lg object-contain"
      }
      onError={() => {
        if (!item?.id) {
          setError("Gagal memuat pratinjau");
          return;
        }
        void fetchSignedMediaUrl(item.id)
          .then((fresh) => {
            setUrl(fresh);
            setError(null);
          })
          .catch(() => setError("Gagal memuat pratinjau"));
      }}
    />
  );
}

function storyImageInputId(pageId: string) {
  return `file-story-image-${pageId}`;
}

async function uploadSharedImage(opts: {
  storyId: string;
  pageId: string;
  rawFile: File;
  altText: string;
}): Promise<
  | { ok: true; data: UploadedMediaPayload }
  | { ok: false; error: string }
> {
  if (!opts.altText.trim()) {
    return { ok: false, error: "Teks alternatif wajib diisi untuk gambar" };
  }

  try {
    const file = await compressImage(opts.rawFile);
    const formData = new FormData();
    formData.set("file", file);
    formData.set("storyId", opts.storyId);
    formData.set("pageId", opts.pageId);
    formData.set("kind", "IMAGE");
    formData.set("altText", opts.altText.trim());

    const result = await uploadMedia(formData);
    if (!result.ok) return { ok: false, error: result.error };
    return { ok: true, data: result.data };
  } catch (error) {
    return { ok: false, error: uploadImageErrorMessage(error) };
  }
}

function toMediaItem(data: UploadedMediaPayload): PageMediaItem {
  return {
    id: data.id,
    kind: data.kind,
    mimeType: data.mimeType,
    altText: data.altText,
    sortOrder: data.sortOrder,
    studentId: data.studentId,
    student: null,
  };
}

export const PageMediaUploader = forwardRef<
  PageMediaUploaderHandle,
  {
    storyId: string;
    pageId: string;
    media: PageMediaItem[];
    readOnly: boolean;
    onMediaChange?: (media: PageMediaItem[]) => void;
  }
>(function PageMediaUploader(
  { storyId, pageId, media, readOnly, onMediaChange },
  ref,
) {
  const [imageAlt, setImageAlt] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string | null>(null);
  const [imageFileName, setImageFileName] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const mediaRef = useRef(media);
  const imageAltRef = useRef(imageAlt);
  const imageFileRef = useRef(imageFile);
  mediaRef.current = media;
  imageAltRef.current = imageAlt;
  imageFileRef.current = imageFile;

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- revoke on unmount only
  }, []);

  const storyImages = useMemo(
    () => media.filter((m) => m.studentId == null && m.kind === "IMAGE"),
    [media],
  );

  useImperativeHandle(ref, () => ({
    async uploadPending() {
      setError(null);
      const uploaded: UploadedMediaPayload[] = [];
      let workingMedia = [...mediaRef.current];
      const file = imageFileRef.current;
      if (!file) {
        return { error: null, uploaded, media: workingMedia };
      }

      const result = await uploadSharedImage({
        storyId,
        pageId,
        rawFile: file,
        altText: imageAltRef.current,
      });
      if (!result.ok) {
        setError(result.error);
        onMediaChange?.(workingMedia);
        return { error: result.error };
      }

      uploaded.push(result.data);
      workingMedia = [...workingMedia, toMediaItem(result.data)];
      const input = document.getElementById(storyImageInputId(pageId));
      if (input instanceof HTMLInputElement) input.value = "";
      setImageAlt("");
      setImageFileName("");
      setImageFile(null);
      setImagePreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
      onMediaChange?.(workingMedia);
      return { error: null, uploaded, media: workingMedia };
    },
  }));

  function handleDelete(mediaId: string) {
    if (!window.confirm("Hapus gambar ini dari halaman cerita?")) {
      return;
    }
    setError(null);
    setDeletingId(mediaId);
    startTransition(async () => {
      try {
        const res = await deleteMedia(mediaId);
        if (!res.ok) {
          setError(res.error);
        } else {
          onMediaChange?.(media.filter((m) => m.id !== mediaId));
        }
      } finally {
        setDeletingId(null);
      }
    });
  }

  function onStoryImageFileChange(file: File | null) {
    setImagePreviewUrl((prev) => {
      if (prev) URL.revokeObjectURL(prev);
      return file ? URL.createObjectURL(file) : null;
    });
    setImageFile(file);
    setImageFileName(file?.name ?? "");
  }

  return (
    <div className="flex flex-col gap-3">
      <div>
        <h3
          id={`story-img-h-${pageId}`}
          className="text-sm font-semibold text-[var(--text,#1f2933)]"
        >
          Gambar cerita
        </h3>
        <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
          Tampil di sisi kiri child mode; teks halaman di kanan. Boleh lebih
          dari satu.
        </p>
      </div>

      {storyImages.length === 0 ? (
        <p className="rounded-lg border border-dashed border-[var(--border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-3 py-4 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Belum ada gambar.
        </p>
      ) : (
        <ul className="flex flex-col gap-3">
          {storyImages.map((item) => (
            <li
              key={item.id}
              className="cermin-hover-card flex flex-col gap-2 rounded-xl border border-[var(--border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-3 sm:p-4"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge variant="secondary">Gambar</Badge>
                  {item.altText ? (
                    <span className="text-xs text-[var(--cermin-muted,#5c6b73)]">
                      {item.altText}
                    </span>
                  ) : null}
                </div>
                {!readOnly ? (
                  <Button
                    type="button"
                    variant="outline"
                    className="min-h-11 border-red-200 text-[var(--danger,#9b2c2c)] hover:bg-red-50"
                    disabled={pending || deletingId === item.id}
                    onClick={() => handleDelete(item.id)}
                  >
                    {deletingId === item.id ? "Menghapus…" : "Hapus"}
                  </Button>
                ) : null}
              </div>
              <MediaPreview item={item} />
            </li>
          ))}
        </ul>
      )}

      {!readOnly ? (
        <div className="flex flex-col gap-3 rounded-xl border border-dashed border-[var(--border,#d9e2ec)] bg-[var(--bg,#f7f4ef)]/80 p-3 sm:p-4">
          <p className="text-sm font-medium text-[var(--text,#1f2933)]">
            Tambah gambar
          </p>
          <div className="flex flex-col gap-2">
            <Label htmlFor={storyImageInputId(pageId)}>File gambar</Label>
            <Input
              id={storyImageInputId(pageId)}
              type="file"
              disabled={pending}
              accept="image/jpeg,image/png,image/webp"
              onChange={(e) => {
                const file = e.target.files?.[0] ?? null;
                e.target.value = "";
                onStoryImageFileChange(file);
              }}
            />
            <p className="text-xs text-[var(--cermin-muted,#5c6b73)]">
              JPEG/PNG/WebP — dikompres otomatis, maks. 5 MB
            </p>
            {imagePreviewUrl ? (
              <div className="overflow-hidden rounded-lg border border-[var(--border,#d9e2ec)] bg-white p-2">
                <MediaPreview localSrc={imagePreviewUrl} />
              </div>
            ) : null}
            {imageFileName ? (
              <p className="text-xs text-[var(--cermin-accent,#3d7c6b)]">
                Siap diunggah: {imageFileName}
              </p>
            ) : null}
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor={`story-img-alt-${pageId}`}>Teks alternatif</Label>
            <Input
              id={`story-img-alt-${pageId}`}
              value={imageAlt}
              onChange={(e) => setImageAlt(e.target.value)}
              disabled={pending}
              placeholder="Wajib jika mengunggah gambar"
            />
          </div>
        </div>
      ) : null}

      {error ? (
        <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
});

PageMediaUploader.displayName = "PageMediaUploader";

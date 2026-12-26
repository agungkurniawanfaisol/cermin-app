/**
 * Kompres gambar di browser sebelum Server Action.
 * Sisi panjang 1280px, WebP, lalu JPEG. Hasil gambar tidak lebih dari 1,5 MB.
 */

export interface CompressImageOptions {
  maxDimension?: number;
  quality?: number;
  format?: "image/webp" | "image/jpeg";
}

const MAX_OUTPUT_BYTES = Math.floor(1.5 * 1024 * 1024);
const UNREADABLE = "Gambar tidak bisa dibaca. Pilih JPEG, PNG, atau WebP.";
const STILL_LARGE = "Gambar masih terlalu besar setelah dikompres.";

export function uploadImageErrorMessage(error: unknown): string {
  if (error instanceof Error && error.message) return error.message;
  return "Gagal mengunggah gambar. Coba lagi.";
}

function loadImage(file: File): Promise<HTMLImageElement> {
  const { promise, resolve, reject } = Promise.withResolvers<HTMLImageElement>();
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    resolve(img);
  };
  img.onerror = () => {
    URL.revokeObjectURL(url);
    reject(new Error(UNREADABLE));
  };
  img.src = url;
  return promise;
}

function qualitySteps(start: number): number[] {
  const steps = [start, 0.6, 0.45].filter((q) => q <= start + 1e-9);
  return [...new Set(steps.map((q) => Math.round(q * 100) / 100))];
}

function toBlob(
  canvas: HTMLCanvasElement,
  type: string,
  quality: number,
): Promise<Blob | null> {
  const { promise, resolve } = Promise.withResolvers<Blob | null>();
  canvas.toBlob((blob) => resolve(blob), type, quality);
  return promise;
}

/**
 * Gambar di-decode lalu dikecilkan. Bukan gambar (audio) dikembalikan apa adanya.
 * Decode gagal atau hasil tetap di atas 1,5 MB: throw, jangan kirim file asli.
 */
export async function compressImage(
  file: File,
  options: CompressImageOptions = {},
): Promise<File> {
  if (typeof window === "undefined" || !file || !file.type.startsWith("image/")) {
    return file;
  }

  const maxDimension = options.maxDimension ?? 1280;
  const format = options.format ?? "image/webp";
  const steps = qualitySteps(options.quality ?? 0.8);

  const img = await loadImage(file);
  const naturalWidth = img.naturalWidth || img.width;
  const naturalHeight = img.naturalHeight || img.height;
  if (!naturalWidth || !naturalHeight) {
    throw new Error(UNREADABLE);
  }

  const canvas = document.createElement("canvas");
  try {
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error(UNREADABLE);

    const longEdge = Math.max(naturalWidth, naturalHeight);
    const firstEdge = Math.min(maxDimension, longEdge);
    const smallerEdge = Math.max(1, Math.round(firstEdge * 0.7));
    const edges = smallerEdge < firstEdge ? [firstEdge, smallerEdge] : [firstEdge];

    let best: { blob: Blob; mime: string; ext: string } | null = null;

    for (const edge of edges) {
      const scale = longEdge > edge ? edge / longEdge : 1;
      const width = Math.max(1, Math.round(naturalWidth * scale));
      const height = Math.max(1, Math.round(naturalHeight * scale));
      canvas.width = width;
      canvas.height = height;
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(img, 0, 0, width, height);

      for (const quality of steps) {
        let blob = await toBlob(canvas, format, quality);
        let mime: string = format;
        let ext = format === "image/webp" ? "webp" : "jpg";
        if (!blob && format === "image/webp") {
          blob = await toBlob(canvas, "image/jpeg", quality);
          mime = "image/jpeg";
          ext = "jpg";
        }
        if (!blob) continue;
        if (
          blob.size >= file.size &&
          scale === 1 &&
          file.type === mime &&
          file.size <= MAX_OUTPUT_BYTES
        ) {
          return file;
        }
        if (!best || blob.size < best.blob.size) {
          best = { blob, mime, ext };
        }
        if (blob.size <= MAX_OUTPUT_BYTES) {
          const baseName = file.name.replace(/\.[^.]+$/, "") || "foto-cerita";
          return new File([blob], `${baseName}.${ext}`, {
            type: mime,
            lastModified: Date.now(),
          });
        }
      }
      if (best && best.blob.size <= MAX_OUTPUT_BYTES) break;
    }

    if (!best) throw new Error(UNREADABLE);
    if (best.blob.size > MAX_OUTPUT_BYTES) throw new Error(STILL_LARGE);

    const baseName = file.name.replace(/\.[^.]+$/, "") || "foto-cerita";
    return new File([best.blob], `${baseName}.${best.ext}`, {
      type: best.mime,
      lastModified: Date.now(),
    });
  } finally {
    canvas.width = 0;
    canvas.height = 0;
  }
}

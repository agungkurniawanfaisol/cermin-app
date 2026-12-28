import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  batchGetCachedSignedUrls,
  batchSetCachedSignedUrls,
} from "@/lib/signed-url-cache";

const DEFAULT_BUCKET = "cermin-media";
const DEFAULT_TTL_SECONDS = 300;

export type SignMediaInput = {
  id: string;
  storageKey: string;
  storageBucket?: string | null;
};

export type SignMediaDisplay = {
  width: number;
  quality: number;
};

type StorageSigner = {
  createSignedUrls: (
    paths: string[],
    expiresIn: number,
    options?: {
      transform?: { width: number; quality: number; resize: "contain" };
    },
  ) => Promise<{
    data: Array<{ signedUrl?: string } | null> | null;
    error: { message?: string } | null;
  }>;
};

function cacheKeyFor(storageKey: string, display?: SignMediaDisplay): string {
  return display ? `${storageKey}#w${display.width}` : storageKey;
}

async function createUrls(
  bucket: string,
  paths: string[],
  ttlSeconds: number,
  display?: SignMediaDisplay,
): Promise<Array<{ signedUrl?: string } | null> | null> {
  const supabase = getSupabaseAdmin();
  const signer = supabase.storage.from(bucket) as unknown as StorageSigner;
  try {
    const transformed = display
      ? await signer.createSignedUrls(paths, ttlSeconds, {
          transform: {
            width: display.width,
            quality: display.quality,
            resize: "contain",
          },
        })
      : await signer.createSignedUrls(paths, ttlSeconds);
    const gotUrl = transformed.data?.some((row) => row?.signedUrl);
    if (!display || (gotUrl && !transformed.error)) {
      return transformed.error ? null : transformed.data;
    }
  } catch {
    if (!display) return null;
  }
  const original = await signer.createSignedUrls(paths, ttlSeconds);
  return original.error ? null : original.data;
}

/** Satu batch createSignedUrls per bucket. Cache memori memakai TTL yang sama. */
export async function signMediaUrls(
  items: SignMediaInput[],
  ttlSeconds = DEFAULT_TTL_SECONDS,
  display?: SignMediaDisplay,
): Promise<Map<string, string>> {
  const signed = new Map<string, string>();
  const byBucket = new Map<
    string,
    Map<string, { cacheKey: string; ids: string[] }>
  >();

  for (const item of items) {
    if (!item.storageKey) continue;
    const bucket = item.storageBucket || DEFAULT_BUCKET;
    const keys = byBucket.get(bucket) ?? new Map();
    const existing = keys.get(item.storageKey) ?? {
      cacheKey: cacheKeyFor(item.storageKey, display),
      ids: [],
    };
    existing.ids.push(item.id);
    keys.set(item.storageKey, existing);
    byBucket.set(bucket, keys);
  }

  await Promise.all(
    Array.from(byBucket.entries()).map(async ([bucket, keys]) => {
      const entries = Array.from(keys.entries()).map(([storageKey, row]) => ({
        storageKey,
        cacheKey: row.cacheKey,
        ids: row.ids,
      }));
      const { hits, misses } = batchGetCachedSignedUrls(
        bucket,
        entries.map((entry) => entry.cacheKey),
      );
      for (const entry of entries) {
        const url = hits.get(entry.cacheKey);
        if (!url) continue;
        for (const id of entry.ids) signed.set(id, url);
      }
      const missing = entries.filter((entry) => misses.includes(entry.cacheKey));
      if (missing.length === 0) return;

      try {
        const data = await createUrls(
          bucket,
          missing.map((entry) => entry.storageKey),
          ttlSeconds,
          display,
        );
        if (!data) return;
        const toCache: Array<{ key: string; url: string }> = [];
        for (let i = 0; i < data.length; i++) {
          const url = data[i]?.signedUrl;
          const entry = missing[i];
          if (!url || !entry) continue;
          for (const id of entry.ids) signed.set(id, url);
          toCache.push({ key: entry.cacheKey, url });
        }
        if (toCache.length > 0) {
          batchSetCachedSignedUrls(bucket, toCache, ttlSeconds);
        }
      } catch {
        // URL tetap null. Klien boleh fallback /api/media/[id].
      }
    }),
  );

  return signed;
}

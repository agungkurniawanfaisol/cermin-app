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

/** Satu batch createSignedUrls per bucket. Cache memori memakai TTL yang sama. */
export async function signMediaUrls(
  items: SignMediaInput[],
  ttlSeconds = DEFAULT_TTL_SECONDS,
): Promise<Map<string, string>> {
  const signed = new Map<string, string>();
  const byBucket = new Map<string, Map<string, string[]>>();

  for (const item of items) {
    if (!item.storageKey) continue;
    const bucket = item.storageBucket || DEFAULT_BUCKET;
    const keys = byBucket.get(bucket) ?? new Map<string, string[]>();
    const ids = keys.get(item.storageKey) ?? [];
    ids.push(item.id);
    keys.set(item.storageKey, ids);
    byBucket.set(bucket, keys);
  }

  await Promise.all(
    Array.from(byBucket.entries()).map(async ([bucket, keys]) => {
      const keyList = Array.from(keys.keys());
      const { hits, misses } = batchGetCachedSignedUrls(bucket, keyList);
      for (const [key, url] of hits.entries()) {
        for (const id of keys.get(key) ?? []) signed.set(id, url);
      }
      if (misses.length === 0) return;

      try {
        const supabase = getSupabaseAdmin();
        const { data, error } = await supabase.storage
          .from(bucket)
          .createSignedUrls(misses, ttlSeconds);
        if (error || !data) return;
        const toCache: Array<{ key: string; url: string }> = [];
        for (let i = 0; i < data.length; i++) {
          const res = data[i] as { signedUrl?: string; path?: string } | null;
          if (!res?.signedUrl) continue;
          const key = res.path ?? misses[i];
          if (!key) continue;
          for (const id of keys.get(key) ?? []) signed.set(id, res.signedUrl);
          toCache.push({ key, url: res.signedUrl });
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

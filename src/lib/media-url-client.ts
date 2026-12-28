const CLIENT_TTL_MS = 240_000;

type Entry = { url: string; expiresAt: number };

const memory = new Map<string, Entry>();
const inflight = new Map<string, Promise<string>>();

function cacheKey(id: string, width?: number): string {
  return width ? `${id}#w${width}` : id;
}

export function rememberMediaUrl(id: string, url: string, width?: number): void {
  memory.set(cacheKey(id, width), { url, expiresAt: Date.now() + CLIENT_TTL_MS });
}

export function peekMediaUrl(id: string, width?: number): string | null {
  const hit = memory.get(cacheKey(id, width));
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    memory.delete(cacheKey(id, width));
    return null;
  }
  return hit.url;
}

export function loadMediaUrl(
  id: string,
  options?: { fresh?: boolean; width?: number },
): Promise<string> {
  const key = cacheKey(id, options?.width);
  if (!options?.fresh) {
    const cached = peekMediaUrl(id, options?.width);
    if (cached) return Promise.resolve(cached);
    const pending = inflight.get(key);
    if (pending) return pending;
  } else {
    memory.delete(key);
  }

  const query = options?.width ? `?w=${options.width}` : "";
  const promise = fetch(`/api/media/${id}${query}`, { credentials: "same-origin" })
    .then(async (res) => {
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        throw new Error(body.error ?? "Gagal memuat media");
      }
      rememberMediaUrl(id, body.url, options?.width);
      return body.url;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, promise);
  return promise;
}

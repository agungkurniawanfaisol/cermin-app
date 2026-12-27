const CLIENT_TTL_MS = 240_000;

type Entry = { url: string; expiresAt: number };

const memory = new Map<string, Entry>();
const inflight = new Map<string, Promise<string>>();

export function rememberMediaUrl(id: string, url: string): void {
  memory.set(id, { url, expiresAt: Date.now() + CLIENT_TTL_MS });
}

export function peekMediaUrl(id: string): string | null {
  const hit = memory.get(id);
  if (!hit) return null;
  if (hit.expiresAt <= Date.now()) {
    memory.delete(id);
    return null;
  }
  return hit.url;
}

export function loadMediaUrl(
  id: string,
  options?: { fresh?: boolean },
): Promise<string> {
  if (!options?.fresh) {
    const cached = peekMediaUrl(id);
    if (cached) return Promise.resolve(cached);
    const pending = inflight.get(id);
    if (pending) return pending;
  } else {
    memory.delete(id);
  }

  const promise = fetch(`/api/media/${id}`, { credentials: "same-origin" })
    .then(async (res) => {
      const body = (await res.json()) as { url?: string; error?: string };
      if (!res.ok || !body.url) {
        throw new Error(body.error ?? "Gagal memuat media");
      }
      rememberMediaUrl(id, body.url);
      return body.url;
    })
    .finally(() => {
      inflight.delete(id);
    });

  inflight.set(id, promise);
  return promise;
}

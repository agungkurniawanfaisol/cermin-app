"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import type { SessionDomainCard } from "@/server/actions/sessions";
import { Button } from "@/components/ui/button";
import {
  loadMediaUrl,
  peekMediaUrl,
  rememberMediaUrl,
} from "@/lib/media-url-client";

type Props = {
  sessionId: string;
  domains: SessionDomainCard[];
  allComplete: boolean;
  onGoPosttest: () => void;
};

function DomainCover({
  coverMediaId,
  coverUrl,
  hasCover,
}: {
  coverMediaId: string | null;
  coverUrl: string | null;
  hasCover: boolean;
}) {
  const [url, setUrl] = useState<string | null>(
    () => coverUrl ?? (coverMediaId ? peekMediaUrl(coverMediaId) : null),
  );
  const [failed, setFailed] = useState(!hasCover && !url);

  useEffect(() => {
    if (!hasCover || !coverMediaId) {
      setUrl(null);
      setFailed(true);
      return;
    }
    if (coverUrl) {
      rememberMediaUrl(coverMediaId, coverUrl);
      setUrl(coverUrl);
      setFailed(false);
      return;
    }
    const cached = peekMediaUrl(coverMediaId);
    if (cached) {
      setUrl(cached);
      setFailed(false);
      return;
    }
    let cancelled = false;
    setFailed(false);
    void loadMediaUrl(coverMediaId)
      .then((signed) => {
        if (!cancelled) setUrl(signed);
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
    };
  }, [coverMediaId, coverUrl, hasCover]);

  if (!url && !failed) {
    return (
      <div
        className="h-full w-full animate-pulse bg-[var(--accent-soft,#e6f2ee)] motion-reduce:animate-none"
        aria-hidden
      />
    );
  }

  if (failed || !url) {
    return (
      <div className="flex h-full items-center justify-center bg-[var(--accent-soft,#e6f2ee)]">
        <span className="flex size-11 items-center justify-center rounded-xl bg-white text-[var(--cermin-accent,#3d7c6b)] sm:size-12">
          <BookOpen className="size-5 sm:size-6" aria-hidden />
        </span>
      </div>
    );
  }

  return (
    // eslint-disable-next-line @next/next/no-img-element -- signed URL TTL pendek
    <img
      src={url}
      alt=""
      className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105 motion-reduce:transition-none motion-reduce:group-hover:scale-100"
    />
  );
}

function domainSubtitle(
  d: SessionDomainCard,
  pendingId: string | null,
): string {
  if (d.locked) return "Terkunci";
  if (d.completed) return "Selesai";
  if (pendingId === d.storyId) return "Membuka…";
  return "";
}

export function DomainGrid({
  sessionId,
  domains,
  allComplete,
  onGoPosttest,
}: Props) {
  const router = useRouter();
  const [pendingId, setPendingId] = useState<string | null>(null);

  function openDomain(storyId: string) {
    setPendingId(storyId);
    router.push(
      `/belajar/${sessionId}?from=hub&story=${encodeURIComponent(storyId)}`,
    );
  }

  if (domains.length === 0) {
    return (
      <div className="px-4 py-8 text-center sm:px-6 md:px-8">
        <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
          Belum ada cerita (kategori aktif dengan cerita terbit).
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-2 overflow-hidden px-3 py-2 sm:gap-3 sm:px-6 sm:py-3 md:px-8">
      <p className="sr-only">
        Selesaikan cerita berurutan. Cerita berikutnya terbuka setelah yang
        sebelumnya selesai.
      </p>

      <ul
        className="grid min-h-0 flex-1 grid-cols-2 gap-2 [grid-auto-rows:minmax(0,1fr)] sm:grid-cols-3 sm:gap-3"
        aria-label="Daftar cerita"
      >
        {domains.map((d) => {
          const isDisabled = pendingId !== null || d.locked;
          const subtitle = domainSubtitle(d, pendingId);
          return (
            <li key={d.storyId} className="min-h-0">
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => openDomain(d.storyId)}
                aria-label={`${d.name}. ${subtitle}`}
                aria-disabled={d.locked || undefined}
                className={`group flex h-full min-h-11 w-full flex-col overflow-hidden rounded-2xl border text-left transition-[border-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:active:scale-100 disabled:active:scale-100 ${
                  d.locked
                    ? "cursor-not-allowed border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] opacity-60"
                    : d.completed
                      ? "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]"
                      : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] hover:border-[var(--cermin-accent,#3d7c6b)]"
                }`}
              >
                <div className="relative min-h-0 w-full flex-1 overflow-hidden bg-[var(--accent-soft,#e6f2ee)]">
                  <DomainCover
                    coverMediaId={d.coverMediaId}
                    coverUrl={d.coverUrl}
                    hasCover={d.hasCover}
                  />
                </div>
                <div className="flex shrink-0 flex-col gap-0.5 px-2 py-1.5 text-center sm:px-2.5 sm:py-2">
                  <span className="line-clamp-2 text-xs font-semibold leading-tight text-[var(--text,#1f2933)] sm:text-sm">
                    {d.name}
                  </span>
                  {subtitle ? (
                    <span
                      className={`line-clamp-1 text-[11px] leading-tight sm:text-xs ${
                        d.completed
                          ? "font-medium text-[var(--success,#2f6f4e)]"
                          : "text-[var(--cermin-muted,#5c6b73)]"
                      }`}
                    >
                      {subtitle}
                    </span>
                  ) : null}
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {allComplete ? (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            className="min-h-11"
            disabled={pendingId !== null}
            onClick={onGoPosttest}
          >
            Lanjut ke Posttest
          </Button>
        </div>
      ) : null}
    </div>
  );
}

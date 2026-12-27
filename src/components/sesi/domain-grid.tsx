"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import {
  enterDomain,
  type SessionDomainCard,
} from "@/server/actions/sessions";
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
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function openDomain(storyId: string) {
    setError(null);
    setPendingId(storyId);
    startTransition(async () => {
      const result = await enterDomain({ sessionId, storyId });
      if (!result.ok) {
        setPendingId(null);
        setError(result.error);
        return;
      }
      const belajarHref = `/belajar/${sessionId}?from=hub`;
      router.prefetch(belajarHref);
      router.refresh();
      router.push(belajarHref);
    });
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
    <div className="flex min-h-0 w-full flex-1 flex-col gap-3 overflow-y-auto px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 md:px-8 lg:px-10">
      <p className="sr-only">
        Selesaikan cerita berurutan. Cerita berikutnya terbuka setelah yang
        sebelumnya selesai.
      </p>

      <ul
        className="grid grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4"
        aria-label="Daftar cerita"
      >
        {domains.map((d) => {
          const isDisabled = pending || d.locked;
          const subtitle = domainSubtitle(d, pendingId);
          return (
            <li key={d.storyId}>
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => openDomain(d.storyId)}
                aria-label={`${d.name}. ${subtitle}`}
                aria-disabled={d.locked || undefined}
                className={`group flex w-full flex-col overflow-hidden rounded-2xl border text-left transition-[border-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:active:scale-100 disabled:active:scale-100 ${
                  d.locked
                    ? "cursor-not-allowed border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] opacity-60"
                    : d.completed
                      ? "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]"
                      : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] hover:border-[var(--cermin-accent,#3d7c6b)]"
                }`}
              >
                <div className="relative h-24 w-full shrink-0 overflow-hidden bg-[var(--accent-soft,#e6f2ee)] sm:h-28 md:h-32">
                  <DomainCover
                    coverMediaId={d.coverMediaId}
                    coverUrl={d.coverUrl}
                    hasCover={d.hasCover}
                  />
                </div>
                <div className="flex shrink-0 flex-col gap-1 px-2.5 py-3 text-center sm:px-3 sm:py-3.5">
                  <span className="line-clamp-2 text-sm font-semibold leading-snug text-[var(--text,#1f2933)] sm:text-base">
                    {d.name}
                  </span>
                  <span
                    className={`line-clamp-2 text-xs leading-snug sm:text-sm ${
                      d.completed
                        ? "font-medium text-[var(--success,#2f6f4e)]"
                        : d.locked
                          ? "text-[var(--cermin-muted,#5c6b73)]"
                          : "text-[var(--cermin-muted,#5c6b73)]"
                    }`}
                  >
                    {subtitle}
                  </span>
                </div>
              </button>
            </li>
          );
        })}
      </ul>

      {error ? (
        <p
          className="text-center text-sm text-[var(--danger,#9b2c2c)]"
          role="alert"
        >
          {error}
        </p>
      ) : null}

      {allComplete ? (
        <div className="flex justify-center pt-2">
          <Button
            type="button"
            className="min-h-11"
            disabled={pending}
            onClick={onGoPosttest}
          >
            Lanjut ke Posttest
          </Button>
        </div>
      ) : null}
    </div>
  );
}

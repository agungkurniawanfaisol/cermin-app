"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { BookOpen } from "lucide-react";
import {
  enterDomain,
  type SessionDomainCard,
} from "@/server/actions/sessions";
import { Button } from "@/components/ui/button";

type Props = {
  sessionId: string;
  domains: SessionDomainCard[];
  allComplete: boolean;
  onGoQuiz: () => void;
};

function DomainCover({
  categoryId,
  hasCover,
  name,
}: {
  categoryId: string;
  hasCover: boolean;
  name: string;
}) {
  const [url, setUrl] = useState<string | null>(null);
  const [failed, setFailed] = useState(!hasCover);

  useEffect(() => {
    if (!hasCover) {
      setUrl(null);
      setFailed(true);
      return;
    }
    let cancelled = false;
    setUrl(null);
    setFailed(false);
    void (async () => {
      try {
        const res = await fetch(`/api/category/${categoryId}/cover`, {
          credentials: "same-origin",
        });
        const body = (await res.json()) as { url?: string | null };
        if (cancelled) return;
        if (!res.ok || !body.url) {
          setFailed(true);
          return;
        }
        setUrl(body.url);
      } catch {
        if (!cancelled) setFailed(true);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [categoryId, hasCover]);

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
        <span className="flex size-12 items-center justify-center rounded-xl bg-white text-[var(--cermin-accent,#3d7c6b)] sm:size-14">
          <BookOpen className="size-6 sm:size-7" aria-hidden />
          <span className="sr-only">{name}</span>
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

export function DomainGrid({
  sessionId,
  domains,
  allComplete,
  onGoQuiz,
}: Props) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const belajarHref = `/belajar/${sessionId}?from=hub`;

  useEffect(() => {
    router.prefetch(belajarHref);
  }, [router, belajarHref]);

  function openDomain(categoryId: string) {
    setError(null);
    setPendingId(categoryId);
    startTransition(async () => {
      const result = await enterDomain({ sessionId, categoryId });
      if (!result.ok) {
        setPendingId(null);
        setError(result.error);
        return;
      }
      router.push(belajarHref);
    });
  }

  if (domains.length === 0) {
    return (
      <div className="px-4 py-8 text-center sm:px-6 md:px-8">
        <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
          Belum ada domain (kategori aktif dengan cerita terbit).
        </p>
      </div>
    );
  }

  return (
    <div className="flex min-h-0 w-full flex-1 flex-col gap-3 px-3 py-3 sm:gap-4 sm:px-6 sm:py-4 md:px-8 lg:px-10">
      <p className="sr-only">
        Selesaikan domain berurutan. Domain berikutnya terbuka setelah yang
        sebelumnya selesai.
      </p>

      <ul
        className="grid min-h-0 flex-1 auto-rows-fr grid-cols-2 gap-3 sm:grid-cols-3 sm:gap-4 md:grid-cols-4"
        aria-label="Daftar domain"
      >
        {domains.map((d) => {
          const isDisabled = pending || d.locked;
          return (
            <li key={d.categoryId} className="min-h-0">
              <button
                type="button"
                disabled={isDisabled}
                onClick={() => openDomain(d.categoryId)}
                aria-disabled={d.locked || undefined}
                className={`group flex h-full min-h-[9rem] w-full flex-col overflow-hidden rounded-2xl border text-left transition-[border-color,box-shadow,transform] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:active:scale-100 disabled:active:scale-100 sm:min-h-[11rem] ${
                  d.locked
                    ? "cursor-not-allowed border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] opacity-60"
                    : d.completed
                      ? "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]"
                      : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] hover:border-[var(--cermin-accent,#3d7c6b)]"
                }`}
              >
                <div className="relative aspect-[4/3] w-full shrink-0 overflow-hidden bg-[var(--accent-soft,#e6f2ee)]">
                  <DomainCover
                    categoryId={d.categoryId}
                    hasCover={d.hasCover}
                    name={d.name}
                  />
                  {d.locked ? (
                    <span className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--text,#1f2933)_55%,transparent)] px-2 py-1 text-center text-[0.65rem] font-medium text-white sm:text-xs">
                      Terkunci
                    </span>
                  ) : d.completed ? (
                    <span className="absolute inset-x-0 bottom-0 bg-[color-mix(in_srgb,var(--success,#2f6f4e)_75%,transparent)] px-2 py-1 text-center text-[0.65rem] font-medium text-white sm:text-xs">
                      Selesai
                    </span>
                  ) : null}
                </div>
                <div className="flex min-h-0 flex-1 flex-col items-center justify-center gap-0.5 px-2 py-2.5 text-center sm:px-3 sm:py-3">
                  <span className="line-clamp-2 text-sm font-semibold text-[var(--text,#1f2933)] sm:text-base">
                    {d.name}
                  </span>
                  {d.locked || d.completed ? null : pendingId ===
                    d.categoryId ? (
                    <span className="text-xs text-[var(--cermin-muted,#5c6b73)]">
                      Membuka…
                    </span>
                  ) : (
                    <span className="line-clamp-1 text-xs text-[var(--cermin-muted,#5c6b73)]">
                      {d.storyTitle}
                    </span>
                  )}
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
            onClick={onGoQuiz}
          >
            Lanjut ke Tes
          </Button>
        </div>
      ) : null}
    </div>
  );
}

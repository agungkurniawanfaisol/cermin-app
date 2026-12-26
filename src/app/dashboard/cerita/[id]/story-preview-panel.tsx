"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { PageAudioDock, PageImage } from "@/components/belajar/page-media";

export type PreviewPageMedia = {
  id: string;
  kind: string;
  altText: string | null;
  sortOrder: number;
  studentId: string | null;
};

export type PreviewPage = {
  id: string;
  sortOrder: number;
  title?: string;
  bodyText: string;
  media: PreviewPageMedia[];
};

export type PreviewEvaluation = {
  id: string;
  prompt: string;
  promptImageUrls: Array<string | null>;
  correctKey: string;
  choices: Array<{
    key: string;
    labelText: string;
    imageUrl: string | null;
  }>;
};

type Props = {
  title: string;
  pages: PreviewPage[];
  evaluations: PreviewEvaluation[];
};

function resolvePageMedia(media: PreviewPageMedia[]) {
  const shared = media
    .filter((m) => m.kind === "IMAGE" && m.studentId == null)
    .sort((a, b) => a.sortOrder - b.sortOrder);
  const storyAudios = media
    .filter((m) => m.kind === "AUDIO" && m.studentId == null)
    .sort((a, b) => a.sortOrder - b.sortOrder);

  return {
    storyImages: shared.map((m) => ({ id: m.id, altText: m.altText })),
    storyAudios: storyAudios.map((m) => ({ id: m.id, altText: m.altText })),
  };
}

export function StoryPreviewPanel({ title, pages, evaluations }: Props) {
  const [pageIndex, setPageIndex] = useState(0);
  const [showEval, setShowEval] = useState(false);
  const [evalIndex, setEvalIndex] = useState(0);

  const total = pages.length;
  const progressPct = total > 0 ? ((pageIndex + 1) / total) * 100 : 0;

  useEffect(() => {
    if (pageIndex >= total && total > 0) {
      setPageIndex(total - 1);
    }
  }, [pageIndex, total]);

  const current = useMemo(() => {
    const page = pages[pageIndex];
    if (!page) return null;
    return {
      page,
      media: resolvePageMedia(page.media),
    };
  }, [pages, pageIndex]);

  const goToPage = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(total - 1, index));
      setPageIndex(next);
    },
    [total],
  );

  if (total === 0 && !showEval) {
    return (
      <div className="rounded-xl border-2 border-[var(--belajar-line,#c5d4cc)] bg-[var(--belajar-ground,#eef3f0)] px-4 py-8 sm:px-6">
        <p className="text-lg text-[#5c6b73]">
          Cerita ini belum punya halaman.
        </p>
        <button
          type="button"
          onClick={() => setShowEval(true)}
          className="mt-4 inline-flex min-h-11 items-center justify-center rounded-xl bg-[#3d7c6b] px-4 text-sm font-semibold text-white"
        >
          Lihat evaluasi
        </button>
      </div>
    );
  }

  if (showEval) {
    const question = evaluations[evalIndex] ?? null;
    return (
      <div className="w-full overflow-hidden rounded-xl border-2 border-[var(--belajar-line,#c5d4cc)] bg-[var(--belajar-ground,#eef3f0)]">
        <p className="border-b border-[var(--belajar-line,#c5d4cc)] px-4 py-3 text-sm text-[#5c6b73] sm:px-6">
          Pratinjau evaluasi. Jawaban tidak disimpan.
        </p>
        {question ? (
          <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-4 sm:px-6 sm:py-6">
            <p className="text-center text-sm font-medium text-[#5c6b73]">
              Evaluasi · soal {evalIndex + 1} dari {evaluations.length}
            </p>
            <h2 className="text-center text-2xl font-semibold leading-snug text-[#1f2933] sm:text-3xl">
              {question.prompt}
            </h2>
            {question.promptImageUrls.some(Boolean) ? (
              <ul className="flex flex-wrap justify-center gap-3">
                {question.promptImageUrls.map((url) =>
                  url ? (
                    <li key={url}>
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={url}
                        alt=""
                        className="max-h-44 w-auto rounded-2xl border border-[var(--belajar-line,#c5d4cc)] object-contain sm:max-h-56"
                      />
                    </li>
                  ) : null,
                )}
              </ul>
            ) : null}
            <ul className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              {question.choices.map((choice) => {
                const correct = choice.key === question.correctKey;
                return (
                  <li
                    key={choice.key}
                    className={`flex min-h-16 items-start gap-3 rounded-2xl border px-4 py-4 ${
                      correct
                        ? "border-[var(--accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]"
                        : "border-[var(--belajar-line,#c5d4cc)] bg-white"
                    }`}
                  >
                    <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-lg font-bold text-[var(--accent,#3d7c6b)]">
                      {choice.key}
                    </span>
                    <span className="flex min-w-0 flex-1 flex-col gap-2">
                      {choice.imageUrl ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={choice.imageUrl}
                          alt=""
                          className="max-h-36 w-full rounded-xl object-contain"
                        />
                      ) : null}
                      {choice.labelText ? (
                        <span className="text-lg leading-snug text-[#1f2933]">
                          {choice.labelText}
                        </span>
                      ) : null}
                      {correct ? (
                        <span className="text-sm font-medium text-[var(--success,#2f6f4e)]">
                          Jawaban benar
                        </span>
                      ) : null}
                    </span>
                  </li>
                );
              })}
            </ul>
          </div>
        ) : (
          <p className="px-4 py-8 text-center text-lg text-[#5c6b73] sm:px-6">
            Cerita ini belum punya evaluasi.
          </p>
        )}
        <nav className="flex items-center justify-center gap-3 px-4 pb-4 sm:px-6" aria-label="Navigasi evaluasi">
          <button
            type="button"
            onClick={() => {
              if (evalIndex === 0) {
                setShowEval(false);
                return;
              }
              setEvalIndex((n) => n - 1);
            }}
            aria-label={evalIndex === 0 ? "Kembali ke cerita" : "Soal sebelumnya"}
            className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[var(--belajar-line,#c5d4cc)] bg-white px-4 text-sm font-semibold text-[#1f2933]"
          >
            {evalIndex === 0 ? "Cerita" : "←"}
          </button>
          <button
            type="button"
            onClick={() =>
              setEvalIndex((n) => Math.min(evaluations.length - 1, n + 1))
            }
            disabled={!question || evalIndex >= evaluations.length - 1}
            aria-label="Soal berikutnya"
            className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-[#3d7c6b] bg-[#3d7c6b] text-white disabled:opacity-40"
          >
            →
          </button>
        </nav>
      </div>
    );
  }

  if (!current) return null;

  const { page, media } = current;
  const hasLeftImage = media.storyImages.length > 0;

  return (
    <div className="w-full overflow-hidden rounded-xl border-2 border-[var(--belajar-line,#c5d4cc)] bg-[var(--belajar-ground,#eef3f0)]">
      <p className="border-b border-[var(--belajar-line,#c5d4cc)] px-4 py-3 text-sm text-[#5c6b73] sm:px-6">
        Pratinjau mode belajar. Tidak menyimpan sesi.
      </p>

      <div
        className="belajar-root flex w-full flex-col overflow-y-auto"
        style={{ maxHeight: "min(85dvh, 44rem)" }}
      >
        <header className="belajar-stage__header shrink-0 space-y-3 px-4 pt-4 sm:px-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <div className="min-w-0">
              <p className="text-sm font-semibold tracking-wide text-[var(--belajar-accent,#3d7c6b)] uppercase">
                CERMIN
              </p>
              <h2 className="mt-0.5 truncate text-xl font-semibold sm:text-2xl">
                {title}
              </h2>
            </div>
            <p
              className="shrink-0 rounded-full bg-[var(--belajar-accent-soft,#e6f2ee)] px-3 py-1 text-sm font-semibold text-[var(--belajar-accent,#3d7c6b)]"
              aria-live="polite"
            >
              Halaman {pageIndex + 1} dari {total}
            </p>
          </div>
          <div
            className="belajar-progress-track"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={total}
            aria-valuenow={pageIndex + 1}
            aria-label={`Halaman ${pageIndex + 1} dari ${total}`}
          >
            <div
              className="belajar-progress-fill"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </header>

        <div className="belajar-book">
          <article className="belajar-book__page" aria-label="Halaman cerita">
            <div className="grid gap-4 px-4 pb-4 sm:px-6 md:grid-cols-2 md:items-stretch md:gap-6">
              <div className="belajar-portrait flex flex-col items-center justify-center gap-2 p-3 sm:p-4">
                {media.storyImages.map((image) => (
                  <PageImage
                    key={`${page.id}-${image.id}`}
                    image={image}
                    variant="story"
                  />
                ))}
                {!hasLeftImage ? (
                  <p
                    className="max-w-xs text-center text-base text-[#5c6b73]"
                    role="status"
                  >
                    Belum ada foto untuk halaman ini.
                  </p>
                ) : null}
              </div>
              <div className="belajar-page-card flex min-h-0 flex-col justify-center p-4 sm:p-5">
                <p className="whitespace-pre-wrap text-center text-2xl leading-relaxed text-[#1f2933] sm:text-3xl">
                  {page.bodyText?.trim()
                    ? page.bodyText
                    : "Halaman ini belum ada teks."}
                </p>
              </div>
            </div>

            {page.title || page.bodyText || media.storyAudios.length > 0 ? (
              <div className="flex justify-center px-4 pb-4 pt-2 sm:px-6">
                <PageAudioDock
                  title={page.title}
                  bodyText={page.bodyText}
                  audios={media.storyAudios}
                  iconOnly
                />
              </div>
            ) : null}
          </article>
        </div>

        <nav className="belajar-nav-sticky" aria-label="Navigasi pratinjau">
          <div className="flex items-center justify-center gap-3 px-4 sm:px-6">
            <button
              type="button"
              onClick={() => goToPage(pageIndex - 1)}
              disabled={pageIndex === 0}
              aria-label="Sebelumnya"
              className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-[var(--belajar-line,#c5d4cc)] bg-white text-[#1f2933] disabled:opacity-40"
            >
              ←
            </button>
            {pageIndex >= total - 1 ? (
              <button
                type="button"
                onClick={() => {
                  setEvalIndex(0);
                  setShowEval(true);
                }}
                aria-label="Lihat evaluasi"
                className="inline-flex min-h-11 items-center justify-center rounded-xl border-2 border-[#3d7c6b] bg-[#3d7c6b] px-4 text-sm font-semibold text-white"
              >
                Evaluasi
              </button>
            ) : (
              <button
                type="button"
                onClick={() => goToPage(pageIndex + 1)}
                aria-label="Berikutnya"
                className="inline-flex size-11 items-center justify-center rounded-xl border-2 border-[#3d7c6b] bg-[#3d7c6b] text-white"
              >
                →
              </button>
            )}
          </div>
        </nav>
      </div>
    </div>
  );
}

"use client";

import {
  useCallback,
  useEffect,
  useRef,
  useState,
  useTransition,
  type PointerEvent as ReactPointerEvent,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import {
  completeDomain,
  endLearningSession,
  saveSessionCursor,
  type SessionForReader,
  type SessionReaderPage,
} from "@/server/actions/sessions";
import {
  listStoryEvaluationQuestions,
  type AssessmentQuestionForSession,
} from "@/server/actions/assessments";
import { AssessmentPhase } from "@/components/sesi/assessment-phase";
import { ChangeStoryDialog } from "./change-story-dialog";
import { EvaluationPanel } from "./evaluation-panel";
import { ObservationPanel } from "./observation-panel";
import { playUiSound } from "@/lib/ui-sounds";
import { ThemeApply } from "@/components/theme/theme-apply";
import { loadMediaUrl } from "@/lib/media-url-client";
import { STORY_IMAGE_DISPLAY } from "@/lib/story-image";
import { PageAudioDock, PageImage } from "./page-media";

const TEXT_SIZE_CLASS: Record<
  SessionForReader["preference"]["textSize"],
  string
> = {
  SM: "text-base sm:text-lg md:text-xl leading-relaxed",
  MD: "text-lg sm:text-xl md:text-2xl leading-relaxed",
  LG: "text-xl sm:text-2xl md:text-3xl leading-relaxed",
  XL: "text-2xl sm:text-3xl md:text-4xl leading-relaxed",
};

const FLIP_MS = 380;
const SWIPE_THRESHOLD_PX = 56;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

function resolvePortrait(
  page: SessionReaderPage,
  studentId: string,
): SessionReaderPage["portraitImage"] {
  return page.portraitsByStudentId[studentId] ?? page.portraitImage ?? null;
}

function StoryPageSlide({
  page,
  studentId,
  bodyClass,
}: {
  page: SessionReaderPage;
  studentId: string;
  bodyClass: string;
}) {
  const portrait = resolvePortrait(page, studentId);
  const hasLeftImage = Boolean(portrait) || page.storyImages.length > 0;

  return (
    <div className="grid h-full min-h-0 flex-1 grid-cols-1 items-stretch gap-2 overflow-hidden px-2 py-1.5 sm:gap-3 sm:px-4 md:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] md:gap-4 md:px-6 landscape:grid-cols-[minmax(0,1.5fr)_minmax(0,1fr)]">
      {/* Kiri: foto besar */}
      <div className="belajar-portrait flex h-full min-h-0 flex-col items-center justify-center overflow-hidden p-1 sm:p-2">
        {portrait ? (
          <PageImage
            key={`${portrait.id}-${studentId}`}
            image={portrait}
            variant="portrait"
            priority
          />
        ) : null}
        {page.storyImages.map((image, i) => (
          <PageImage
            key={`${page.id}-${image.id}`}
            image={image}
            variant={!portrait && i === 0 ? "portrait" : "story"}
            priority={!portrait && i === 0}
          />
        ))}
        {!hasLeftImage ? (
          <p
            className="max-w-xs text-center text-xs text-[var(--belajar-quiet)] sm:text-sm md:text-base"
            role="status"
          >
            Belum ada foto untuk halaman ini.
          </p>
        ) : null}
      </div>

      {/* Kanan: teks saja */}
      <div className="belajar-page-card flex h-full min-h-0 flex-col items-center justify-center overflow-y-auto p-3 sm:p-4 md:p-5">
        <p
          className={`belajar-body-text whitespace-pre-wrap text-center text-[var(--belajar-ink)] ${bodyClass}`}
        >
          {page.bodyText?.trim()
            ? page.bodyText
            : "Halaman ini belum ada teks."}
        </p>
      </div>
    </div>
  );
}

type FlipDir = "next" | "prev";

export function SessionReader({
  session,
  hubMode = false,
}: {
  session: SessionForReader;
  /** Dari hub Pretest→Domain→Posttest: simpan cursor + selesai domain. */
  hubMode?: boolean;
}) {
  const router = useRouter();
  const initialPage = Math.max(
    0,
    Math.min(session.pages.length - 1, session.currentPageIndex ?? 0),
  );
  const pageIndexRef = useRef(initialPage);
  const [pageIndex, setPageIndex] = useState(initialPage);
  const [readingDone, setReadingDone] = useState(false);
  const [storyEval, setStoryEval] = useState<
    AssessmentQuestionForSession[] | null
  >(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  /** Murid sesi tetap — ganti nama lewat keluar sesi dulu. */
  const studentId = session.student.id;
  const ended = Boolean(session.endedAt);
  const containerRef = useRef<HTMLElement>(null);
  const storyRef = useRef<HTMLElement>(null);
  const adultRef = useRef<HTMLElement>(null);
  const cursorTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const flipTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  /** Jangan autosave sampai murid benar-benar pindah halaman (cegah racun cursor domain). */
  const cursorDirtyRef = useRef(false);
  const flippingRef = useRef(false);
  const [flipDir, setFlipDir] = useState<FlipDir | null>(null);
  const [dragRotate, setDragRotate] = useState(0);
  const pointerStartX = useRef<number | null>(null);
  const pointerActive = useRef(false);

  const selectedStudentName = session.student.initials;

  const pages = session.pages;
  const total = pages.length;
  const currentPage = pages[pageIndex] ?? null;
  const nextPage = pages[pageIndex + 1] ?? null;
  const bodyClass = TEXT_SIZE_CLASS[session.preference.textSize];
  const showAudio = session.preference.audioEnabled;
  const progressPct = total > 0 ? ((pageIndex + 1) / total) * 100 : 0;
  const hubBackHref = `/sesi/jalankan/${session.id}`;

  function returnToHub() {
    // URL baru supaya cache klien tidak menampilkan kunci cerita yang lama.
    router.push(`${hubBackHref}?v=${Date.now()}`);
  }

  useEffect(() => {
    pageIndexRef.current = pageIndex;
  }, [pageIndex]);

  useEffect(() => {
    const ids = [
      nextPage?.portraitImage?.id,
      ...(nextPage?.storyImages.map((image) => image.id) ?? []),
    ].filter((id): id is string => Boolean(id));
    if (ids.length === 0) return;
    const timer = window.setTimeout(() => {
      for (const id of ids) {
        void loadMediaUrl(id, { width: STORY_IMAGE_DISPLAY.width }).then(
          (url) => {
            const img = new Image();
            img.decoding = "async";
            img.src = url;
          },
        );
      }
    }, 800);
    return () => window.clearTimeout(timer);
  }, [nextPage]);

  // Sinkron cursor saat ganti domain/cerita (URL belajar sama antar domain).
  useEffect(() => {
    const next = Math.max(
      0,
      Math.min(pages.length - 1, session.currentPageIndex ?? 0),
    );
    cursorDirtyRef.current = false;
    setPageIndex(next);
    pageIndexRef.current = next;
  }, [
    session.story.id,
    session.currentCategoryId,
    session.currentPageIndex,
    pages.length,
  ]);

  useEffect(() => {
    return () => {
      if (cursorTimerRef.current) clearTimeout(cursorTimerRef.current);
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (!hubMode || ended || pending || !cursorDirtyRef.current) return;
    if (cursorTimerRef.current) clearTimeout(cursorTimerRef.current);
    cursorTimerRef.current = setTimeout(() => {
      void saveSessionCursor({
        sessionId: session.id,
        pageIndex,
        categoryId: session.currentCategoryId ?? session.story.categoryId,
        storyId: session.story.id,
      });
    }, 400);
    return () => {
      if (cursorTimerRef.current) clearTimeout(cursorTimerRef.current);
    };
  }, [
    hubMode,
    ended,
    pending,
    pageIndex,
    session.id,
    session.currentCategoryId,
    session.story.categoryId,
    session.story.id,
  ]);

  const goToPage = useCallback(
    (index: number) => {
      const next = Math.max(0, Math.min(total - 1, index));
      cursorDirtyRef.current = true;
      setPageIndex(next);
      if (!hubMode) {
        const behavior = prefersReducedMotion() ? "auto" : "smooth";
        containerRef.current?.scrollTo({ top: 0, behavior });
        window.scrollTo({ top: 0, behavior });
      }
    },
    [hubMode, total],
  );

  const turnPage = useCallback(
    (dir: FlipDir) => {
      const atStart = pageIndexRef.current <= 0;
      const atEnd = pageIndexRef.current >= total - 1;
      if (dir === "prev" && atStart) return;
      if (dir === "next" && atEnd) return;
      if (flippingRef.current) return;

      playUiSound("navigate");

      if (prefersReducedMotion()) {
        goToPage(
          dir === "next"
            ? pageIndexRef.current + 1
            : pageIndexRef.current - 1,
        );
        setDragRotate(0);
        return;
      }

      flippingRef.current = true;
      setFlipDir(dir);
      setDragRotate(0);
      if (flipTimerRef.current) clearTimeout(flipTimerRef.current);
      flipTimerRef.current = setTimeout(() => {
        goToPage(
          dir === "next"
            ? pageIndexRef.current + 1
            : pageIndexRef.current - 1,
        );
        setFlipDir(null);
        flippingRef.current = false;
      }, FLIP_MS);
    },
    [goToPage, total],
  );

  const goPrev = useCallback(() => {
    turnPage("prev");
  }, [turnPage]);

  const goNext = useCallback(() => {
    turnPage("next");
  }, [turnPage]);

  const onBookPointerDown = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (flippingRef.current) return;
    if (e.pointerType === "mouse" && e.button !== 0) return;
    const target = e.target as HTMLElement | null;
    if (target?.closest("button, a, select, input, textarea, label")) return;
    pointerActive.current = true;
    pointerStartX.current = e.clientX;
    (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
  }, []);

  const onBookPointerMove = useCallback((e: ReactPointerEvent<HTMLDivElement>) => {
    if (!pointerActive.current || pointerStartX.current == null) return;
    if (flippingRef.current) return;
    const dx = e.clientX - pointerStartX.current;
    const clamped = Math.max(-72, Math.min(72, dx * 0.18));
    setDragRotate(clamped);
  }, []);

  const onBookPointerUp = useCallback(
    (e: ReactPointerEvent<HTMLDivElement>) => {
      if (!pointerActive.current || pointerStartX.current == null) {
        pointerActive.current = false;
        pointerStartX.current = null;
        return;
      }
      const dx = e.clientX - pointerStartX.current;
      pointerActive.current = false;
      pointerStartX.current = null;
      try {
        (e.currentTarget as HTMLElement).releasePointerCapture?.(e.pointerId);
      } catch {
        // ignore
      }

      if (Math.abs(dx) >= SWIPE_THRESHOLD_PX) {
        if (dx < 0) turnPage("next");
        else turnPage("prev");
        return;
      }
      setDragRotate(0);
    },
    [turnPage],
  );

  const onBookPointerCancel = useCallback(() => {
    pointerActive.current = false;
    pointerStartX.current = null;
    if (!flippingRef.current) setDragRotate(0);
  }, []);

  const scrollToStory = useCallback(() => {
    const behavior = prefersReducedMotion() ? "auto" : "smooth";
    if (storyRef.current) {
      storyRef.current.scrollIntoView({ behavior, block: "start" });
    } else {
      containerRef.current?.scrollTo({ top: 0, behavior });
      window.scrollTo({ top: 0, behavior });
    }
  }, []);

  function onFinishStory() {
    if (hubMode && !ended) {
      setError(null);
      if (cursorTimerRef.current) {
        clearTimeout(cursorTimerRef.current);
        cursorTimerRef.current = null;
      }
      startTransition(async () => {
        const categoryId =
          session.currentCategoryId ?? session.story.categoryId;
        try {
          await saveSessionCursor({
            sessionId: session.id,
            pageIndex: pageIndexRef.current,
            categoryId,
            storyId: session.story.id,
          });
        } catch {
          // Posisi halaman gagal tersimpan. Evaluasi cerita ini tetap dimuat.
        }
        let questions;
        try {
          questions = await listStoryEvaluationQuestions(
            session.id,
            session.story.id,
          );
        } catch (error) {
          setError(
            error instanceof Error
              ? error.message
              : "Gagal memuat evaluasi",
          );
          return;
        }
        if (questions.length > 0) {
          setStoryEval(questions);
          return;
        }
        const result = await completeDomain({
          sessionId: session.id,
          storyId: session.story.id,
        });
        if (!result.ok) {
          setError(result.error);
          return;
        }
        returnToHub();
      });
      return;
    }
    setReadingDone(true);
    requestAnimationFrame(() => {
      adultRef.current?.scrollIntoView({
        behavior: prefersReducedMotion() ? "auto" : "smooth",
        block: "start",
      });
    });
  }

  function onBackToHub() {
    setError(null);
    if (cursorTimerRef.current) {
      clearTimeout(cursorTimerRef.current);
      cursorTimerRef.current = null;
    }
    startTransition(async () => {
      await saveSessionCursor({
        sessionId: session.id,
        pageIndex: pageIndexRef.current,
        categoryId: session.currentCategoryId ?? session.story.categoryId,
        storyId: session.story.id,
      });
      returnToHub();
    });
  }

  function onEndSession() {
    if (!window.confirm("Akhiri sesi belajar ini?")) return;
    setError(null);
    startTransition(async () => {
      const result = await endLearningSession({ sessionId: session.id });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  if (total === 0) {
    return (
      <main className="mx-auto flex min-h-dvh w-full flex-col px-4 py-8 sm:px-6">
        <p className="text-lg text-[var(--belajar-quiet)]">
          Cerita ini belum punya halaman.
        </p>
        <Link
          href="/dashboard/sesi"
          className="mt-6 text-[var(--belajar-accent)] underline underline-offset-2"
        >
          Kembali ke Sesi
        </Link>
      </main>
    );
  }

  async function finishDomainAfterEval() {
    const result = await completeDomain({
      sessionId: session.id,
      storyId: session.story.id,
    });
    if (!result.ok) {
      setError(result.error);
      return;
    }
    returnToHub();
  }

  const isLastPage = pageIndex >= total - 1;
  const leafTransform =
    flipDir === "next"
      ? undefined
      : flipDir === "prev"
        ? undefined
        : dragRotate !== 0
          ? `rotateY(${dragRotate}deg)`
          : undefined;
  const leafClass =
    flipDir === "next"
      ? "belajar-book-leaf belajar-book-leaf--flip-next"
      : flipDir === "prev"
        ? "belajar-book-leaf belajar-book-leaf--flip-prev"
        : "belajar-book-leaf";

  const navIconBtn =
    "inline-flex size-11 shrink-0 items-center justify-center rounded-xl border focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus)] disabled:opacity-40";

  return (
    <main
      ref={containerRef}
      className={
        hubMode
          ? "belajar-viewport-container belajar-viewport-container--hub w-full"
          : "belajar-viewport-container w-full"
      }
    >
      <ThemeApply uiSkin={session.preference.uiSkin} />
      {hubMode && storyEval ? (
        <div className="flex h-dvh max-h-dvh flex-col overflow-y-auto bg-[var(--bg,#f7f4ef)]">
          <AssessmentPhase
            sessionId={session.id}
            kind="QUIZ"
            title="Evaluasi"
            questions={storyEval}
            completeLabel="Selesai cerita"
            onComplete={() => {
              startTransition(() => {
                void finishDomainAfterEval();
              });
            }}
          />
        </div>
      ) : null}
      <section
        ref={storyRef}
        aria-label="Layar cerita"
        className={`belajar-snap-page flex h-dvh max-h-dvh flex-col overflow-hidden${
          hubMode && storyEval ? " hidden" : ""
        }`}
        aria-hidden={hubMode && storyEval ? true : undefined}
      >
        <header className="belajar-stage__header shrink-0 space-y-1 px-2 pt-[max(0.35rem,env(safe-area-inset-top))] pb-1 sm:px-4 sm:pt-2 md:px-6">
          <div className="flex items-center gap-2">
            {hubMode ? (
              <button
                type="button"
                onClick={onBackToHub}
                disabled={pending}
                aria-label="Kembali ke hub"
                className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-[var(--belajar-line)] bg-[var(--belajar-page)] text-[var(--belajar-accent)] hover:bg-[var(--belajar-accent-soft)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus)] disabled:opacity-50"
              >
                <ArrowLeft className="size-5" aria-hidden />
              </button>
            ) : null}
            <div className="min-w-0 flex-1">
              <p className="truncate text-[11px] font-medium text-[var(--belajar-quiet)] sm:text-xs">
                {session.story.categoryName}
              </p>
              <h1 className="truncate text-sm font-semibold text-[var(--belajar-ink)] sm:text-base md:text-xl">
                {session.story.title}
              </h1>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <p
                className="shrink-0 rounded-full bg-[var(--belajar-accent-soft)] px-2.5 py-0.5 text-xs font-semibold text-[var(--belajar-accent)] sm:text-sm"
                aria-live="polite"
              >
                <span className="sr-only">
                  Halaman {pageIndex + 1} dari {total}
                </span>
                <span aria-hidden>
                  {pageIndex + 1}/{total}
                </span>
              </p>
              <p
                className="max-w-[120px] truncate rounded-lg border border-[var(--belajar-line)] bg-[var(--belajar-page)] px-2.5 py-1.5 text-xs font-semibold text-[var(--belajar-ink)] sm:max-w-[180px] sm:px-3 sm:text-sm"
                title="Ganti murid: keluar sesi dulu, lalu mulai lagi"
              >
                <span className="sr-only">Murid: </span>
                {selectedStudentName}
              </p>
            </div>
          </div>
          {hubMode && error ? (
            <p className="truncate text-xs text-[#9b2c2c]" role="alert">
              {error}
            </p>
          ) : null}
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

        <div
          className="belajar-book-stage min-h-0 flex-1"
          onPointerDown={onBookPointerDown}
          onPointerMove={onBookPointerMove}
          onPointerUp={onBookPointerUp}
          onPointerCancel={onBookPointerCancel}
        >
          <div
            className={leafClass}
            style={leafTransform ? { transform: leafTransform } : undefined}
          >
            {currentPage ? (
              <StoryPageSlide
                key={currentPage.id}
                page={currentPage}
                studentId={studentId}
                bodyClass={bodyClass}
              />
            ) : null}
          </div>
        </div>

        <nav
          className="belajar-nav-docked shrink-0"
          aria-label="Navigasi halaman"
        >
          <div className="flex w-full items-center gap-2 px-1 sm:px-2">
            <button
              type="button"
              onClick={goPrev}
              disabled={pageIndex === 0 || Boolean(flipDir)}
              aria-label="Sebelumnya"
              className={`${navIconBtn} border-[var(--belajar-line)] bg-[var(--belajar-page)] text-[var(--belajar-ink)] hover:bg-[var(--belajar-accent-soft)]`}
            >
              <ChevronLeft className="size-5 shrink-0" aria-hidden />
            </button>

            <div className="flex min-w-0 flex-1 flex-col items-center justify-center gap-1">
              {showAudio && (currentPage?.title || currentPage?.bodyText) ? (
                <PageAudioDock
                  title={currentPage.title}
                  bodyText={currentPage.bodyText}
                  audios={currentPage.storyAudios}
                  iconOnly
                />
              ) : null}
              {isLastPage && !hubMode ? (
                <button
                  type="button"
                  onClick={onFinishStory}
                  className="inline-flex size-11 items-center justify-center rounded-xl bg-[var(--belajar-accent-soft)] text-[var(--belajar-accent)] hover:bg-[#d8ece4] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--belajar-focus)]"
                  aria-label="Selesai membaca, ke catatan sesi di bawah"
                >
                  <ChevronDown className="size-5 shrink-0" aria-hidden />
                </button>
              ) : null}
            </div>

            {isLastPage ? (
              <button
                type="button"
                onClick={onFinishStory}
                disabled={pending}
                className="inline-flex min-h-11 max-w-[9.5rem] shrink-0 items-center justify-center rounded-xl border border-[var(--belajar-accent)] bg-[var(--belajar-accent)] px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-[#34695b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--belajar-focus)] disabled:opacity-50 sm:max-w-none sm:px-3 sm:text-sm"
              >
                {hubMode
                  ? pending
                    ? "…"
                    : "Selesai cerita"
                  : "Selesaikan Cerita"}
              </button>
            ) : (
              <button
                type="button"
                onClick={goNext}
                disabled={Boolean(flipDir)}
                aria-label="Berikutnya"
                className={`${navIconBtn} border-[var(--belajar-accent)] bg-[var(--belajar-accent)] text-white hover:bg-[#34695b]`}
              >
                <ChevronRight className="size-5 shrink-0" aria-hidden />
              </button>
            )}
          </div>
        </nav>
      </section>

      {!hubMode ? (
        <section
          ref={adultRef}
          aria-label="Untuk orang dewasa"
          className="belajar-snap-page flex min-h-dvh flex-col overflow-y-auto bg-[var(--belajar-ground)] p-4 sm:p-6 md:p-8 lg:p-10"
        >
          <div className="mx-auto flex w-full max-w-4xl flex-col gap-4 pb-12">
            <div className="flex justify-start">
              <button
                type="button"
                onClick={scrollToStory}
                className="inline-flex min-h-9 items-center justify-center gap-1.5 rounded-lg border border-[var(--belajar-line)] bg-[var(--belajar-page)] px-3 py-1.5 text-xs font-semibold text-[var(--belajar-quiet)] hover:bg-[var(--belajar-accent-soft)] hover:text-[var(--belajar-accent)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[var(--belajar-focus)] sm:min-h-10 sm:text-sm"
              >
                <span aria-hidden>↑</span>
                <span>Kembali ke cerita</span>
              </button>
            </div>

            {readingDone ? (
              <div
                className="belajar-page-card p-5 text-center sm:p-6"
                role="status"
              >
                <p className="text-xl font-semibold text-[var(--belajar-ink)] sm:text-2xl">
                  Cerita selesai. Terima kasih sudah membaca bersama.
                </p>
                <p className="mt-2 text-base text-[var(--belajar-quiet)]">
                  Orang dewasa dapat mencatat observasi atau evaluasi di bawah,
                  lalu mengakhiri sesi.
                </p>
              </div>
            ) : null}

            <p className="text-sm font-semibold tracking-wide text-[var(--belajar-quiet)] uppercase">
              Untuk orang dewasa
            </p>

            <div className="flex flex-col gap-3 text-base sm:flex-row sm:flex-wrap sm:items-center sm:justify-between">
              <Link
                href="/dashboard/sesi"
                className="inline-flex min-h-11 items-center text-[var(--belajar-quiet)] underline underline-offset-2 hover:text-[var(--belajar-accent)]"
              >
                Kembali ke dasbor
              </Link>
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
                {!ended ? (
                  <ChangeStoryDialog
                    studentId={studentId}
                    currentStoryId={session.story.id}
                    stories={session.availableStories ?? []}
                  />
                ) : null}
                {!ended ? (
                  <button
                    type="button"
                    onClick={onEndSession}
                    disabled={pending}
                    className="inline-flex min-h-11 w-full items-center justify-center rounded-lg border border-[var(--belajar-line)] bg-[var(--belajar-page)] px-4 font-semibold text-[var(--belajar-quiet)] hover:bg-[var(--belajar-accent-soft)] disabled:opacity-50 sm:w-auto"
                  >
                    {pending ? "Mengakhiri…" : "Akhiri sesi"}
                  </button>
                ) : null}
              </div>
            </div>

            {error ? (
              <p className="text-center text-[#9b2c2c]" role="alert">
                {error}
              </p>
            ) : null}

            <ObservationPanel
              sessionId={session.id}
              studentId={studentId}
              studentName={selectedStudentName}
              observations={session.observations}
              disabled={ended}
            />
            <EvaluationPanel
              sessionId={session.id}
              studentId={studentId}
              studentName={selectedStudentName}
              disabled={ended}
            />
          </div>
        </section>
      ) : null}
    </main>
  );
}

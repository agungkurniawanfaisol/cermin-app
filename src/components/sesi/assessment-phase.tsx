"use client";

import { useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import {
  submitAssessmentAnswer,
  type AssessmentQuestionForSession,
} from "@/server/actions/assessments";
import { playUiSound, primeUiAudio } from "@/lib/ui-sounds";
import { Button } from "@/components/ui/button";

type Props = {
  sessionId: string;
  kind: "PRETEST" | "POSTTEST" | "QUIZ";
  questions: AssessmentQuestionForSession[];
  onComplete: () => void;
  completeLabel: string;
  title?: string;
  onProgress?: (progress: { current: number; total: number }) => void;
};

const FEEDBACK_MARKS = [
  { size: "lg", x: "8%", y: "14%" },
  { size: "md", x: "22%", y: "8%" },
  { size: "sm", x: "38%", y: "16%" },
  { size: "md", x: "62%", y: "7%" },
  { size: "lg", x: "78%", y: "16%" },
  { size: "sm", x: "6%", y: "36%" },
  { size: "md", x: "86%", y: "38%" },
  { size: "sm", x: "10%", y: "58%" },
  { size: "md", x: "82%", y: "60%" },
  { size: "lg", x: "16%", y: "76%" },
  { size: "sm", x: "36%", y: "82%" },
  { size: "md", x: "58%", y: "78%" },
  { size: "lg", x: "76%", y: "80%" },
] as const;

function kindLabel(kind: Props["kind"]): string {
  if (kind === "PRETEST") return "Pretest";
  if (kind === "POSTTEST") return "Posttest";
  return "Tes";
}

export function AssessmentPhase({
  sessionId,
  kind,
  questions,
  onComplete,
  completeLabel,
  title,
  onProgress,
}: Props) {
  const heading = title ?? kindLabel(kind);
  const [index, setIndex] = useState(() => {
    const firstUnanswered = questions.findIndex((q) => !q.selectedKey);
    return firstUnanswered >= 0 ? firstUnanswered : Math.max(0, questions.length - 1);
  });
  const [answers, setAnswers] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    for (const q of questions) {
      if (q.selectedKey) init[q.id] = q.selectedKey;
    }
    return init;
  });
  const [error, setError] = useState<string | null>(null);
  const [shownCorrect, setShownCorrect] = useState<string | null>(null);
  const [quizFeedback, setQuizFeedback] = useState<"correct" | "incorrect" | null>(
    null,
  );
  const advanceTimerRef = useRef<number | null>(null);
  const savingRef = useRef(false);
  const onProgressRef = useRef(onProgress);
  onProgressRef.current = onProgress;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;
  const questionCountRef = useRef(questions.length);
  questionCountRef.current = questions.length;

  function reportProgress(nextIndex: number) {
    const total = questionCountRef.current;
    if (total === 0) return;
    onProgressRef.current?.({
      current: nextIndex + 1,
      total,
    });
  }

  useEffect(() => {
    reportProgress(index);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- mount + length only; index reported in setters
  }, [questions.length]);

  useEffect(() => {
    return () => {
      if (advanceTimerRef.current != null) {
        window.clearTimeout(advanceTimerRef.current);
      }
    };
  }, []);

  if (questions.length === 0) {
    return (
      <div className="flex w-full flex-col items-center gap-4 px-4 py-8 text-center sm:px-6 md:px-8">
        <p className="text-base text-[var(--cermin-muted,#5c6b73)] sm:text-lg">
          Belum ada soal {heading}. Lanjut ke tahap berikutnya.
        </p>
        <Button type="button" onClick={onComplete} className="min-h-12 px-6 text-base">
          {completeLabel}
        </Button>
      </div>
    );
  }

  const current = questions[index]!;
  const selected = answers[current.id] ?? null;
  const allAnswered = questions.every((q) => Boolean(answers[q.id]));
  const locked = shownCorrect != null;

  function selectChoice(key: string) {
    if (locked || savingRef.current) return;
    primeUiAudio();
    const questionId = current.id;
    const fromIndex = index;
    setError(null);
    setAnswers((prev) => ({ ...prev, [questionId]: key }));

    if (kind !== "QUIZ") {
      playUiSound("select");
      void submitAssessmentAnswer({
        sessionId,
        questionId,
        selectedKey: key as "A" | "B" | "C" | "D" | "E" | "F",
      }).then((result) => {
        if (!result.ok) setError(result.error);
      });
      if (fromIndex < questions.length - 1) {
        const next = fromIndex + 1;
        setIndex(next);
        reportProgress(next);
      }
      return;
    }

    savingRef.current = true;
    void submitAssessmentAnswer({
      sessionId,
      questionId,
      selectedKey: key as "A" | "B" | "C" | "D" | "E" | "F",
    })
      .then((result) => {
        if (!result.ok) {
          savingRef.current = false;
          setError(result.error);
          setAnswers((prev) => {
            const next = { ...prev };
            delete next[questionId];
            return next;
          });
          return;
        }
        const pickedRight = result.data.isCorrect;
        setQuizFeedback(pickedRight ? "correct" : "incorrect");
        playUiSound(pickedRight ? "correct" : "incorrect");
        setShownCorrect(result.data.correctKey ?? null);
        const isLast = fromIndex >= questions.length - 1;
        const nextIndex = fromIndex + 1;
        advanceTimerRef.current = window.setTimeout(() => {
          advanceTimerRef.current = null;
          savingRef.current = false;
          setShownCorrect(null);
          setQuizFeedback(null);
          if (isLast) {
            onCompleteRef.current();
            return;
          }
          setIndex(nextIndex);
          reportProgress(nextIndex);
        }, 1200);
      })
      .catch(() => {
        savingRef.current = false;
        setError("Gagal menyimpan jawaban");
      });
  }

  function goQuestion(nextIndex: number) {
    if (locked) return;
    playUiSound("navigate");
    setIndex(nextIndex);
    reportProgress(nextIndex);
  }

  return (
    <>
      <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-4 sm:max-w-4xl sm:gap-6 sm:px-6 sm:py-6 md:max-w-5xl md:gap-7 md:px-8 md:py-8 lg:max-w-6xl">
        <p className="text-center text-sm font-medium text-[var(--cermin-muted,#5c6b73)]">
          {heading}
        </p>
        <h2 className="text-center text-2xl font-semibold leading-snug text-[var(--text,#1f2933)] sm:text-3xl md:text-4xl md:leading-tight">
          {current.prompt}
        </h2>

        {current.promptImageUrls.length > 0 ? (
          <ul className="mx-auto flex w-full flex-wrap justify-center gap-3 sm:gap-4">
            {current.promptImageUrls.map((url) => (
              <li key={url}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={url}
                  alt=""
                  className="max-h-44 w-auto rounded-2xl border border-[var(--cermin-border,#d9e2ec)] object-contain sm:max-h-56 md:max-h-64 lg:max-h-72"
                />
              </li>
            ))}
          </ul>
        ) : null}

        <ul
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-4 md:gap-5"
          role="listbox"
          aria-label="Pilihan jawaban"
        >
          {current.choices.map((choice) => {
            const isSelected = selected === choice.key;
            const isAnswer = shownCorrect != null && choice.key === shownCorrect;
            const isWrongPick =
              shownCorrect != null && isSelected && choice.key !== shownCorrect;
            return (
              <li key={choice.key}>
                <button
                  type="button"
                  role="option"
                  aria-selected={isSelected}
                  disabled={locked}
                  onClick={() => selectChoice(choice.key)}
                  className={`flex min-h-[4.5rem] w-full items-start gap-3 rounded-2xl border px-4 py-4 text-left transition-[border-color,background-color] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 sm:min-h-[5.25rem] sm:gap-4 sm:rounded-3xl sm:px-5 sm:py-5 md:min-h-[5.75rem] md:px-6 md:py-5 disabled:opacity-70 ${
                    isAnswer
                      ? "border-[var(--success,#2f6f4e)] bg-[color-mix(in_srgb,var(--success,#2f6f4e)_10%,white)]"
                      : isWrongPick
                        ? "border-[var(--danger,#9b2c2c)] bg-[#fdf6f6]"
                        : isSelected
                          ? "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]"
                          : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] hover:border-[var(--cermin-accent,#3d7c6b)]"
                  }`}
                >
                  <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-lg font-bold text-[var(--cermin-accent,#3d7c6b)] sm:size-11 sm:rounded-2xl sm:text-xl md:size-12 md:text-2xl">
                    {choice.key}
                  </span>
                  <span className="flex min-w-0 flex-1 flex-col gap-2">
                    {choice.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={choice.imageUrl}
                        alt=""
                        className="max-h-36 w-full rounded-xl object-contain sm:max-h-40 md:max-h-48"
                      />
                    ) : null}
                    {choice.labelText ? (
                      <span className="pt-0.5 text-lg leading-snug text-[var(--text,#1f2933)] sm:text-xl md:text-2xl">
                        {choice.labelText}
                      </span>
                    ) : null}
                    {isAnswer ? (
                      <span className="text-sm font-medium text-[var(--success,#2f6f4e)]">
                        Benar
                      </span>
                    ) : null}
                    {isWrongPick ? (
                      <span className="text-sm font-medium text-[var(--danger,#9b2c2c)]">
                        Salah
                      </span>
                    ) : null}
                  </span>
                </button>
              </li>
            );
          })}
        </ul>

        {kind === "QUIZ" && quizFeedback ? (
          <div
            className={`asesmen-feedback-overlay asesmen-feedback-overlay--${quizFeedback} fixed inset-0 z-50 flex items-center justify-center overflow-hidden px-4`}
            role="status"
            aria-live="assertive"
          >
            <div className="pointer-events-none absolute inset-0" aria-hidden>
              {FEEDBACK_MARKS.map((mark) =>
                quizFeedback === "correct" ? (
                  <span
                    key={`${mark.x}-${mark.y}`}
                    className={`asesmen-feedback-star asesmen-feedback-star--still asesmen-feedback-mark asesmen-feedback-mark--${mark.size}`}
                    style={{ left: mark.x, top: mark.y }}
                  />
                ) : (
                  <span
                    key={`${mark.x}-${mark.y}`}
                    className={`asesmen-feedback-wrong asesmen-feedback-mark asesmen-feedback-mark--${mark.size}`}
                    style={{ left: mark.x, top: mark.y }}
                  >
                    ✕
                  </span>
                ),
              )}
            </div>
            <div
              className={`asesmen-feedback-card--${quizFeedback} relative z-10 flex flex-col items-center gap-3 rounded-3xl bg-[var(--surface,#ffffff)] px-8 py-6 shadow-lg`}
            >
              {quizFeedback === "correct" ? (
                <span
                  className="asesmen-feedback-star asesmen-feedback-star--still"
                  aria-hidden
                />
              ) : (
                <span className="asesmen-feedback-wrong" aria-hidden>
                  ✕
                </span>
              )}
              <p
                className={`text-2xl font-semibold ${
                  quizFeedback === "correct"
                    ? "text-[var(--success,#2f6f4e)]"
                    : "text-[var(--danger,#9b2c2c)]"
                }`}
              >
                {quizFeedback === "correct" ? "Benar" : "Salah"}
              </p>
            </div>
          </div>
        ) : null}

        {error ? (
          <p className="text-center text-base text-[var(--danger,#9b2c2c)]" role="alert">
            {error}
          </p>
        ) : null}

        {kind === "QUIZ" && allAnswered && !shownCorrect ? (
          <Button
            type="button"
            onClick={() => onComplete()}
            className="min-h-12 w-full text-base sm:w-auto"
          >
            {completeLabel}
          </Button>
        ) : null}

        {kind === "QUIZ" ? null : (
        <div className="mt-1 flex items-center justify-between gap-3 sm:mt-2 sm:gap-4">
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-12 shrink-0 sm:size-14"
            aria-label="Sebelumnya"
            title="Sebelumnya"
            disabled={index === 0 || locked}
            onClick={() => goQuestion(Math.max(0, index - 1))}
          >
            <ChevronLeft className="size-6 sm:size-7" aria-hidden />
          </Button>
          {index < questions.length - 1 ? (
            <Button
              type="button"
              size="icon"
              className="size-12 shrink-0 sm:size-14"
              aria-label="Selanjutnya"
              title="Selanjutnya"
              disabled={!selected || locked}
              onClick={() =>
                goQuestion(Math.min(questions.length - 1, index + 1))
              }
            >
              <ChevronRight className="size-6 sm:size-7" aria-hidden />
            </Button>
          ) : (
            <Button
              type="button"
              size="icon"
              className="size-12 shrink-0 sm:size-14"
              aria-label={completeLabel}
              title={completeLabel}
              disabled={!allAnswered || locked}
              onClick={() => {
                playUiSound("navigate");
                onComplete();
              }}
            >
              <ChevronRight className="size-6 sm:size-7" aria-hidden />
            </Button>
          )}
        </div>
        )}
      </div>
    </>
  );
}

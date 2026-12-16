"use client";

import { useEffect, type CSSProperties } from "react";
import { playUiSound } from "@/lib/ui-sounds";

type Props = {
  variant: "correct" | "incorrect";
  onDone: () => void;
  /** ms sebelum auto-tutup */
  durationMs?: number;
};

const STAR_COUNT_CORRECT = 80;
const DROP_COUNT_INCORRECT = 12;

function starStyle(i: number): CSSProperties {
  const left = ((i * 37 + 11) % 100) + (i % 7) * 0.2;
  const delay = ((i * 0.055) % 1.0).toFixed(2);
  const duration = (1.7 + (i % 8) * 0.32).toFixed(2);
  const size = 14 + (i % 9) * 6;
  const driftX = (i % 2 === 0 ? 1 : -1) * (40 + (i % 8) * 18);
  const driftY = -(110 + (i % 10) * 28);
  return {
    left: `${left}%`,
    top: `${48 + ((i * 19) % 45)}%`,
    width: size,
    height: size,
    animationDelay: `${delay}s`,
    animationDuration: `${duration}s`,
    ["--star-drift-x" as string]: `${driftX}px`,
    ["--star-drift-y" as string]: `${driftY}px`,
  };
}

function dropStyle(i: number): CSSProperties {
  const left = 12 + ((i * 23) % 76);
  const delay = (i * 0.08).toFixed(2);
  const size = 10 + (i % 5) * 4;
  return {
    left: `${left}%`,
    top: `${18 + (i % 4) * 8}%`,
    width: size,
    height: size,
    animationDelay: `${delay}s`,
  };
}

export function AssessmentFeedbackOverlay({
  variant,
  onDone,
  durationMs,
}: Props) {
  const isCorrect = variant === "correct";
  const ms = durationMs ?? (isCorrect ? 2800 : 2000);

  useEffect(() => {
    playUiSound(isCorrect ? "correct" : "incorrect");
    const id = window.setTimeout(onDone, ms);
    return () => window.clearTimeout(id);
  }, [ms, isCorrect, onDone]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-live="polite"
      aria-label={isCorrect ? "Bagus" : "Salah"}
      className={`asesmen-feedback-overlay fixed inset-0 z-50 flex items-center justify-center ${
        isCorrect
          ? "asesmen-feedback-overlay--correct"
          : "asesmen-feedback-overlay--incorrect"
      }`}
      onClick={onDone}
      onKeyDown={(e) => {
        if (e.key === "Escape" || e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          onDone();
        }
      }}
      tabIndex={0}
    >
      {isCorrect ? (
        <div
          className="asesmen-feedback-stars pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden
        >
          {Array.from({ length: STAR_COUNT_CORRECT }, (_, i) => (
            <span
              key={i}
              className="asesmen-feedback-star"
              style={starStyle(i)}
            />
          ))}
        </div>
      ) : (
        <div
          className="asesmen-feedback-drops pointer-events-none absolute inset-0 overflow-hidden"
          aria-hidden
        >
          {Array.from({ length: DROP_COUNT_INCORRECT }, (_, i) => (
            <span
              key={i}
              className="asesmen-feedback-drop"
              style={dropStyle(i)}
            />
          ))}
        </div>
      )}

      <div
        className={`asesmen-feedback-card relative z-10 mx-4 max-w-sm rounded-3xl px-8 py-9 text-center ring-2 backdrop-blur-sm ${
          isCorrect
            ? "asesmen-feedback-card--correct bg-[var(--surface,#ffffff)]/95 ring-[var(--success,#2f6f4e)]/45"
            : "asesmen-feedback-card--incorrect bg-[#fdf6f6]/97 ring-[var(--danger,#9b2c2c)]/40"
        }`}
      >
        <p
          className={`text-4xl font-semibold tracking-tight sm:text-5xl ${
            isCorrect
              ? "text-[var(--success,#2f6f4e)]"
              : "text-[var(--danger,#9b2c2c)]"
          }`}
        >
          {isCorrect ? "Bagus!" : "Salah"}
        </p>
        <p
          className={`mt-3 text-base sm:text-lg ${
            isCorrect
              ? "text-[var(--cermin-muted,#5c6b73)]"
              : "text-[#7a4545]"
          }`}
        >
          {isCorrect
            ? "Hebat — jawabanmu sudah tepat."
            : "Tidak apa-apa. Kita lanjut pelan-pelan."}
        </p>
      </div>
    </div>
  );
}

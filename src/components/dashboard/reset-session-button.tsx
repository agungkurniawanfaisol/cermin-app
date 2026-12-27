"use client";

import { useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ClipboardCheck, RotateCcw } from "lucide-react";
import {
  resetAllLearningSessions,
  resetLearningSession,
} from "@/server/actions/sessions";

const iconButtonClass =
  "inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] text-[var(--cermin-accent,#3d7c6b)] hover:bg-[var(--accent-soft,#e6f2ee)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2";

export function SessionReviewLink({ sessionId }: { sessionId: string }) {
  return (
    <Link
      href={`/dashboard/sesi/ulasan/${sessionId}`}
      aria-label="Ulasan"
      title="Ulasan"
      className={iconButtonClass}
    >
      <ClipboardCheck className="size-5" aria-hidden />
    </Link>
  );
}

const CONFIRM =
  "Reset sesi ini? Waktu, jawaban, dan catatan hilang. Sesi mulai lagi dari Pretest.";

export function ResetSessionButton({ sessionId }: { sessionId: string }) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm(CONFIRM)) return;
    setError(null);
    startTransition(async () => {
      const result = await resetLearningSession({ sessionId });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.refresh();
    });
  }

  return (
    <div className="flex flex-col items-end gap-1">
      <button
        type="button"
        aria-label="Reset sesi"
        title="Reset sesi"
        disabled={pending}
        onClick={onClick}
        className={`${iconButtonClass} disabled:cursor-not-allowed disabled:opacity-60`}
      >
        <RotateCcw className="size-5" aria-hidden />
      </button>
      {error ? (
        <p className="max-w-40 text-right text-xs text-[var(--danger,#9b2c2c)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

const CONFIRM_ALL =
  "Reset semua sesi? Waktu, jawaban, dan catatan setiap murid hilang. Semua sesi mulai lagi dari Pretest.";

export function ResetAllSessionsButton() {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onClick() {
    if (!window.confirm(CONFIRM_ALL)) return;
    setError(null);
    startTransition(async () => {
      const result = await resetAllLearningSessions();
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (result.data.count === 0 && result.data.skipped === 0) {
        setError("Tidak ada sesi untuk direset.");
        return;
      }
      if (result.data.skipped > 0) {
        setError(
          `${result.data.skipped} murid masih punya sesi terbuka lain.`,
        );
      }
      router.refresh();
    });
  }

  return (
    <div className="flex w-full flex-col gap-1 sm:w-auto sm:items-end">
      <button
        type="button"
        disabled={pending}
        onClick={onClick}
        className="inline-flex min-h-11 w-full cursor-pointer items-center justify-center rounded-lg border border-[var(--danger,#9b2c2c)] bg-[var(--surface,#ffffff)] px-4 text-sm font-medium text-[var(--danger,#9b2c2c)] hover:bg-[color-mix(in_srgb,var(--danger,#9b2c2c)_8%,white)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
      >
        {pending ? "Mereset…" : "Reset semua"}
      </button>
      {error ? (
        <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}

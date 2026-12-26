"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { RotateCcw } from "lucide-react";
import { resetLearningSession } from "@/server/actions/sessions";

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
        className="inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-lg border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] text-[var(--cermin-accent,#3d7c6b)] hover:bg-[var(--accent-soft,#e6f2ee)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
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

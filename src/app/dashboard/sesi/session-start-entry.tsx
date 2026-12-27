"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { enterSessionFullscreen } from "@/lib/session-fullscreen";
import { ResetSessionButton } from "@/components/dashboard/reset-session-button";
import { startOrResumeStudentSession } from "@/server/actions/sessions";
import type { StudentForSessionStart } from "@/server/actions/students";

function studentCardClass(status: StudentForSessionStart["sessionStatus"]): string {
  const base =
    "cermin-hover-card relative flex min-h-24 w-full flex-col rounded-2xl border text-center shadow-sm transition-[border-color,box-shadow,background-color] duration-200 motion-reduce:transition-none";
  if (status === "done") {
    return `${base} border-[var(--success,#2f6f4e)]/35 bg-[color-mix(in_srgb,var(--success,#2f6f4e)_8%,white)]`;
  }
  if (status === "open") {
    return `${base} border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]`;
  }
  if (status === "pretest") {
    return `${base} border-[#c4b48a] bg-[#fbf6ea]`;
  }
  return `${base} border-[var(--cermin-border,#d9e2ec)] bg-white`;
}

function studentAvatarClass(
  status: StudentForSessionStart["sessionStatus"],
): string {
  const base =
    "inline-flex size-12 items-center justify-center rounded-xl text-lg font-bold tracking-wide sm:size-14 sm:text-xl";
  if (status === "done") {
    return `${base} bg-[color-mix(in_srgb,var(--success,#2f6f4e)_16%,white)] text-[var(--success,#2f6f4e)]`;
  }
  if (status === "open") {
    return `${base} bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]`;
  }
  if (status === "pretest") {
    return `${base} bg-[#f3e6c4] text-[#6b5420]`;
  }
  return `${base} bg-[var(--bg,#f7f4ef)] text-[var(--cermin-muted,#5c6b73)]`;
}

function statusLabel(status: StudentForSessionStart["sessionStatus"]): string {
  if (status === "done") return "Selesai";
  if (status === "open") return "Berjalan";
  if (status === "pretest") return "Pretest";
  return "Belum mulai";
}

function statusPillClass(status: StudentForSessionStart["sessionStatus"]): string {
  const base = "rounded-md px-2 py-0.5 text-[11px] font-semibold sm:text-xs";
  if (status === "done") {
    return `${base} bg-[color-mix(in_srgb,var(--success,#2f6f4e)_16%,white)] text-[var(--success,#2f6f4e)]`;
  }
  if (status === "open") {
    return `${base} bg-white/80 text-[var(--focus,#0b6e4f)]`;
  }
  if (status === "pretest") {
    return `${base} bg-white text-[#6b5420]`;
  }
  return `${base} bg-[var(--bg,#f7f4ef)] text-[var(--cermin-muted,#5c6b73)]`;
}

export function SessionStartEntry({
  hasStudents,
  hasPublishedStories,
  students = [],
}: {
  hasStudents: boolean;
  hasPublishedStories: boolean;
  students?: StudentForSessionStart[];
}) {
  const router = useRouter();
  const [error, setError] = useState<string | null>(null);
  const [pendingId, setPendingId] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  function onPickStudent(studentId: string) {
    setError(null);
    setPendingId(studentId);
    void enterSessionFullscreen();
    startTransition(async () => {
      const result = await startOrResumeStudentSession({ studentId });
      setPendingId(null);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      router.push(`/sesi/jalankan/${result.data.id}`);
    });
  }

  if (!hasStudents) {
    return (
      <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white px-5 py-6 text-center sm:px-8 sm:py-8 landscape:py-4">
        <p className="text-sm sm:text-base text-[var(--cermin-muted,#5c6b73)]">
          Belum ada murid yang dapat Anda akses. Minta admin menugaskan atau
          menautkan murid terlebih dahulu.
        </p>
      </div>
    );
  }

  if (!hasPublishedStories) {
    return (
      <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white px-5 py-6 text-center sm:px-8 sm:py-8 landscape:py-4">
        <p className="text-sm sm:text-base text-[var(--cermin-muted,#5c6b73)]">
          Belum ada cerita terbit untuk sesi.
        </p>
        <Link
          href="/dashboard/cerita"
          className="mt-3 inline-flex min-h-11 items-center font-medium text-[var(--cermin-accent,#3d7c6b)] underline-offset-2 hover:underline"
        >
          Kelola cerita
        </Link>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white/90 shadow-[0_12px_32px_-24px_color-mix(in_srgb,var(--cermin-accent,#3d7c6b)_35%,transparent)] backdrop-blur-[1px]">
      <div
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_80%_70%_at_50%_0%,var(--accent-soft,#e6f2ee)_0%,transparent_65%)]"
        aria-hidden
      />
      <div className="relative flex flex-col gap-4 px-5 py-6 sm:gap-6 sm:px-8 sm:py-8 landscape:px-6 landscape:py-4">
        <h2 className="text-center text-xl font-semibold text-[var(--text,#1f2933)] landscape:text-left sm:text-2xl">
          Pilih murid
        </h2>

        {error ? (
          <p
            className="text-center text-sm text-[var(--danger,#9b2c2c)]"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        <ul
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          aria-label="Daftar murid"
        >
          {students.map((s) => {
            const label = statusLabel(s.sessionStatus);
            return (
              <li key={s.id} className={`relative sm:min-h-28 ${studentCardClass(s.sessionStatus)}`}>
                <button
                  type="button"
                  disabled={pending}
                  onClick={() => onPickStudent(s.id)}
                  className={`flex min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-1.5 px-3 text-center focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 disabled:opacity-60 sm:min-h-28 ${s.latestSessionId ? "py-4 pt-10" : "py-4"}`}
                >
                  <span className={studentAvatarClass(s.sessionStatus)}>
                    {s.initials}
                  </span>
                  <span className={statusPillClass(s.sessionStatus)}>{label}</span>
                  <span className="sr-only">
                    {pendingId === s.id
                      ? `Membuka sesi untuk ${s.initials}`
                      : s.sessionStatus === "done"
                        ? `${s.initials}, sesi terakhir selesai`
                        : s.sessionStatus === "open"
                          ? `${s.initials}, sesi sedang berjalan`
                          : s.sessionStatus === "pretest"
                            ? `${s.initials}, sesi di pretest`
                            : `Mulai sesi untuk ${s.initials}`}
                  </span>
                </button>
                {s.latestSessionId ? (
                  <div className="absolute top-1.5 right-1.5">
                    <ResetSessionButton sessionId={s.latestSessionId} />
                  </div>
                ) : null}
                {s.latestSessionId ? (
                  <Link
                    href={`/dashboard/sesi/ulasan/${s.latestSessionId}`}
                    className="inline-flex min-h-11 items-center justify-center border-t border-[var(--cermin-border,#d9e2ec)] px-3 text-sm font-medium text-[var(--cermin-accent,#3d7c6b)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2"
                  >
                    Ulasan
                  </Link>
                ) : null}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}

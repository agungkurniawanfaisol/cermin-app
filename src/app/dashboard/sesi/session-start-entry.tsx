"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Play } from "lucide-react";

type StudentOption = { id: string; initials: string; displayName?: string };

export function SessionStartEntry({
  hasStudents,
  hasPublishedStories,
  students = [],
}: {
  hasStudents: boolean;
  hasPublishedStories: boolean;
  students?: StudentOption[];
}) {
  const router = useRouter();
  const [studentId, setStudentId] = useState("");

  const canStart = useMemo(
    () => Boolean(studentId) && students.some((s) => s.id === studentId),
    [studentId, students],
  );

  const mulaiHref = canStart
    ? `/sesi/mulai?step=category&studentId=${encodeURIComponent(studentId)}`
    : "/sesi/mulai?step=category";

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
      <div className="relative flex flex-col gap-4 px-5 py-6 sm:gap-6 sm:px-10 sm:py-10 landscape:px-6 landscape:py-4">
        <div className="flex flex-col items-center text-center landscape:items-start landscape:text-left">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[var(--cermin-accent,#3d7c6b)] uppercase">
            Siap belajar bersama
          </p>
          <h2 className="mt-0.5 max-w-md text-xl sm:text-3xl font-semibold text-[var(--text,#1f2933)]">
            Mulai sesi cerita sosial
          </h2>
          <p className="mt-1 max-w-lg text-xs sm:text-base text-[var(--cermin-muted,#5c6b73)]">
            Pilih murid dulu, lalu kategori cerita di layar penuh.
          </p>
        </div>

        <div className="mx-auto w-full max-w-md landscape:mx-0">
          <label
            htmlFor="sesi-entry-student"
            className="block text-sm font-medium text-[var(--text,#1f2933)]"
          >
            Murid
          </label>
          <select
            id="sesi-entry-student"
            name="studentId"
            value={studentId}
            onChange={(e) => setStudentId(e.target.value)}
            className="mt-2 flex min-h-11 w-full cursor-pointer rounded-lg border border-[var(--cermin-border,#d9e2ec)] bg-white px-3 text-base text-[var(--text,#1f2933)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2"
          >
            <option value="">Pilih murid…</option>
            {students.map((s) => (
              <option key={s.id} value={s.id}>
                {s.initials}
              </option>
            ))}
          </select>
        </div>

        <div className="flex justify-center landscape:justify-start">
          <button
            type="button"
            disabled={!canStart}
            onClick={() => {
              if (!canStart) return;
              router.push(mulaiHref);
            }}
            className="group inline-flex min-h-11 shrink-0 items-center justify-center gap-2 rounded-full bg-[var(--cermin-accent,#3d7c6b)] px-6 text-sm font-semibold text-white shadow-[0_8px_22px_-10px_color-mix(in_srgb,var(--cermin-accent,#3d7c6b)_45%,transparent)] transition-[transform,background-color,opacity] duration-200 hover:bg-[var(--focus,#0b6e4f)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-50 motion-reduce:transition-none motion-reduce:active:scale-100 sm:min-h-14 sm:min-w-[13rem] sm:px-7 sm:text-lg"
          >
            <span className="flex size-8 items-center justify-center rounded-full bg-white/20 sm:size-10">
              <Play className="size-3.5 fill-current sm:size-5" aria-hidden />
            </span>
            Mulai Sesi
          </button>
        </div>
      </div>
    </div>
  );
}

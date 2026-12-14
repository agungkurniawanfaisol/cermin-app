"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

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
        <div className="flex flex-col items-center text-center landscape:items-start landscape:text-left">
          <p className="text-xs sm:text-sm font-medium tracking-wide text-[var(--cermin-accent,#3d7c6b)] uppercase">
            Siap belajar bersama
          </p>
          <h2 className="mt-0.5 max-w-md text-xl sm:text-3xl font-semibold text-[var(--text,#1f2933)]">
            Pilih murid
          </h2>
          <p className="mt-1 max-w-lg text-xs sm:text-base text-[var(--cermin-muted,#5c6b73)]">
            Ketuk kartu inisial untuk mulai sesi.
          </p>
        </div>

        <ul
          className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5"
          aria-label="Daftar murid"
        >
          {students.map((s) => (
            <li key={s.id}>
              <button
                type="button"
                onClick={() =>
                  router.push(
                    `/sesi/mulai?step=category&studentId=${encodeURIComponent(s.id)}`,
                  )
                }
                className="cermin-hover-card flex min-h-24 w-full cursor-pointer flex-col items-center justify-center gap-1 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white px-3 py-4 text-center shadow-sm transition-[border-color,box-shadow,transform] duration-200 hover:border-[var(--cermin-accent,#3d7c6b)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 sm:min-h-28"
              >
                <span className="inline-flex size-12 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-lg font-bold tracking-wide text-[var(--cermin-accent,#3d7c6b)] sm:size-14 sm:text-xl">
                  {s.initials}
                </span>
                <span className="sr-only">Mulai sesi untuk {s.initials}</span>
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

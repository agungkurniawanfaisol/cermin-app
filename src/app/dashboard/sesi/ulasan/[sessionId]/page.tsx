import Link from "next/link";
import { ClientRedirect } from "@/components/ui/client-redirect";
import { formatDateTimeId } from "@/lib/format-date";
import type { ReviewBlock, ReviewGap } from "@/lib/session-review";
import { AuthzError } from "@/server/policies/access";
import { getSessionReview } from "@/server/queries/session-review";

function formatDuration(ms: number | null): string {
  if (ms == null || ms < 0) return "—";
  const minutes = Math.round(ms / 60_000);
  if (minutes < 1) return "kurang dari 1 mnt";
  if (minutes < 60) return `${minutes} mnt`;
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;
  return rest === 0 ? `${hours} jam` : `${hours} jam ${rest} mnt`;
}

function ScoreBar({
  label,
  correct,
  total,
}: {
  label: string;
  correct: number;
  total: number;
}) {
  const percent = total > 0 ? Math.round((correct / total) * 100) : 0;
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-[var(--text,#1f2933)]">{label}</span>
        <span className="text-[var(--cermin-muted,#5c6b73)]">
          {total > 0 ? `${correct} benar dari ${total}` : "Belum ada jawaban"}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--accent-soft,#e6f2ee)]"
        role="img"
        aria-label={
          total > 0
            ? `${label}: ${correct} benar dari ${total}`
            : `${label}: belum ada jawaban`
        }
      >
        <div
          className="h-full rounded-full bg-[var(--accent,#3d7c6b)]"
          style={{ width: `${percent}%` }}
        />
      </div>
    </div>
  );
}

function gapAfter(gaps: ReviewGap[], blockId: string): ReviewGap | undefined {
  return gaps.find((gap) => gap.afterBlockId === blockId);
}

export default async function SessionReviewPage({
  params,
}: {
  params: Promise<{ sessionId: string }>;
}) {
  const { sessionId } = await params;
  let review;
  try {
    review = await getSessionReview(sessionId);
  } catch (error) {
    if (error instanceof AuthzError) {
      return (
        <ClientRedirect
          href="/dashboard/sesi"
          message={
            error.status === 404
              ? "Sesi tidak ditemukan…"
              : "Mengalihkan ke Sesi…"
          }
          variant="page"
        />
      );
    }
    throw error;
  }

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-4 px-4 py-4 sm:px-6 sm:py-8">
      <Link
        href="/dashboard/sesi?tab=riwayat"
        className="inline-flex min-h-11 items-center text-sm text-[var(--cermin-accent,#3d7c6b)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2"
      >
        ← Kembali ke sesi
      </Link>
      <header className="flex flex-col gap-1">
        <h1 className="text-xl font-semibold text-[var(--text,#1f2933)] sm:text-3xl">
          Ulasan {review.student.initials}
        </h1>
        <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
          {review.student.displayName} · {review.ledByName}
        </p>
        <p className="text-sm text-[var(--text,#1f2933)]">
          {formatDateTimeId(review.startedAt)}
          {review.endedAt ? ` – ${formatDateTimeId(review.endedAt)}` : ""}
          {" · "}
          {formatDuration(review.durationMs)}
          {review.open ? " · Masih berjalan" : ""}
        </p>
      </header>

      <section className="flex flex-col gap-4 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-4">
        <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
          Skor
        </h2>
        {review.blocks
          .filter((block) => block.kind !== "notes")
          .map((block) => (
            <ScoreBar
              key={block.id}
              label={block.title}
              correct={block.correct}
              total={block.total}
            />
          ))}
      </section>

      <section className="flex flex-col gap-3">
        <h2 className="text-base font-semibold text-[var(--text,#1f2933)]">
          Waktu
        </h2>
        <ol className="flex flex-col gap-3">
          {review.blocks.map((block) => (
            <TimelineItem
              key={block.id}
              block={block}
              gap={gapAfter(review.gaps, block.id)}
            />
          ))}
        </ol>
      </section>
    </main>
  );
}

function TimelineItem({
  block,
  gap,
}: {
  block: ReviewBlock;
  gap?: ReviewGap;
}) {
  return (
    <li className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-4">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-base font-semibold text-[var(--text,#1f2933)]">
          {block.title}
        </h3>
        <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
          {formatDuration(block.durationMs)}
        </p>
      </div>
      <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
        {block.startedAt ? formatDateTimeId(block.startedAt) : "Belum mulai"}
        {block.endedAt && block.startedAt?.getTime() !== block.endedAt.getTime()
          ? ` – ${formatDateTimeId(block.endedAt)}`
          : ""}
      </p>
      {block.kind !== "notes" && block.answers.length > 0 ? (
        <ul className="mt-3 flex flex-col gap-2">
          {block.answers.map((answer, index) => (
            <li
              key={`${answer.answeredAt.toISOString()}-${index}`}
              className="text-sm text-[var(--text,#1f2933)]"
            >
              <span className="block">{answer.prompt}</span>
              <span
                className={
                  answer.isCorrect
                    ? "text-[var(--success,#2f6f4e)]"
                    : "text-[var(--danger,#9b2c2c)]"
                }
              >
                {answer.selectedLabel}
                {answer.isCorrect ? " · benar" : " · salah"}
              </span>
            </li>
          ))}
        </ul>
      ) : null}
      {block.kind === "notes" ? (
        block.notes.length > 0 ? (
          <ul className="mt-3 flex flex-col gap-2">
            {block.notes.map((note) => (
              <li key={note.id} className="text-sm text-[var(--text,#1f2933)]">
                <span className="block whitespace-pre-wrap">{note.note}</span>
                <span className="text-[var(--cermin-muted,#5c6b73)]">
                  {formatDateTimeId(note.recordedAt)} · {note.recordedByName}
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-2 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Belum ada catatan.
          </p>
        )
      ) : null}
      {gap ? (
        <p className="mt-3 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Terhenti, lalu lanjut setelah {formatDuration(gap.durationMs)}.
        </p>
      ) : null}
    </li>
  );
}

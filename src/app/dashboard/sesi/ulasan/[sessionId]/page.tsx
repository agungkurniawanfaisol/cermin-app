import Link from "next/link";
import { Check, X } from "lucide-react";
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

function percent(correct: number, total: number): number {
  return total > 0 ? Math.round((correct / total) * 100) : 0;
}

function gapAfter(gaps: ReviewGap[], blockId: string): ReviewGap | undefined {
  return gaps.find((gap) => gap.afterBlockId === blockId);
}

function compareLine(pretest: ReviewBlock, posttest: ReviewBlock): string {
  if (pretest.total === 0 || posttest.total === 0) {
    return "Pretest atau posttest belum lengkap.";
  }
  const delta = posttest.correct - pretest.correct;
  if (pretest.total === posttest.total) {
    if (delta > 0) {
      return `Posttest bertambah ${delta} jawaban benar dibanding pretest.`;
    }
    if (delta < 0) {
      return `Posttest berkurang ${Math.abs(delta)} jawaban benar dibanding pretest.`;
    }
    return "Jumlah benar pretest dan posttest sama.";
  }
  const shift = percent(posttest.correct, posttest.total) - percent(pretest.correct, pretest.total);
  if (shift > 0) return `Persen benar posttest naik ${shift} poin.`;
  if (shift < 0) return `Persen benar posttest turun ${Math.abs(shift)} poin.`;
  return "Persen benar pretest dan posttest sama.";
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

  const pretest = review.blocks.find((block) => block.kind === "pretest");
  const posttest = review.blocks.find((block) => block.kind === "posttest");
  const stories = review.blocks.filter((block) => block.kind === "story" && block.total > 0);
  const hardest = [...stories].sort(
    (a, b) =>
      a.correct / a.total - b.correct / b.total ||
      a.title.localeCompare(b.title, "id"),
  )[0];

  return (
    <main className="w-full flex-1 px-4 py-4 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <div className="flex w-full flex-col gap-6">
        <Link
          href="/dashboard/sesi?tab=riwayat"
          className="inline-flex min-h-11 w-fit items-center text-sm text-[var(--cermin-accent,#3d7c6b)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2"
        >
          Kembali ke sesi
        </Link>

        <header className="flex flex-col gap-3">
          <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
            <h1 className="text-balance text-xl font-semibold text-[var(--text,#1f2933)] sm:text-3xl">
              Ulasan {review.student.initials}
            </h1>
            <p className="text-sm font-medium text-[var(--text,#1f2933)]">
              {review.open ? "Masih berjalan" : "Selesai"}
              <span className="text-[var(--cermin-muted,#5c6b73)]">
                {" "}
                · {formatDuration(review.durationMs)}
              </span>
            </p>
          </div>
          <p className="max-w-[70ch] text-base leading-relaxed text-[var(--text,#1f2933)]">
            {review.student.displayName}, dipandu {review.ledByName}.{" "}
            {pretest && posttest ? compareLine(pretest, posttest) : null}{" "}
            {hardest
              ? `Evaluasi terendah: ${hardest.title}, ${hardest.correct} benar dari ${hardest.total}.`
              : "Belum ada evaluasi cerita."}
          </p>
          <p className="text-sm tabular-nums text-[var(--cermin-muted,#5c6b73)]">
            {formatDateTimeId(review.startedAt)}
            {review.endedAt ? ` – ${formatDateTimeId(review.endedAt)}` : ""}
          </p>
        </header>

        {pretest && posttest ? (
          <section
            aria-label="Perbandingan pretest dan posttest"
            className="grid gap-4 sm:grid-cols-2"
          >
            <ScoreReadout block={pretest} />
            <ScoreReadout block={posttest} />
          </section>
        ) : null}

        <section className="flex flex-col gap-4">
          <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
            Jalannya sesi
          </h2>
          <ol className="flex flex-col gap-4">
            {review.blocks.map((block, index) => {
              const previous = review.blocks[index - 1];
              const showStoryHeading =
                block.kind === "story" && previous?.kind !== "story";
              return (
                <li key={block.id} className="flex flex-col gap-4">
                  {showStoryHeading ? (
                    <h3 className="pt-2 text-base font-semibold text-[var(--text,#1f2933)]">
                      Evaluasi tiap cerita
                    </h3>
                  ) : null}
                  <BlockRow
                    block={block}
                    gap={gapAfter(review.gaps, block.id)}
                  />
                </li>
              );
            })}
          </ol>
        </section>
      </div>
    </main>
  );
}

function ScoreReadout({ block }: { block: ReviewBlock }) {
  const value = percent(block.correct, block.total);
  return (
    <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5 sm:p-6">
      <div className="flex items-baseline justify-between gap-3">
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          {block.title}
        </h2>
        <p className="text-sm tabular-nums text-[var(--cermin-muted,#5c6b73)]">
          {block.total > 0 ? `${value}%` : "—"}
        </p>
      </div>
      <p className="mt-1 text-sm text-[var(--text,#1f2933)]">
        {block.total > 0
          ? `${block.correct} benar dari ${block.total}`
          : "Belum ada jawaban"}
      </p>
      <div
        className="mt-3 h-2.5 overflow-hidden rounded-full"
        style={{ backgroundColor: "var(--border, #d9e2ec)" }}
        role="img"
        aria-label={
          block.total > 0
            ? `${block.title}: ${block.correct} benar dari ${block.total}`
            : `${block.title}: belum ada jawaban`
        }
      >
        <div
          className="h-full rounded-full"
          style={{
            width: block.total > 0 ? `${value}%` : "0%",
            backgroundColor: "var(--accent, #3d7c6b)",
          }}
        />
      </div>
    </div>
  );
}

function BlockRow({
  block,
  gap,
}: {
  block: ReviewBlock;
  gap?: ReviewGap;
}) {
  const when = block.startedAt
    ? `${formatDateTimeId(block.startedAt)}${
        block.endedAt && block.startedAt.getTime() !== block.endedAt.getTime()
          ? ` – ${formatDateTimeId(block.endedAt)}`
          : ""
      }`
    : "Belum mulai";
  const count =
    block.kind === "notes"
      ? block.notes.length > 0
        ? `${block.notes.length} catatan`
        : "Belum ada catatan"
      : block.total > 0
        ? `${block.correct} benar dari ${block.total}`
        : "Belum ada jawaban";

  return (
    <article className="flex flex-col gap-3 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5 sm:p-6">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <h3 className="text-base font-semibold text-[var(--text,#1f2933)]">
          {block.kind === "story" ? block.title : headingFor(block)}
        </h3>
        <p className="text-sm tabular-nums text-[var(--cermin-muted,#5c6b73)]">
          {formatDuration(block.durationMs)}
        </p>
      </div>
      <p className="text-sm leading-relaxed text-[var(--text,#1f2933)]">{count}</p>
      <p className="text-sm tabular-nums leading-relaxed text-[var(--cermin-muted,#5c6b73)]">
        {when}
      </p>
      <AnswerList block={block} />
      {gap ? (
        <p className="border-t border-[var(--cermin-border,#d9e2ec)] pt-3 text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)]">
          Jeda {formatDuration(gap.durationMs)}, lalu lanjut.
        </p>
      ) : null}
    </article>
  );
}

function headingFor(block: ReviewBlock): string {
  if (block.kind === "pretest") return "Pretest";
  if (block.kind === "posttest") return "Posttest";
  if (block.kind === "notes") return "Catatan";
  return block.title;
}

function AnswerList({ block }: { block: ReviewBlock }) {
  if (block.kind === "notes") {
    if (block.notes.length === 0) return null;
    return (
      <ul className="mt-3 flex flex-col gap-3">
        {block.notes.map((note) => (
          <li key={note.id} className="text-sm leading-relaxed text-[var(--text,#1f2933)]">
            <p className="whitespace-pre-wrap">{note.note}</p>
            <p className="mt-1 text-[var(--cermin-muted,#5c6b73)]">
              {formatDateTimeId(note.recordedAt)} · {note.recordedByName}
            </p>
          </li>
        ))}
      </ul>
    );
  }
  if (block.answers.length === 0) return null;
  return (
    <details className="group mt-3">
      <summary className="flex min-h-11 cursor-pointer list-none items-center text-sm font-medium text-[var(--cermin-accent,#3d7c6b)] underline-offset-4 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden">
        Lihat {block.answers.length} jawaban
      </summary>
      <ul className="mt-2 flex flex-col">
        {block.answers.map((answer, index) => (
          <li
            key={`${answer.answeredAt.toISOString()}-${index}`}
            className="grid gap-1 border-t border-[var(--cermin-border,#d9e2ec)] py-3 sm:grid-cols-[minmax(0,1fr)_16rem] sm:gap-4"
          >
            <p className="text-sm leading-relaxed text-[var(--text,#1f2933)]">
              {answer.prompt}
            </p>
            <p className="flex items-start gap-2 text-sm text-[var(--text,#1f2933)]">
              {answer.isCorrect ? (
                <Check
                  className="mt-0.5 size-4 shrink-0 text-[var(--success,#2f6f4e)]"
                  aria-hidden
                />
              ) : (
                <X
                  className="mt-0.5 size-4 shrink-0 text-[var(--danger,#9b2c2c)]"
                  aria-hidden
                />
              )}
              <span>
                <span className="font-medium">
                  {answer.isCorrect ? "Benar" : "Salah"}
                </span>
                {". "}
                {answer.selectedLabel}
              </span>
            </p>
          </li>
        ))}
      </ul>
    </details>
  );
}

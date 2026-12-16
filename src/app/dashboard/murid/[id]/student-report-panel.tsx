import Link from "next/link";
import {
  ArrowDownRight,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  Clock3,
  FileText,
  Layers,
  Minus,
  Sparkles,
  XCircle,
} from "lucide-react";
import { formatDateTimeId } from "@/lib/format-date";
import type {
  PhaseBucket,
  StudentLearningReport,
  StudentReportAnswer,
  StudentReportSession,
} from "@/server/queries/student-report";

const PHASE_LABEL: Record<string, string> = {
  PRETEST: "Pretest",
  DOMAIN: "Domain",
  QUIZ: "Kuis",
  POSTTEST: "Posttest",
  NOTES: "Catatan",
  DONE: "Selesai",
};

function pct(correct: number, total: number): number | null {
  if (total <= 0) return null;
  return Math.round((correct / total) * 100);
}

function scoreText(correct: number, total: number): string {
  if (total === 0) return "Belum ada data";
  return `${correct} benar · ${total - correct} salah · ${pct(correct, total)}%`;
}

function deltaLabel(delta: number | null): string {
  if (delta == null) return "Belum bisa dibanding";
  if (delta === 0) return "Sama dengan pretest";
  if (delta > 0) return `Naik ${delta} poin vs pretest`;
  return `Turun ${Math.abs(delta)} poin vs pretest`;
}

/** Donut KPI — angka + label teks (bukan warna saja). */
function ScoreRing({
  label,
  correct,
  total,
  tone = "accent",
}: {
  label: string;
  correct: number;
  total: number;
  tone?: "accent" | "success" | "muted";
}) {
  const percent = pct(correct, total) ?? 0;
  const r = 36;
  const c = 2 * Math.PI * r;
  const offset = c - (percent / 100) * c;
  const stroke =
    tone === "success"
      ? "var(--success,#2f6f4e)"
      : tone === "muted"
        ? "var(--cermin-muted,#5c6b73)"
        : "var(--cermin-accent,#3d7c6b)";

  return (
    <div className="flex flex-col items-center gap-2 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 text-center shadow-[0_1px_0_rgba(31,41,51,0.04)]">
      <div className="relative size-[5.5rem]">
        <svg
          viewBox="0 0 96 96"
          className="size-full -rotate-90"
          role="img"
          aria-label={`${label}: ${scoreText(correct, total)}`}
        >
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="none"
            stroke="var(--cermin-border,#d9e2ec)"
            strokeWidth="8"
          />
          <circle
            cx="48"
            cy="48"
            r={r}
            fill="none"
            stroke={stroke}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={c}
            strokeDashoffset={total === 0 ? c : offset}
            className="transition-[stroke-dashoffset] duration-500 motion-reduce:transition-none"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-lg font-semibold tabular-nums text-[var(--text,#1f2933)]">
            {total === 0 ? "—" : `${percent}%`}
          </span>
        </div>
      </div>
      <div>
        <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
          {label}
        </p>
        <p className="mt-0.5 text-sm font-semibold tabular-nums text-[var(--text,#1f2933)]">
          {total === 0 ? "Belum ada" : `${correct}/${total}`}
        </p>
        <p className="text-xs text-[var(--cermin-muted,#5c6b73)]">
          {total === 0
            ? "—"
            : `${correct} benar · ${total - correct} salah`}
        </p>
      </div>
    </div>
  );
}

/** Waffle 5×4 — proporsi benar/salah dengan pola + legenda. */
function WaffleScore({
  label,
  correct,
  total,
}: {
  label: string;
  correct: number;
  total: number;
}) {
  const cells = 20;
  const filled =
    total <= 0 ? 0 : Math.round((correct / Math.max(total, 1)) * cells);
  const wrong =
    total <= 0 ? 0 : Math.min(cells - filled, Math.round(((total - correct) / total) * cells));
  const rest = cells - filled - wrong;
  const percent = pct(correct, total);

  return (
    <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 shadow-[0_1px_0_rgba(31,41,51,0.04)]">
      <div className="flex items-baseline justify-between gap-2">
        <p className="text-sm font-semibold text-[var(--text,#1f2933)]">{label}</p>
        <p className="text-sm tabular-nums text-[var(--cermin-muted,#5c6b73)]">
          {total === 0 ? "—" : `${percent}%`}
        </p>
      </div>
      <div
        className="mt-3 grid grid-cols-10 gap-1"
        role="img"
        aria-label={`${label}: ${scoreText(correct, total)}`}
      >
        {Array.from({ length: filled }, (_, i) => (
          <span
            key={`ok-${i}`}
            className="aspect-square rounded-sm bg-[var(--cermin-accent,#3d7c6b)]"
            title="Benar"
          />
        ))}
        {Array.from({ length: wrong }, (_, i) => (
          <span
            key={`no-${i}`}
            className="aspect-square rounded-sm bg-[var(--danger,#9b2c2c)]/35"
            style={{
              backgroundImage:
                "repeating-linear-gradient(45deg, transparent, transparent 2px, rgba(155,44,44,0.35) 2px, rgba(155,44,44,0.35) 4px)",
            }}
            title="Salah"
          />
        ))}
        {Array.from({ length: rest }, (_, i) => (
          <span
            key={`empty-${i}`}
            className="aspect-square rounded-sm bg-[var(--cermin-border,#d9e2ec)]"
            title="Kosong"
          />
        ))}
      </div>
      <ul className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-[var(--cermin-muted,#5c6b73)]">
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-sm bg-[var(--cermin-accent,#3d7c6b)]"
            aria-hidden
          />
          Benar {correct}
        </li>
        <li className="inline-flex items-center gap-1.5">
          <span
            className="size-2.5 rounded-sm bg-[var(--danger,#9b2c2c)]/40"
            aria-hidden
          />
          Salah {Math.max(0, total - correct)}
        </li>
        <li className="tabular-nums">
          Total {total || "—"}
        </li>
      </ul>
    </div>
  );
}

function SegmentedBar({
  label,
  correct,
  total,
}: {
  label: string;
  correct: number;
  total: number;
}) {
  const percent = pct(correct, total) ?? 0;
  const wrongPct = total === 0 ? 0 : 100 - percent;

  return (
    <div className="space-y-2">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-[var(--text,#1f2933)]">{label}</span>
        <span className="tabular-nums text-[var(--cermin-muted,#5c6b73)]">
          {total === 0 ? "—" : `${correct}/${total} (${percent}%)`}
        </span>
      </div>
      <div
        className="flex h-3 overflow-hidden rounded-full bg-[var(--cermin-border,#d9e2ec)]"
        role="meter"
        aria-label={`${label}: ${scoreText(correct, total)}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={total === 0 ? 0 : percent}
      >
        {total > 0 ? (
          <>
            <div
              className="h-full bg-[var(--cermin-accent,#3d7c6b)] transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${percent}%` }}
            />
            <div
              className="h-full bg-[var(--danger,#9b2c2c)]/30 transition-[width] duration-300 motion-reduce:transition-none"
              style={{ width: `${wrongPct}%` }}
            />
          </>
        ) : null}
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  hint,
  icon: Icon,
}: {
  label: string;
  value: string;
  hint: string;
  icon: typeof ClipboardList;
}) {
  return (
    <div className="relative overflow-hidden rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 shadow-[0_1px_0_rgba(31,41,51,0.04)]">
      <span
        className="pointer-events-none absolute -right-4 -top-4 size-20 rounded-full bg-[var(--accent-soft,#e6f2ee)] opacity-70"
        aria-hidden
      />
      <div className="relative flex items-start gap-3">
        <span className="flex size-11 shrink-0 items-center justify-center rounded-2xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
            {label}
          </p>
          <p className="mt-0.5 text-xl font-semibold tabular-nums text-[var(--text,#1f2933)] sm:text-2xl">
            {value}
          </p>
          <p className="mt-0.5 text-xs leading-relaxed text-[var(--cermin-muted,#5c6b73)]">
            {hint}
          </p>
        </div>
      </div>
    </div>
  );
}

function DeltaChip({ delta }: { delta: number | null }) {
  if (delta == null) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cermin-border,#d9e2ec)] bg-white px-3 py-1.5 text-sm text-[var(--cermin-muted,#5c6b73)]">
        <Minus className="size-3.5" aria-hidden />
        Belum dibanding
      </span>
    );
  }
  if (delta > 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--success,#2f6f4e)]/25 bg-[var(--accent-soft,#e6f2ee)] px-3 py-1.5 text-sm font-medium text-[var(--success,#2f6f4e)]">
        <ArrowUpRight className="size-3.5" aria-hidden />
        +{delta}% vs pretest
      </span>
    );
  }
  if (delta < 0) {
    return (
      <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--danger,#9b2c2c)]/20 bg-[#fdf2f2] px-3 py-1.5 text-sm font-medium text-[var(--danger,#9b2c2c)]">
        <ArrowDownRight className="size-3.5" aria-hidden />
        {delta}% vs pretest
      </span>
    );
  }
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--cermin-border,#d9e2ec)] bg-white px-3 py-1.5 text-sm text-[var(--cermin-muted,#5c6b73)]">
      <Minus className="size-3.5" aria-hidden />
      0% vs pretest
    </span>
  );
}

function PhaseScoreCard({
  title,
  bucket,
  emphasize,
}: {
  title: string;
  bucket: PhaseBucket;
  emphasize?: boolean;
}) {
  const percent = pct(bucket.correct, bucket.total);
  return (
    <div
      className={`rounded-2xl border p-3 sm:p-4 ${
        emphasize
          ? "border-[var(--cermin-accent,#3d7c6b)]/35 bg-[var(--accent-soft,#e6f2ee)]"
          : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)]"
      }`}
    >
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
        {title}
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text,#1f2933)]">
        {bucket.total === 0 ? "—" : `${bucket.correct}/${bucket.total}`}
      </p>
      <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
        {bucket.total === 0
          ? "Belum ada data"
          : `${percent}% · ${bucket.correct} benar`}
      </p>
      {bucket.total > 0 ? (
        <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80">
          <div
            className="h-full rounded-full bg-[var(--cermin-accent,#3d7c6b)]"
            style={{ width: `${percent ?? 0}%` }}
          />
        </div>
      ) : null}
    </div>
  );
}

function AnswerCards({
  title,
  answers,
}: {
  title: string;
  answers: StudentReportAnswer[];
}) {
  if (answers.length === 0) {
    return (
      <div className="rounded-2xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-5 text-sm text-[var(--cermin-muted,#5c6b73)]">
        {title}: belum ada jawaban tersimpan.
      </div>
    );
  }

  const ok = answers.filter((a) => a.isCorrect).length;

  return (
    <section className="overflow-hidden rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white shadow-[0_1px_0_rgba(31,41,51,0.04)]">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-3">
        <h5 className="text-sm font-semibold text-[var(--text,#1f2933)]">
          {title}
        </h5>
        <p className="text-xs tabular-nums text-[var(--cermin-muted,#5c6b73)]">
          {ok}/{answers.length} benar ({pct(ok, answers.length)}%)
        </p>
      </div>
      <ol className="divide-y divide-[var(--cermin-border,#d9e2ec)]">
        {answers.map((a, i) => (
          <li
            key={`${a.phase}-${a.questionId}`}
            className={`px-4 py-3 sm:px-5 ${
              a.isCorrect
                ? "bg-white"
                : "bg-[color-mix(in_srgb,var(--danger,#9b2c2c)_4%,white)]"
            }`}
          >
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
                  Soal {i + 1}
                </p>
                <p className="mt-1 text-sm leading-relaxed text-[var(--text,#1f2933)]">
                  {a.prompt || "—"}
                </p>
                <dl className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs text-[var(--cermin-muted,#5c6b73)]">
                      Jawaban murid
                    </dt>
                    <dd className="font-medium text-[var(--text,#1f2933)]">
                      {a.selectedLabel}
                    </dd>
                  </div>
                  <div>
                    <dt className="text-xs text-[var(--cermin-muted,#5c6b73)]">
                      Kunci
                    </dt>
                    <dd className="text-[var(--cermin-muted,#5c6b73)]">
                      {a.correctLabel}
                    </dd>
                  </div>
                </dl>
              </div>
              <div className="flex shrink-0 flex-col items-start gap-1 sm:items-end">
                {a.isCorrect ? (
                  <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[var(--accent-soft,#e6f2ee)] px-3 text-sm font-medium text-[var(--success,#2f6f4e)]">
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                    Benar
                  </span>
                ) : (
                  <span className="inline-flex min-h-9 items-center gap-1.5 rounded-full bg-[#fdf2f2] px-3 text-sm font-medium text-[var(--danger,#9b2c2c)]">
                    <XCircle className="size-4 shrink-0" aria-hidden />
                    Salah
                  </span>
                )}
                <time className="text-xs text-[var(--cermin-muted,#5c6b73)]">
                  {formatDateTimeId(a.answeredAt)}
                </time>
              </div>
            </div>
          </li>
        ))}
      </ol>
    </section>
  );
}

function SessionReportCard({
  session,
  index,
  total,
}: {
  session: StudentReportSession;
  index: number;
  total: number;
}) {
  const domainTotal = session.domains.length;
  const domainDone = session.domainsCompleted;
  const prePct = pct(session.pretest.correct, session.pretest.total);
  const postPct = pct(session.posttest.correct, session.posttest.total);
  const delta =
    prePct != null && postPct != null ? postPct - prePct : null;

  return (
    <article className="overflow-hidden rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-white shadow-[0_8px_24px_rgba(31,41,51,0.04)]">
      <div className="border-b border-[var(--cermin-border,#d9e2ec)] bg-gradient-to-br from-[var(--accent-soft,#e6f2ee)] via-white to-[var(--bg,#f7f4ef)] px-4 py-5 sm:px-6">
        <header className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center rounded-full bg-[var(--cermin-accent,#3d7c6b)] px-2.5 py-1 text-xs font-semibold text-white">
                Sesi {index}/{total}
              </span>
              <DeltaChip delta={delta} />
            </div>
            <h3 className="mt-3 text-lg font-semibold text-[var(--text,#1f2933)] sm:text-xl">
              {formatDateTimeId(session.startedAt)}
            </h3>
            <ul className="mt-2 flex flex-wrap gap-x-3 gap-y-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
              <li>Dipandu {session.ledByName}</li>
              <li aria-hidden>·</li>
              <li>Fase {PHASE_LABEL[session.phase] ?? session.phase}</li>
              <li aria-hidden>·</li>
              <li>
                {session.endedAt
                  ? `Selesai ${formatDateTimeId(session.endedAt)}`
                  : "Masih berjalan"}
              </li>
              {session.durationMinutes != null ? (
                <>
                  <li aria-hidden>·</li>
                  <li className="inline-flex items-center gap-1">
                    <Clock3 className="size-3.5" aria-hidden />
                    {session.durationMinutes} menit
                  </li>
                </>
              ) : null}
            </ul>
            {delta != null ? (
              <p className="mt-2 text-sm text-[var(--text,#1f2933)]">
                {deltaLabel(delta)}
                <span className="text-[var(--cermin-muted,#5c6b73)]">
                  {" "}
                  (pretest {prePct}% → posttest {postPct}%)
                </span>
              </p>
            ) : null}
          </div>
          <Link
            href={`/sesi/jalankan/${session.id}`}
            className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center gap-2 rounded-xl bg-[var(--cermin-accent,#3d7c6b)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--focus,#0b6e4f)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
          >
            Buka hub sesi
            <ArrowRight className="size-4" aria-hidden />
          </Link>
        </header>
      </div>

      <div className="space-y-6 p-4 sm:p-6">
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4 sm:gap-3">
          <PhaseScoreCard title="Pretest" bucket={session.pretest} />
          <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-3 sm:p-4">
            <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
              Domain
            </p>
            <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text,#1f2933)]">
              {domainTotal === 0 ? "—" : `${domainDone}/${domainTotal}`}
            </p>
            <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
              {domainTotal === 0
                ? "Belum ada progres"
                : `${domainDone} selesai · ${domainTotal - domainDone} belum`}
            </p>
            {domainTotal > 0 ? (
              <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-white/80">
                <div
                  className="h-full rounded-full bg-[var(--cermin-accent,#3d7c6b)]"
                  style={{
                    width: `${pct(domainDone, domainTotal) ?? 0}%`,
                  }}
                />
              </div>
            ) : null}
          </div>
          <PhaseScoreCard title="Kuis" bucket={session.quiz} />
          <PhaseScoreCard
            title="Posttest"
            bucket={session.posttest}
            emphasize
          />
        </div>

        <div className="grid gap-3 md:grid-cols-2">
          <WaffleScore
            label="Pretest (proporsi)"
            correct={session.pretest.correct}
            total={session.pretest.total}
          />
          <WaffleScore
            label="Posttest (proporsi)"
            correct={session.posttest.correct}
            total={session.posttest.total}
          />
        </div>

        <div className="space-y-3 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-4">
          <p className="text-sm font-semibold text-[var(--text,#1f2933)]">
            Progress fase asesmen
          </p>
          <SegmentedBar
            label="Pretest"
            correct={session.pretest.correct}
            total={session.pretest.total}
          />
          <SegmentedBar
            label="Kuis"
            correct={session.quiz.correct}
            total={session.quiz.total}
          />
          <SegmentedBar
            label="Posttest"
            correct={session.posttest.correct}
            total={session.posttest.total}
          />
          <SegmentedBar
            label="Domain selesai"
            correct={domainDone}
            total={domainTotal}
          />
          <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs text-[var(--cermin-muted,#5c6b73)]">
            <li className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-full bg-[var(--cermin-accent,#3d7c6b)]"
                aria-hidden
              />
              Benar / selesai
            </li>
            <li className="inline-flex items-center gap-1.5">
              <span
                className="size-2.5 rounded-full bg-[var(--danger,#9b2c2c)]/30"
                aria-hidden
              />
              Salah / belum
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h4 className="text-sm font-semibold text-[var(--text,#1f2933)]">
            Detail jawaban
          </h4>
          <AnswerCards title="Pretest" answers={session.pretest.answers} />
          <AnswerCards title="Kuis" answers={session.quiz.answers} />
          <AnswerCards title="Posttest" answers={session.posttest.answers} />
        </div>

        <section aria-labelledby={`domain-${session.id}`}>
          <h4
            id={`domain-${session.id}`}
            className="text-sm font-semibold text-[var(--text,#1f2933)]"
          >
            Domain cerita ({domainDone}/{domainTotal || 0} selesai)
          </h4>
          {session.domains.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-4 text-sm text-[var(--cermin-muted,#5c6b73)]">
              Belum ada progres domain di sesi ini.
            </p>
          ) : (
            <ul className="mt-3 grid gap-2 sm:grid-cols-2">
              {session.domains.map((d) => (
                <li
                  key={d.categoryId}
                  className={`rounded-2xl border px-4 py-3 ${
                    d.completedAt
                      ? "border-[var(--success,#2f6f4e)]/20 bg-[var(--accent-soft,#e6f2ee)]"
                      : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)]"
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-medium text-[var(--text,#1f2933)]">
                        {d.categoryName}
                      </p>
                      <p className="mt-0.5 text-sm text-[var(--cermin-muted,#5c6b73)]">
                        {d.storyTitle}
                      </p>
                      <p className="mt-1 text-xs text-[var(--cermin-muted,#5c6b73)]">
                        Halaman {d.lastPageIndex + 1}
                        {d.completedAt
                          ? ` · ${formatDateTimeId(d.completedAt)}`
                          : ""}
                      </p>
                    </div>
                    {d.completedAt ? (
                      <span className="inline-flex items-center gap-1 text-xs font-medium text-[var(--success,#2f6f4e)]">
                        <CheckCircle2 className="size-4" aria-hidden />
                        Selesai
                      </span>
                    ) : (
                      <span className="text-xs text-[var(--cermin-muted,#5c6b73)]">
                        Belum
                      </span>
                    )}
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section aria-labelledby={`saran-${session.id}`}>
          <h4
            id={`saran-${session.id}`}
            className="text-sm font-semibold text-[var(--text,#1f2933)]"
          >
            Saran & catatan ({session.observationCount})
          </h4>
          {session.observations.length === 0 ? (
            <p className="mt-2 rounded-2xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-4 text-sm text-[var(--cermin-muted,#5c6b73)]">
              Belum ada catatan observasi untuk sesi ini.
            </p>
          ) : (
            <ul className="mt-3 space-y-2">
              {session.observations.map((o) => (
                <li
                  key={o.id}
                  className="rounded-2xl border-l-4 border-l-[var(--cermin-accent,#3d7c6b)] border-y border-r border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-3"
                >
                  <p className="text-sm leading-relaxed text-[var(--text,#1f2933)]">
                    {o.note}
                  </p>
                  <p className="mt-1 text-xs text-[var(--cermin-muted,#5c6b73)]">
                    {o.recordedByName} · {formatDateTimeId(o.recordedAt)}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </article>
  );
}

export function StudentReportPanel({
  report,
  studentLabel,
}: {
  report: StudentLearningReport;
  studentLabel: string;
}) {
  const { totals } = report;
  const prePct = pct(totals.pretest.correct, totals.pretest.total);
  const postPct = pct(totals.posttest.correct, totals.posttest.total);
  const delta =
    prePct != null && postPct != null ? postPct - prePct : null;

  return (
    <div className="space-y-8">
      <section className="overflow-hidden rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-gradient-to-br from-[var(--accent-soft,#e6f2ee)] via-white to-[var(--bg,#f7f4ef)] p-5 shadow-[0_8px_24px_rgba(31,41,51,0.04)] sm:p-7">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wide text-[var(--cermin-accent,#3d7c6b)]">
              <Sparkles className="size-3.5" aria-hidden />
              Laporan belajar
            </p>
            <h2 className="mt-2 text-2xl font-semibold tracking-tight text-[var(--text,#1f2933)] sm:text-3xl">
              {studentLabel}
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)] sm:text-base">
              Pretest → domain → kuis → posttest + saran. Angka menampilkan
              benar/salah — bukan peringkat kompetitif.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <DeltaChip delta={delta} />
            {report.sessionCount > 0 ? (
              <span className="inline-flex items-center rounded-full border border-[var(--cermin-border,#d9e2ec)] bg-white/80 px-3 py-1.5 text-sm text-[var(--cermin-muted,#5c6b73)]">
                {report.sessionCount} sesi · {report.completedSessionCount}{" "}
                selesai
              </span>
            ) : null}
          </div>
        </div>
      </section>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total sesi"
          value={String(report.sessionCount)}
          hint={`${report.completedSessionCount} selesai · ${report.openSessionCount} berjalan`}
        />
        <StatCard
          icon={CircleHelp}
          label="Pretest (semua)"
          value={
            totals.pretest.total === 0
              ? "—"
              : `${totals.pretest.correct}/${totals.pretest.total}`
          }
          hint={scoreText(totals.pretest.correct, totals.pretest.total)}
        />
        <StatCard
          icon={Layers}
          label="Posttest (semua)"
          value={
            totals.posttest.total === 0
              ? "—"
              : `${totals.posttest.correct}/${totals.posttest.total}`
          }
          hint={deltaLabel(delta)}
        />
        <StatCard
          icon={FileText}
          label="Catatan & domain"
          value={`${totals.observationCount}`}
          hint={`${totals.domainsCompleted}/${totals.domainsStarted || 0} domain selesai`}
        />
      </div>

      {report.sessionCount > 0 ? (
        <section
          className="space-y-5 rounded-3xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 shadow-[0_1px_0_rgba(31,41,51,0.04)] sm:p-6"
          aria-labelledby="agregat-heading"
        >
          <div className="flex flex-wrap items-end justify-between gap-2">
            <div>
              <h3
                id="agregat-heading"
                className="text-base font-semibold text-[var(--text,#1f2933)] sm:text-lg"
              >
                Ringkasan visual
              </h3>
              <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
                Agregat semua sesi — angka di samping warna.
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-3">
            <ScoreRing
              label="Pretest"
              correct={totals.pretest.correct}
              total={totals.pretest.total}
            />
            <ScoreRing
              label="Kuis"
              correct={totals.quiz.correct}
              total={totals.quiz.total}
              tone="muted"
            />
            <ScoreRing
              label="Posttest"
              correct={totals.posttest.correct}
              total={totals.posttest.total}
              tone="success"
            />
          </div>

          <div className="grid gap-3 md:grid-cols-2">
            <WaffleScore
              label="Proporsi pretest"
              correct={totals.pretest.correct}
              total={totals.pretest.total}
            />
            <WaffleScore
              label="Proporsi posttest"
              correct={totals.posttest.correct}
              total={totals.posttest.total}
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-4">
            <SegmentedBar
              label="Pretest"
              correct={totals.pretest.correct}
              total={totals.pretest.total}
            />
            <SegmentedBar
              label="Kuis"
              correct={totals.quiz.correct}
              total={totals.quiz.total}
            />
            <SegmentedBar
              label="Posttest"
              correct={totals.posttest.correct}
              total={totals.posttest.total}
            />
            <SegmentedBar
              label="Domain selesai"
              correct={totals.domainsCompleted}
              total={totals.domainsStarted}
            />
          </div>
        </section>
      ) : null}

      {report.sessions.length > 0 ? (
        <section aria-labelledby="daftar-sesi-heading" className="space-y-3">
          <h3
            id="daftar-sesi-heading"
            className="text-base font-semibold text-[var(--text,#1f2933)]"
          >
            Indeks sesi ({report.sessions.length})
          </h3>
          <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
            {report.sessions.map((s, i) => {
              const sessionIndex = report.sessions.length - i;
              const sPre = pct(s.pretest.correct, s.pretest.total);
              const sPost = pct(s.posttest.correct, s.posttest.total);
              const sDelta =
                sPre != null && sPost != null ? sPost - sPre : null;
              return (
                <Link
                  key={s.id}
                  href={`#sesi-${s.id}`}
                  className="group cursor-pointer rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 shadow-[0_1px_0_rgba(31,41,51,0.04)] transition-colors duration-150 hover:border-[var(--cermin-accent,#3d7c6b)]/40 hover:bg-[var(--accent-soft,#e6f2ee)]/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wide text-[var(--cermin-accent,#3d7c6b)]">
                        Sesi {sessionIndex}
                      </p>
                      <p className="mt-1 text-sm font-semibold text-[var(--text,#1f2933)]">
                        {formatDateTimeId(s.startedAt)}
                      </p>
                    </div>
                    <ArrowRight
                      className="size-4 text-[var(--cermin-muted,#5c6b73)] transition-transform duration-150 group-hover:translate-x-0.5 motion-reduce:transition-none"
                      aria-hidden
                    />
                  </div>
                  <p className="mt-2 text-xs text-[var(--cermin-muted,#5c6b73)]">
                    {s.ledByName} · {PHASE_LABEL[s.phase] ?? s.phase}
                    {s.durationMinutes != null
                      ? ` · ${s.durationMinutes} mnt`
                      : ""}
                  </p>
                  <div className="mt-3 grid grid-cols-3 gap-2 text-center text-xs">
                    <div className="rounded-xl bg-[var(--bg,#f7f4ef)] px-2 py-2">
                      <p className="text-[var(--cermin-muted,#5c6b73)]">Pre</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[var(--text,#1f2933)]">
                        {s.pretest.total
                          ? `${s.pretest.correct}/${s.pretest.total}`
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[var(--bg,#f7f4ef)] px-2 py-2">
                      <p className="text-[var(--cermin-muted,#5c6b73)]">Post</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[var(--text,#1f2933)]">
                        {s.posttest.total
                          ? `${s.posttest.correct}/${s.posttest.total}`
                          : "—"}
                      </p>
                    </div>
                    <div className="rounded-xl bg-[var(--bg,#f7f4ef)] px-2 py-2">
                      <p className="text-[var(--cermin-muted,#5c6b73)]">Δ</p>
                      <p className="mt-0.5 font-semibold tabular-nums text-[var(--text,#1f2933)]">
                        {sDelta == null
                          ? "—"
                          : sDelta > 0
                            ? `+${sDelta}%`
                            : `${sDelta}%`}
                      </p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ) : null}

      {report.sessions.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-12 text-center">
          <span className="mx-auto flex size-14 items-center justify-center rounded-2xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
            <ClipboardList className="size-7" aria-hidden />
          </span>
          <p className="mt-4 text-sm font-medium text-[var(--text,#1f2933)]">
            Belum ada sesi belajar
          </p>
          <p className="mx-auto mt-1 max-w-md text-sm text-[var(--cermin-muted,#5c6b73)]">
            Mulai sesi dari menu Sesi agar pretest–posttest dan catatan muncul di
            sini.
          </p>
          <Link
            href="/dashboard/sesi"
            className="mt-5 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[var(--cermin-accent,#3d7c6b)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--focus,#0b6e4f)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
          >
            Ke halaman Sesi
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          <h3 className="text-base font-semibold text-[var(--text,#1f2933)]">
            Rincian per sesi
          </h3>
          {report.sessions.map((session, i) => (
            <div
              key={session.id}
              id={`sesi-${session.id}`}
              className="scroll-mt-24"
            >
              <SessionReportCard
                session={session}
                index={report.sessions.length - i}
                total={report.sessions.length}
              />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

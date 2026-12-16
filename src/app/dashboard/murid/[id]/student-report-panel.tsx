import Link from "next/link";
import {
  CheckCircle2,
  CircleHelp,
  ClipboardList,
  Clock3,
  FileText,
  Layers,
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

function ProgressBar({
  label,
  correct,
  total,
}: {
  label: string;
  correct: number;
  total: number;
}) {
  const percent = pct(correct, total) ?? 0;
  return (
    <div className="space-y-1.5">
      <div className="flex items-baseline justify-between gap-2 text-sm">
        <span className="font-medium text-[var(--text,#1f2933)]">{label}</span>
        <span className="tabular-nums text-[var(--cermin-muted,#5c6b73)]">
          {total === 0 ? "—" : `${correct}/${total} (${percent}%)`}
        </span>
      </div>
      <div
        className="h-2.5 overflow-hidden rounded-full bg-[var(--cermin-border,#d9e2ec)]"
        role="meter"
        aria-label={`${label}: ${scoreText(correct, total)}`}
        aria-valuemin={0}
        aria-valuemax={100}
        aria-valuenow={total === 0 ? 0 : percent}
      >
        <div
          className="h-full rounded-full bg-[var(--cermin-accent,#3d7c6b)] transition-[width] duration-300 motion-reduce:transition-none"
          style={{ width: total === 0 ? "0%" : `${percent}%` }}
        />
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
    <div className="rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4">
      <div className="flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]">
          <Icon className="size-5" aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
            {label}
          </p>
          <p className="mt-0.5 text-xl font-semibold tabular-nums text-[var(--text,#1f2933)] sm:text-2xl">
            {value}
          </p>
          <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
            {hint}
          </p>
        </div>
      </div>
    </div>
  );
}

function PhaseScoreCard({ title, bucket }: { title: string; bucket: PhaseBucket }) {
  return (
    <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-3 sm:p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
        {title}
      </p>
      <p className="mt-1 text-lg font-semibold tabular-nums text-[var(--text,#1f2933)]">
        {bucket.total === 0
          ? "—"
          : `${bucket.correct}/${bucket.total}`}
      </p>
      <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
        {scoreText(bucket.correct, bucket.total)}
      </p>
    </div>
  );
}

function AnswerTable({
  title,
  answers,
}: {
  title: string;
  answers: StudentReportAnswer[];
}) {
  if (answers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-5 text-sm text-[var(--cermin-muted,#5c6b73)]">
        {title}: belum ada jawaban tersimpan.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white">
      <table className="w-full min-w-[36rem] text-left text-sm">
        <caption className="border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-2.5 text-left text-sm font-semibold text-[var(--text,#1f2933)]">
          {title} ({answers.filter((a) => a.isCorrect).length}/{answers.length}{" "}
          benar)
        </caption>
        <thead className="border-b border-[var(--cermin-border,#d9e2ec)]">
          <tr>
            <th scope="col" className="px-4 py-2.5 font-medium">
              No
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium">
              Soal
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium">
              Jawaban murid
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium">
              Kunci
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium">
              Hasil
            </th>
            <th scope="col" className="px-4 py-2.5 font-medium">
              Waktu
            </th>
          </tr>
        </thead>
        <tbody>
          {answers.map((a, i) => (
            <tr
              key={`${a.phase}-${a.questionId}`}
              className="border-b border-[var(--cermin-border,#d9e2ec)] last:border-0"
            >
              <td className="px-4 py-2.5 tabular-nums text-[var(--cermin-muted,#5c6b73)]">
                {i + 1}
              </td>
              <td className="max-w-[16rem] px-4 py-2.5 text-[var(--text,#1f2933)]">
                <span className="line-clamp-3">{a.prompt || "—"}</span>
              </td>
              <td className="max-w-[10rem] px-4 py-2.5 font-medium text-[var(--text,#1f2933)]">
                <span className="line-clamp-2">{a.selectedLabel}</span>
              </td>
              <td className="max-w-[10rem] px-4 py-2.5 text-[var(--cermin-muted,#5c6b73)]">
                <span className="line-clamp-2">{a.correctLabel}</span>
              </td>
              <td className="px-4 py-2.5">
                {a.isCorrect ? (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--success,#2f6f4e)]">
                    <CheckCircle2 className="size-4 shrink-0" aria-hidden />
                    Benar
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1.5 font-medium text-[var(--danger,#9b2c2c)]">
                    <XCircle className="size-4 shrink-0" aria-hidden />
                    Salah
                  </span>
                )}
              </td>
              <td className="whitespace-nowrap px-4 py-2.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
                {formatDateTimeId(a.answeredAt)}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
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
    <article className="space-y-5 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-6">
      <header className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-accent,#3d7c6b)]">
            Sesi {index} dari {total}
          </p>
          <h3 className="mt-1 text-lg font-semibold text-[var(--text,#1f2933)]">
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
              Perubahan pretest → posttest:{" "}
              <span className="font-semibold tabular-nums">
                {delta > 0 ? `+${delta}` : delta}%
              </span>
              <span className="text-[var(--cermin-muted,#5c6b73)]">
                {" "}
                (pretest {prePct}% · posttest {postPct}%)
              </span>
            </p>
          ) : null}
        </div>
        <Link
          href={`/sesi/jalankan/${session.id}`}
          className="inline-flex min-h-11 shrink-0 cursor-pointer items-center justify-center rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 text-sm font-medium text-[var(--cermin-accent,#3d7c6b)] transition-colors duration-150 hover:bg-[var(--accent-soft,#e6f2ee)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
        >
          Buka hub sesi
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <PhaseScoreCard title="Pretest" bucket={session.pretest} />
        <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-3 sm:p-4">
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
        </div>
        <PhaseScoreCard title="Kuis" bucket={session.quiz} />
        <PhaseScoreCard title="Posttest" bucket={session.posttest} />
      </div>

      <div className="space-y-3 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-4">
        <p className="text-sm font-semibold text-[var(--text,#1f2933)]">
          Progress fase asesmen
        </p>
        <ProgressBar
          label="Pretest"
          correct={session.pretest.correct}
          total={session.pretest.total}
        />
        <ProgressBar
          label="Kuis"
          correct={session.quiz.correct}
          total={session.quiz.total}
        />
        <ProgressBar
          label="Posttest"
          correct={session.posttest.correct}
          total={session.posttest.total}
        />
        <ProgressBar
          label="Domain selesai"
          correct={domainDone}
          total={domainTotal}
        />
      </div>

      <div className="space-y-3">
        <h4 className="text-sm font-semibold text-[var(--text,#1f2933)]">
          Detail jawaban
        </h4>
        <AnswerTable title="Pretest" answers={session.pretest.answers} />
        <AnswerTable title="Kuis" answers={session.quiz.answers} />
        <AnswerTable title="Posttest" answers={session.posttest.answers} />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--cermin-border,#d9e2ec)]">
        <table className="w-full min-w-[28rem] text-left text-sm">
          <caption className="border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-2.5 text-left text-sm font-semibold text-[var(--text,#1f2933)]">
            Domain cerita ({domainDone}/{domainTotal || 0} selesai)
          </caption>
          <thead className="border-b border-[var(--cermin-border,#d9e2ec)]">
            <tr>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Domain
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Cerita
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Halaman
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Status
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Selesai pada
              </th>
            </tr>
          </thead>
          <tbody>
            {session.domains.length === 0 ? (
              <tr>
                <td
                  colSpan={5}
                  className="px-4 py-4 text-[var(--cermin-muted,#5c6b73)]"
                >
                  Belum ada progres domain di sesi ini.
                </td>
              </tr>
            ) : (
              session.domains.map((d) => (
                <tr
                  key={d.categoryId}
                  className="border-b border-[var(--cermin-border,#d9e2ec)] last:border-0"
                >
                  <td className="px-4 py-2.5 font-medium text-[var(--text,#1f2933)]">
                    {d.categoryName}
                  </td>
                  <td className="px-4 py-2.5 text-[var(--cermin-muted,#5c6b73)]">
                    {d.storyTitle}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--text,#1f2933)]">
                    {d.lastPageIndex + 1}
                  </td>
                  <td className="px-4 py-2.5">
                    {d.completedAt ? (
                      <span className="inline-flex items-center gap-1.5 font-medium text-[var(--success,#2f6f4e)]">
                        <CheckCircle2 className="size-4" aria-hidden />
                        Selesai
                      </span>
                    ) : (
                      <span className="text-[var(--cermin-muted,#5c6b73)]">
                        Belum selesai
                      </span>
                    )}
                  </td>
                  <td className="whitespace-nowrap px-4 py-2.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
                    {d.completedAt ? formatDateTimeId(d.completedAt) : "—"}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <section aria-labelledby={`saran-${session.id}`}>
        <h4
          id={`saran-${session.id}`}
          className="text-sm font-semibold text-[var(--text,#1f2933)]"
        >
          Saran & catatan ({session.observationCount})
        </h4>
        {session.observations.length === 0 ? (
          <p className="mt-2 rounded-xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-4 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Belum ada catatan observasi untuk sesi ini.
          </p>
        ) : (
          <ul className="mt-2 space-y-2">
            {session.observations.map((o) => (
              <li
                key={o.id}
                className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-3"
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
      <div>
        <h2 className="text-xl font-semibold text-[var(--text,#1f2933)] sm:text-2xl">
          Laporan pengerjaan
        </h2>
        <p className="mt-1 max-w-2xl text-sm leading-relaxed text-[var(--cermin-muted,#5c6b73)] sm:text-base">
          Data sesi nyata untuk {studentLabel}: pretest, domain, kuis, posttest,
          dan saran. Angka menampilkan benar/salah — bukan peringkat kompetitif.
        </p>
      </div>

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon={ClipboardList}
          label="Total sesi"
          value={String(report.sessionCount)}
          hint={`${report.completedSessionCount} selesai · ${report.openSessionCount} berjalan`}
        />
        <StatCard
          icon={CircleHelp}
          label="Pretest (semua sesi)"
          value={
            totals.pretest.total === 0
              ? "—"
              : `${totals.pretest.correct}/${totals.pretest.total}`
          }
          hint={scoreText(totals.pretest.correct, totals.pretest.total)}
        />
        <StatCard
          icon={Layers}
          label="Posttest (semua sesi)"
          value={
            totals.posttest.total === 0
              ? "—"
              : `${totals.posttest.correct}/${totals.posttest.total}`
          }
          hint={
            delta == null
              ? scoreText(totals.posttest.correct, totals.posttest.total)
              : `Δ vs pretest ${delta > 0 ? `+${delta}` : delta}%`
          }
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
          className="space-y-4 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-6"
          aria-labelledby="agregat-heading"
        >
          <h3
            id="agregat-heading"
            className="text-base font-semibold text-[var(--text,#1f2933)]"
          >
            Ringkasan agregat
          </h3>
          <div className="space-y-3">
            <ProgressBar
              label="Pretest"
              correct={totals.pretest.correct}
              total={totals.pretest.total}
            />
            <ProgressBar
              label="Kuis"
              correct={totals.quiz.correct}
              total={totals.quiz.total}
            />
            <ProgressBar
              label="Posttest"
              correct={totals.posttest.correct}
              total={totals.posttest.total}
            />
            <ProgressBar
              label="Domain selesai"
              correct={totals.domainsCompleted}
              total={totals.domainsStarted}
            />
          </div>
        </section>
      ) : null}

      {report.sessions.length > 0 ? (
        <section
          className="overflow-x-auto rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white"
          aria-labelledby="daftar-sesi-heading"
        >
          <table className="w-full min-w-[48rem] text-left text-sm">
            <caption
              id="daftar-sesi-heading"
              className="border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-3 text-left text-sm font-semibold text-[var(--text,#1f2933)]"
            >
              Daftar sesi ({report.sessions.length})
            </caption>
            <thead className="border-b border-[var(--cermin-border,#d9e2ec)]">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Mulai
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Pemandu
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Fase
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Durasi
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Pre
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Kuis
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Post
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Domain
                </th>
                <th scope="col" className="px-4 py-2.5 font-medium">
                  Catatan
                </th>
              </tr>
            </thead>
            <tbody>
              {report.sessions.map((s) => (
                <tr
                  key={s.id}
                  className="border-b border-[var(--cermin-border,#d9e2ec)] last:border-0"
                >
                  <td className="whitespace-nowrap px-4 py-2.5 text-[var(--text,#1f2933)]">
                    <Link
                      href={`#sesi-${s.id}`}
                      className="font-medium text-[var(--cermin-accent,#3d7c6b)] underline-offset-2 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
                    >
                      {formatDateTimeId(s.startedAt)}
                    </Link>
                  </td>
                  <td className="px-4 py-2.5 text-[var(--cermin-muted,#5c6b73)]">
                    {s.ledByName}
                  </td>
                  <td className="px-4 py-2.5 text-[var(--text,#1f2933)]">
                    {PHASE_LABEL[s.phase] ?? s.phase}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums text-[var(--cermin-muted,#5c6b73)]">
                    {s.durationMinutes != null
                      ? `${s.durationMinutes} mnt`
                      : "—"}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    {s.pretest.total
                      ? `${s.pretest.correct}/${s.pretest.total}`
                      : "—"}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    {s.quiz.total ? `${s.quiz.correct}/${s.quiz.total}` : "—"}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    {s.posttest.total
                      ? `${s.posttest.correct}/${s.posttest.total}`
                      : "—"}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    {s.domains.length
                      ? `${s.domainsCompleted}/${s.domains.length}`
                      : "—"}
                  </td>
                  <td className="px-4 py-2.5 tabular-nums">
                    {s.observationCount || "—"}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      ) : null}

      {report.sessions.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-10 text-center">
          <p className="text-sm font-medium text-[var(--text,#1f2933)]">
            Belum ada sesi belajar
          </p>
          <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Mulai sesi dari menu Sesi agar pretest–posttest dan catatan muncul di
            sini.
          </p>
          <Link
            href="/dashboard/sesi"
            className="mt-4 inline-flex min-h-11 cursor-pointer items-center justify-center rounded-xl bg-[var(--cermin-accent,#3d7c6b)] px-4 text-sm font-medium text-white transition-colors duration-150 hover:bg-[var(--focus,#0b6e4f)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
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
            <div key={session.id} id={`sesi-${session.id}`} className="scroll-mt-24">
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

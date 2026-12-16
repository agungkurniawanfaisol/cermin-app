import Link from "next/link";
import { formatDateTimeId } from "@/lib/format-date";
import type {
  StudentLearningReport,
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

function scoreLabel(correct: number, total: number): string {
  if (total === 0) return "Belum ada jawaban";
  return `${correct} benar dari ${total}`;
}

function PhaseScoreCard({
  title,
  correct,
  total,
}: {
  title: string;
  correct: number;
  total: number;
}) {
  return (
    <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-3 sm:p-4">
      <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
        {title}
      </p>
      <p className="mt-1 text-lg font-semibold text-[var(--text,#1f2933)]">
        {total === 0 ? "—" : `${correct}/${total}`}
      </p>
      <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
        {scoreLabel(correct, total)}
      </p>
    </div>
  );
}

function AnswerTable({
  title,
  answers,
}: {
  title: string;
  answers: StudentReportSession["pretest"]["answers"];
}) {
  if (answers.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-5 text-sm text-[var(--cermin-muted,#5c6b73)]">
        {title}: belum ada jawaban.
      </div>
    );
  }

  return (
    <div className="overflow-x-auto rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white">
      <table className="w-full min-w-[28rem] text-left text-sm">
        <caption className="border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-2.5 text-left text-sm font-semibold text-[var(--text,#1f2933)]">
          {title}
        </caption>
        <thead className="border-b border-[var(--cermin-border,#d9e2ec)]">
          <tr>
            <th className="px-4 py-2.5 font-medium">Soal</th>
            <th className="px-4 py-2.5 font-medium">Jawaban</th>
            <th className="px-4 py-2.5 font-medium">Kunci</th>
            <th className="px-4 py-2.5 font-medium">Hasil</th>
          </tr>
        </thead>
        <tbody>
          {answers.map((a) => (
            <tr
              key={`${a.phase}-${a.questionId}`}
              className="border-b border-[var(--cermin-border,#d9e2ec)] last:border-0"
            >
              <td className="max-w-[14rem] px-4 py-2.5 text-[var(--text,#1f2933)]">
                <span className="line-clamp-2">{a.prompt || "—"}</span>
              </td>
              <td className="px-4 py-2.5 font-medium text-[var(--text,#1f2933)]">
                {a.selectedKey}
              </td>
              <td className="px-4 py-2.5 text-[var(--cermin-muted,#5c6b73)]">
                {a.correctKey}
              </td>
              <td className="px-4 py-2.5">
                <span
                  className={
                    a.isCorrect
                      ? "font-medium text-[var(--success,#2f6f4e)]"
                      : "font-medium text-[var(--danger,#9b2c2c)]"
                  }
                >
                  {a.isCorrect ? "Benar" : "Salah"}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function SessionReportCard({ session }: { session: StudentReportSession }) {
  const domainDone = session.domains.filter((d) => d.completedAt).length;
  const domainTotal = session.domains.length;

  return (
    <article className="space-y-4 rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-5">
      <header className="flex flex-col gap-2 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h3 className="text-base font-semibold text-[var(--text,#1f2933)]">
            Sesi {formatDateTimeId(session.startedAt)}
          </h3>
          <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Dipandu {session.ledByName}
            {" · "}
            Fase: {PHASE_LABEL[session.phase] ?? session.phase}
            {" · "}
            {session.endedAt
              ? `Selesai ${formatDateTimeId(session.endedAt)}`
              : "Masih berjalan"}
          </p>
        </div>
        <Link
          href={`/sesi/jalankan/${session.id}`}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-3 text-sm font-medium text-[var(--cermin-accent,#3d7c6b)] hover:bg-[var(--accent-soft,#e6f2ee)] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--focus,#0b6e4f)]"
        >
          Buka hub
        </Link>
      </header>

      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        <PhaseScoreCard
          title="Pretest"
          correct={session.pretest.correct}
          total={session.pretest.total}
        />
        <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] p-3 sm:p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
            Domain
          </p>
          <p className="mt-1 text-lg font-semibold text-[var(--text,#1f2933)]">
            {domainTotal === 0 ? "—" : `${domainDone}/${domainTotal}`}
          </p>
          <p className="mt-0.5 text-xs text-[var(--cermin-muted,#5c6b73)]">
            {domainTotal === 0
              ? "Belum ada progres"
              : `${domainDone} selesai dari ${domainTotal}`}
          </p>
        </div>
        <PhaseScoreCard
          title="Kuis"
          correct={session.quiz.correct}
          total={session.quiz.total}
        />
        <PhaseScoreCard
          title="Posttest"
          correct={session.posttest.correct}
          total={session.posttest.total}
        />
      </div>

      <div className="space-y-3">
        <AnswerTable title="Detail pretest" answers={session.pretest.answers} />
        <AnswerTable title="Detail kuis" answers={session.quiz.answers} />
        <AnswerTable
          title="Detail posttest"
          answers={session.posttest.answers}
        />
      </div>

      <div className="overflow-x-auto rounded-xl border border-[var(--cermin-border,#d9e2ec)]">
        <table className="w-full min-w-[24rem] text-left text-sm">
          <caption className="border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)] px-4 py-2.5 text-left text-sm font-semibold text-[var(--text,#1f2933)]">
            Domain cerita
          </caption>
          <thead className="border-b border-[var(--cermin-border,#d9e2ec)]">
            <tr>
              <th className="px-4 py-2.5 font-medium">Domain</th>
              <th className="px-4 py-2.5 font-medium">Cerita</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
            </tr>
          </thead>
          <tbody>
            {session.domains.length === 0 ? (
              <tr>
                <td
                  colSpan={3}
                  className="px-4 py-4 text-[var(--cermin-muted,#5c6b73)]"
                >
                  Belum ada progres domain.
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
                  <td className="px-4 py-2.5">
                    {d.completedAt ? (
                      <span className="font-medium text-[var(--success,#2f6f4e)]">
                        Selesai
                      </span>
                    ) : (
                      <span className="text-[var(--cermin-muted,#5c6b73)]">
                        Halaman {d.lastPageIndex + 1}
                      </span>
                    )}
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
          Saran & catatan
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
  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          Laporan pengerjaan
        </h2>
        <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Ringkasan sesi, pretest, domain, kuis, posttest, dan saran/catatan
          untuk {studentLabel}. Tanpa skor kompetitif — hanya hasil observasi.
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
            Total sesi
          </p>
          <p className="mt-1 text-2xl font-semibold text-[var(--cermin-accent,#3d7c6b)]">
            {report.sessionCount}
          </p>
        </div>
        <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
            Selesai
          </p>
          <p className="mt-1 text-2xl font-semibold text-[var(--success,#2f6f4e)]">
            {report.completedSessionCount}
          </p>
        </div>
        <div className="col-span-2 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:col-span-1">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--cermin-muted,#5c6b73)]">
            Berjalan
          </p>
          <p className="mt-1 text-2xl font-semibold text-[var(--text,#1f2933)]">
            {report.openSessionCount}
          </p>
        </div>
      </div>

      {report.sessions.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-8 text-center">
          <p className="text-sm font-medium text-[var(--text,#1f2933)]">
            Belum ada sesi belajar
          </p>
          <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
            Mulai sesi dari menu Sesi agar hasil pretest–posttest muncul di sini.
          </p>
          <Link
            href="/dashboard/sesi"
            className="mt-4 inline-flex min-h-11 items-center justify-center rounded-lg bg-[var(--cermin-accent,#3d7c6b)] px-4 text-sm font-medium text-white hover:bg-[var(--focus,#0b6e4f)]"
          >
            Ke halaman Sesi
          </Link>
        </div>
      ) : (
        <div className="space-y-5">
          {report.sessions.map((session) => (
            <SessionReportCard key={session.id} session={session} />
          ))}
        </div>
      )}
    </div>
  );
}

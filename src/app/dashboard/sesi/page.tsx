import { Suspense, type ReactNode } from "react";
import { ListFilters } from "@/components/dashboard/list-filters";
import { ListPagination } from "@/components/dashboard/list-pagination";
import { SessionList } from "@/components/dashboard/session-list";
import { SessionListSkeleton } from "@/components/dashboard/session-list-skeleton";
import type { ListQueryInput } from "@/lib/list-query";
import { listActiveStudentsForSession } from "@/server/actions/students";
import {
  countPublishedStoriesForSession,
  listLearningSessionsForViewer,
} from "@/server/actions/sessions";
import { requireSession } from "@/server/policies/access";
import { DbBlip, loadOrNull } from "@/components/dashboard/db-blip";
import { CalmSenseBackdrop } from "@/components/calm/calm-sense-backdrop";
import { ResetAllSessionsButton } from "@/components/dashboard/reset-session-button";
import { SessionStartEntry } from "./session-start-entry";
import { getSessionCohort } from "@/server/queries/session-cohort";
import { SesiPageTabs } from "./sesi-page-tabs";

function toInput(
  sp: Record<string, string | string[] | undefined>,
): ListQueryInput {
  return sp;
}

function filterCacheKey(raw: ListQueryInput): string {
  return [
    typeof raw.q === "string" ? raw.q : "",
    typeof raw.state === "string" ? raw.state : "",
    typeof raw.studentId === "string" ? raw.studentId : "",
    typeof raw.sort === "string" ? raw.sort : "",
    typeof raw.order === "string" ? raw.order : "",
    typeof raw.page === "string" ? raw.page : "",
  ].join("|");
}

function parseTab(
  raw: string | string[] | undefined,
): "mulai" | "riwayat" | "ringkas" {
  const value = typeof raw === "string" ? raw : Array.isArray(raw) ? raw[0] : "";
  if (value === "riwayat" || value === "ringkas") return value;
  return "mulai";
}

function SesiShell({ children }: { children: ReactNode }) {
  return (
    <main className="relative w-full flex-1 overflow-x-hidden">
      <CalmSenseBackdrop variant="dashboard" />
      <div className="relative z-10 px-4 py-4 landscape:py-2.5 sm:px-6 sm:py-8 md:px-8 lg:px-10">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h1 className="text-xl sm:text-3xl landscape:text-xl font-semibold text-[var(--text,#1f2933)]">
            Sesi belajar
          </h1>
          <ResetAllSessionsButton />
        </div>
        {children}
      </div>
    </main>
  );
}

function SesiBodySkeleton() {
  return (
    <div className="mt-6 space-y-4">
      <div
        className="h-11 animate-pulse rounded-lg bg-[var(--accent-soft,#e6f2ee)]"
        aria-hidden
      />
      <div
        className="h-56 animate-pulse rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)]"
        aria-hidden
      />
    </div>
  );
}

async function MulaiPanel() {
  await requireSession();
  const loaded = await loadOrNull(() =>
    Promise.all([
      listActiveStudentsForSession(),
      countPublishedStoriesForSession(),
    ]),
  );
  if (!loaded) return <DbBlip />;
  const [students, publishedCount] = loaded;
  return (
    <SessionStartEntry
      hasStudents={students.length > 0}
      hasPublishedStories={publishedCount > 0}
      students={students}
    />
  );
}

async function SessionHistory({
  raw,
  flatParams,
}: {
  raw: ListQueryInput;
  flatParams: Record<string, string | undefined>;
}) {
  const history = await loadOrNull(() => listLearningSessionsForViewer(raw));
  if (!history) return <DbBlip />;
  return (
    <>
      <SessionList sessions={history.items} />
      <ListPagination
        page={history.page}
        totalPages={history.totalPages}
        total={history.total}
        pageSize={history.pageSize}
        searchParams={flatParams}
        basePath="/dashboard/sesi"
      />
    </>
  );
}

async function RiwayatPanel({
  raw,
}: {
  raw: ListQueryInput;
}) {
  const students = await listActiveStudentsForSession();
  const flatParams: Record<string, string | undefined> = {
    tab: "riwayat",
    q: typeof raw.q === "string" ? raw.q : undefined,
    state: typeof raw.state === "string" ? raw.state : undefined,
    studentId: typeof raw.studentId === "string" ? raw.studentId : undefined,
    sort: typeof raw.sort === "string" ? raw.sort : undefined,
    order: typeof raw.order === "string" ? raw.order : undefined,
  };

  return (
    <div className="flex flex-col gap-4">
      <ListFilters
        searchPlaceholder="Cari murid, cerita, atau pemandu…"
        defaultSortValue="startedAt:desc"
        filters={[
          {
            name: "state",
            label: "Keadaan",
            allLabel: "Semua",
            options: [
              { value: "OPEN", label: "Berjalan" },
              { value: "ENDED", label: "Selesai" },
            ],
          },
          {
            name: "studentId",
            label: "Murid",
            allLabel: "Semua murid",
            options: students.map((s) => ({
              value: s.id,
              label: s.initials,
            })),
          },
        ]}
        sortOptions={[
          { value: "startedAt:desc", label: "Terbaru" },
          { value: "startedAt:asc", label: "Terlama" },
        ]}
      />
      <Suspense
        key={filterCacheKey(raw)}
        fallback={<SessionListSkeleton />}
      >
        <SessionHistory raw={raw} flatParams={flatParams} />
      </Suspense>
    </div>
  );
}

function ScoreBar({
  label,
  correct,
  total,
  percent,
}: {
  label: string;
  correct: number;
  total: number;
  percent: number;
}) {
  return (
    <div>
      <div className="flex items-baseline justify-between gap-3 text-sm">
        <span className="font-medium text-[var(--text,#1f2933)]">{label}</span>
        <span className="text-[var(--cermin-muted,#5c6b73)]">
          {total > 0 ? `${correct}/${total} · ${percent}%` : "Belum ada"}
        </span>
      </div>
      <div
        className="mt-2 h-2 overflow-hidden rounded-full bg-[var(--accent-soft,#e6f2ee)]"
        role="img"
        aria-label={
          total > 0 ? `${label}: ${percent} persen` : `${label}: belum ada`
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

function RingkasCard({ children }: { children: ReactNode }) {
  return (
    <div className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5 sm:p-6">
      {children}
    </div>
  );
}

async function RingkasPanel() {
  const summary = await getSessionCohort();
  return (
    <div className="flex flex-col gap-8">
      <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        {[
          ["Mulai", summary.started],
          ["Selesai", summary.finished],
          ["Masih berjalan", summary.open],
        ].map(([label, value]) => (
          <p key={label} className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] p-5 sm:p-6">
            <span className="block text-sm text-[var(--cermin-muted,#5c6b73)]">
              {label}
            </span>
            <span className="mt-2 block text-2xl font-semibold tabular-nums text-[var(--text,#1f2933)]">
              {value}
            </span>
          </p>
        ))}
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          30 hari terakhir
        </h2>
        <div className="grid gap-4 sm:grid-cols-2">
          <RingkasCard>
            <ScoreBar label="Pretest" {...summary.pretest} />
          </RingkasCard>
          <RingkasCard>
            <ScoreBar label="Posttest" {...summary.posttest} />
          </RingkasCard>
        </div>
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          Peringkat posttest
        </h2>
        {summary.ranking.length === 0 ? (
          <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
            Belum ada posttest selesai.
          </p>
        ) : (
          <ol className="flex flex-col gap-4">
            {summary.ranking.map((row, index) => (
              <li key={row.studentId}>
                <RingkasCard>
                  <ScoreBar
                    label={`${index + 1}. ${row.initials}`}
                    correct={row.correct}
                    total={row.total}
                    percent={row.percent}
                  />
                </RingkasCard>
              </li>
            ))}
          </ol>
        )}
      </section>
      <section className="flex flex-col gap-4">
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          Evaluasi paling rendah
        </h2>
        {summary.hardestStories.length === 0 ? (
          <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
            Belum ada evaluasi.
          </p>
        ) : (
          <ol className="flex flex-col gap-4">
            {summary.hardestStories.map((row) => (
              <li key={row.title}>
                <RingkasCard>
                  <ScoreBar
                    label={row.title}
                    correct={row.correct}
                    total={row.total}
                    percent={row.percent}
                  />
                </RingkasCard>
              </li>
            ))}
          </ol>
        )}
      </section>
    </div>
  );
}

async function SesiContent({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await requireSession();
  const rawSp = await searchParams;
  const raw = toInput(rawSp);
  const initialTab = parseTab(rawSp.tab);

  return (
    <SesiPageTabs
      initialTab={initialTab}
      mulai={
        initialTab === "mulai" ? (
          <Suspense
            fallback={
              <div
                className="h-56 animate-pulse rounded-2xl border border-[var(--cermin-border,#d9e2ec)] bg-white"
                aria-hidden
              />
            }
          >
            <MulaiPanel />
          </Suspense>
        ) : null
      }
      riwayat={initialTab === "riwayat" ? <RiwayatPanel raw={raw} /> : null}
      ringkas={initialTab === "ringkas" ? <RingkasPanel /> : null}
    />
  );
}

export default function SesiPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SesiShell>
      <Suspense fallback={<SesiBodySkeleton />}>
        <SesiContent searchParams={searchParams} />
      </Suspense>
    </SesiShell>
  );
}

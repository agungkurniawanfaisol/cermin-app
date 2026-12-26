import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import {
  AuthzError,
  requireSession,
} from "@/server/policies/access";
import { getStudentDetail } from "@/server/actions/students";
import { getStudentLearningReport } from "@/server/queries/student-report";
import { EditStudentProfileForm } from "./edit-student-profile-form";
import { ArchiveStudentButton } from "./archive-student-button";
import { StudentDetailTabs } from "./student-detail-tabs";
import { StudentReportPanel } from "./student-report-panel";
import { formatAgeId } from "@/lib/format-date";
import { isTransientDbError } from "@/lib/db";


const STATUS_LABEL: Record<string, string> = {
  ACTIVE: "Aktif",
  ARCHIVED: "Arsip",
};

async function MuridDetailContent({
  id,
  initialTab,
}: {
  id: string;
  initialTab: "profil" | "laporan";
}) {
  const user = await requireSession();
  if (user.role === "TERAPIS") redirect("/dashboard/sesi");
  const isAdmin = user.role === "ADMIN";

  let student;
  let report;
  try {
    const [studentResult, reportResult] = await Promise.all([
      getStudentDetail(id),
      getStudentLearningReport(id),
    ]);
    student = studentResult;
    report = reportResult;
  } catch (error) {
    if (error instanceof AuthzError) {
      if (error.status === 404) notFound();
      redirect("/dashboard/murid");
    }
    if (isTransientDbError(error)) {
      return (
        <p className="px-4 py-8 text-sm text-[var(--cermin-muted,#5c6b73)]">
          Koneksi database terputus. Muat ulang halaman.
        </p>
      );
    }
    throw error;
  }

  const profil = (
    <div className="space-y-8">
      <section className="space-y-4 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-5">
        <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
          Data diri
        </h2>
        <dl className="grid gap-3 text-sm sm:grid-cols-2">
          <div>
            <dt className="text-[var(--cermin-muted,#5c6b73)]">Nama inisial</dt>
            <dd className="font-medium tracking-wide text-[var(--text,#1f2933)]">
              {student.initials}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--cermin-muted,#5c6b73)]">
              Nama panggilan
            </dt>
            <dd className="font-medium text-[var(--text,#1f2933)]">
              {student.displayName}
            </dd>
          </div>
          <div>
            <dt className="text-[var(--cermin-muted,#5c6b73)]">Usia</dt>
            <dd className="font-medium text-[var(--text,#1f2933)]">
              {formatAgeId(student.dateOfBirth)}
            </dd>
          </div>
        </dl>
      </section>

      {isAdmin && student.status === "ACTIVE" ? (
        <section className="space-y-3 rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-4 sm:p-5">
          <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
            Ubah profil
          </h2>
          <EditStudentProfileForm
            student={{
              id: student.id,
              initials: student.initials,
              displayName: student.displayName,
              dateOfBirth: student.dateOfBirth,
            }}
          />
        </section>
      ) : null}
    </div>
  );

  return (
    <main className="w-full flex-1 space-y-6 px-4 py-6 sm:px-6 sm:py-8 md:px-8 lg:px-10">
      <div>
        <Link
          href="/dashboard/murid"
          className="text-sm text-[var(--cermin-accent,#3d7c6b)] hover:underline"
        >
          ← Kembali ke daftar murid
        </Link>
        <div className="mt-4 flex flex-wrap items-start justify-between gap-4">
          <div className="space-y-2">
            <p className="text-sm font-medium tracking-wide text-[var(--cermin-accent,#3d7c6b)] uppercase">
              CERMIN
            </p>
            <h1 className="text-3xl font-semibold text-[var(--text,#1f2933)]">
              {student.initials}
            </h1>
            <p className="text-sm text-[var(--cermin-muted,#5c6b73)]">
              Status: {STATUS_LABEL[student.status] ?? student.status}
              {" · "}
              Usia: {formatAgeId(student.dateOfBirth)}
            </p>
          </div>
          {isAdmin && student.status === "ACTIVE" ? (
            <ArchiveStudentButton
              studentId={student.id}
              displayName={student.initials}
            />
          ) : null}
        </div>
      </div>

      <StudentDetailTabs
        initialTab={initialTab}
        profil={profil}
        laporan={
          <StudentReportPanel
            report={report}
            studentLabel={student.initials}
          />
        }
      />
    </main>
  );
}

export default async function MuridDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return <MuridDetailLoader params={params} searchParams={searchParams} />;
}

async function MuridDetailLoader({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const tabRaw = typeof sp.tab === "string" ? sp.tab : undefined;
  const initialTab = tabRaw === "laporan" ? "laporan" : "profil";
  return <MuridDetailContent id={id} initialTab={initialTab} />;
}

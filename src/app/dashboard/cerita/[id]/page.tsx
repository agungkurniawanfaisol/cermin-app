import { StoryStatus } from "@prisma/client";
import {
  AuthzError,
  canUserTransitionStoryStatus,
  requireSession,
  type PolicyUser,
} from "@/server/policies/access";
import { ClientRedirect } from "@/components/ui/client-redirect";

/** Auth + Prisma — blocking route. */
export const instant = false;
import { listAssessmentQuestionsAdmin } from "@/server/actions/assessments";
import {
  getStoryDetail,
  getStoryEditorShell,
  listStoryVersions,
} from "@/server/actions/stories";
import { listActiveStudentsForSession } from "@/server/actions/students";
import {
  STORY_STATUSES,
  type StoryStatusValue,
} from "@/server/validations/story";
import {
  parseAuthoringTab,
  type AuthoringStepId,
} from "./authoring-tab";
import type { AuthoringStepMeta } from "./story-authoring-wizard";
import { StoryDetailClient } from "./story-detail-client";

const STATUS_LABEL: Record<string, string> = {
  DRAFT: "Draf",
  REVIEW: "Review",
  APPROVED: "Disetujui",
  PUBLISHED: "Terbit",
  ARCHIVED: "Arsip",
};

function allowedTargets(
  user: PolicyUser,
  from: StoryStatus,
): StoryStatusValue[] {
  return STORY_STATUSES.filter((to) =>
    canUserTransitionStoryStatus(user, from, to as StoryStatus),
  );
}

function canEditContent(
  user: PolicyUser,
  story: { status: StoryStatus; createdById: string },
): boolean {
  if (user.role === "ADMIN") return story.status !== StoryStatus.ARCHIVED;
  if (user.role === "TERAPIS") {
    return (
      story.status === StoryStatus.DRAFT && story.createdById === user.id
    );
  }
  return false;
}

function resolveActiveTab(
  initialTab: string | null,
  steps: AuthoringStepMeta[],
): AuthoringStepId {
  const parsed = parseAuthoringTab(initialTab);
  if (parsed && steps.some((s) => s.id === parsed)) return parsed;
  return steps.find((s) => !s.done)?.id ?? steps[0]?.id ?? "identitas";
}

async function CeritaDetailContent({
  id,
  initialTab,
}: {
  id: string;
  initialTab: string | null;
}) {
  const user = await requireSession();
  if (user.role === "TERAPIS") {
    return (
      <ClientRedirect
        href="/dashboard/sesi"
        message="Mengalihkan ke Sesi…"
        variant="page"
      />
    );
  }
  const canManage = user.role === "ADMIN";

  let shell: Awaited<ReturnType<typeof getStoryEditorShell>>;
  let students: Awaited<ReturnType<typeof listActiveStudentsForSession>> = [];
  let detail: Awaited<ReturnType<typeof getStoryDetail>> | null = null;
  let versions: Awaited<ReturnType<typeof listStoryVersions>> = [];
  let evaluationQuestions: Awaited<
    ReturnType<typeof listAssessmentQuestionsAdmin>
  > = [];

  try {
    const [
      shellResult,
      studentResult,
      detailResult,
      versionResult,
      evaluationResult,
    ] = await Promise.all([
      getStoryEditorShell(id),
      canManage ? listActiveStudentsForSession() : Promise.resolve(null),
      getStoryDetail(id),
      canManage ? listStoryVersions(id) : Promise.resolve([]),
      canManage
        ? listAssessmentQuestionsAdmin({ bank: "QUIZ", storyId: id })
        : Promise.resolve([]),
    ]);
    shell = shellResult;
    if (studentResult) students = studentResult;
    detail = detailResult;
    versions = versionResult;
    evaluationQuestions = evaluationResult;
    if (
      !canManage &&
      canEditContent(user, {
        status: detail.status,
        createdById: detail.createdById,
      })
    ) {
      evaluationQuestions = await listAssessmentQuestionsAdmin({
        bank: "QUIZ",
        storyId: id,
      });
    }
  } catch (error) {
    // Jangan redirect()/notFound() — abort RSC memicu bug
    // Performance.measure negative timestamp di next dev (Turbopack).
    if (error instanceof AuthzError) {
      if (error.status === 404) {
        return (
          <ClientRedirect
            href="/dashboard/cerita"
            message="Cerita tidak ditemukan…"
            variant="page"
          />
        );
      }
      return (
        <ClientRedirect
          href="/dashboard/cerita"
          message="Mengalihkan ke Cerita…"
          variant="page"
        />
      );
    }
    throw error;
  }

  if (!detail) {
    return (
      <ClientRedirect
        href="/dashboard/cerita"
        message="Cerita tidak ditemukan…"
        variant="page"
      />
    );
  }

  const editable = canEditContent(user, shell);
  const targets = allowedTargets(user, shell.status);
  const statusLabel = STATUS_LABEL[shell.status] ?? shell.status;

  const identitasDone =
    shell.title.trim().length > 0 && Boolean(shell.categoryId);
  const halamanDone =
    shell.pageCount > 0 &&
    shell.pagesWithText === shell.pageCount &&
    shell.pagesWithMedia > 0;
  const previewDone = shell.pageCount > 0;
  const statusDone =
    shell.status === StoryStatus.PUBLISHED ||
    shell.status === StoryStatus.APPROVED;

  const steps: AuthoringStepMeta[] = [
    {
      id: "identitas",
      title: "Identitas cerita",
      short: "Identitas",
      tip: "Tulis judul yang jelas. Judul ini yang muncul di daftar cerita.",
      done: identitasDone,
    },
    {
      id: "halaman",
      title: "Halaman, teks, dan gambar",
      short: "Halaman",
      tip: `Buka satu halaman. Isi judul, gambar di kiri, teks di kanan. Satu tombol Simpan. Saat ini: ${shell.pageCount} halaman · ${shell.pagesWithText} berteks · ${shell.pagesWithMedia} bermedia.`,
      done: halamanDone,
    },
    {
      id: "evaluasi",
      title: "Evaluasi cerita",
      short: "Evaluasi",
      tip: "Soal A–D setelah anak selesai membaca cerita ini. Tiap soal dan jawaban boleh punya gambar.",
      done: evaluationQuestions.some((q) => q.isActive),
    },
    {
      id: "preview",
      title: "Pratinjau mode belajar",
      short: "Preview",
      tip: "Pratinjau tampilan seperti /belajar: teks besar, ilustrasi, dan suara narasi — tanpa menyimpan sesi.",
      done: previewDone,
    },
    {
      id: "status",
      title: "Status dan penerbitan",
      short: "Status",
      tip: "Ajukan review, setujui, atau publikasikan sesuai peran Anda. Hanya cerita Terbit yang bisa dipilih untuk sesi child mode. Hapus jika cerita tidak lagi dipakai.",
      done: statusDone,
    },
  ];

  const active = resolveActiveTab(initialTab, steps);

  const pages = detail.pages.map((p) => ({
    id: p.id,
    sortOrder: p.sortOrder,
    title: p.title,
    bodyText: p.bodyText,
    media: p.media.map((m) => ({
      id: m.id,
      kind: m.kind,
      mimeType: m.mimeType,
      altText: m.altText,
      sortOrder: m.sortOrder,
      studentId: m.studentId,
      student: m.student,
    })),
  }));

  return (
    <StoryDetailClient
      storyId={shell.id}
      title={shell.title}
      createdByName={shell.createdBy.name}
      statusLabel={statusLabel}
      status={shell.status as StoryStatusValue}
      editable={editable}
      steps={steps}
      initialTab={active}
      targets={targets}
      meta={{
        title: shell.title,
        updatedAtIso: shell.updatedAt.toISOString(),
        coverMediaId: shell.coverMediaId,
      }}
      students={students}
      pages={pages}
      evaluationQuestions={evaluationQuestions}
      versions={versions}
      canRestoreVersion={user.role === "ADMIN"}
      archivedReason={shell.archivedReason}
    />
  );
}

export default async function CeritaDetailPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { id } = await params;
  const sp = await searchParams;
  const raw = sp.tab;
  const initialTab =
    typeof raw === "string" ? raw : Array.isArray(raw) ? (raw[0] ?? null) : null;
  if (initialTab === "preview" || initialTab === "priview") {
    return (
      <ClientRedirect
        href={`/dashboard/cerita/${id}/pratinjau`}
        message="Membuka pratinjau…"
        variant="page"
      />
    );
  }
  return <CeritaDetailContent id={id} initialTab={initialTab} />;
}

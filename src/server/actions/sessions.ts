"use server";

import { cache } from "react";
import {
  batchGetCachedSignedUrls,
  batchSetCachedSignedUrls,
} from "@/lib/signed-url-cache";
import { cachedQuery } from "@/lib/server-cache";
import {
  MediaKind,
  Prisma,
  SessionPhase,
  StoryStatus,
  StudentStatus,
  type LearningSession,
  type SessionObservation,
} from "@prisma/client";
import { revalidatePath } from "next/cache";
import { toActionError } from "@/lib/action-error";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import { applyDomainLocks } from "@/lib/domain-locks";
import { createMcqImagesSignedUrlMap } from "@/lib/mcq-storage";
import { canAdvanceSessionPhase } from "@/lib/session-phase";
import {
  resolveStoryCoverMediaId,
  storyCoverMediaWhere,
} from "@/lib/story-cover";
import { getSupabaseAdmin } from "@/lib/supabase-admin";
import {
  paginationMeta,
  parseListQuery,
  toListResult,
  type ListQueryInput,
  type ListResult,
} from "@/lib/list-query";
import {
  AuthzError,
  assertCanAccessStudent,
  assertCanLeadSession,
  requireSession,
  type PolicyUser,
} from "@/server/policies/access";
import { ensureSessionStudent } from "@/server/sessions/ensure-session-student";
import {
  addObservationSchema,
  advanceSessionPhaseSchema,
  completeDomainSchema,
  enterDomainSchema,
  saveSessionCursorSchema,
  sessionIdSchema,
  startLearningSessionSchema,
  startOrResumeStudentSessionSchema,
  updateSessionStudentSchema,
  type AddObservationInput,
  type AdvanceSessionPhaseInput,
  type CompleteDomainInput,
  type EnterDomainInput,
  type SaveSessionCursorInput,
  type StartLearningSessionInput,
  type StartOrResumeStudentSessionInput,
  type UpdateSessionStudentInput,
} from "@/server/validations/session";

export type ActionOk<T> = { ok: true; data: T };
export type ActionErr = { ok: false; error: string };
export type ActionResult<T> = ActionOk<T> | ActionErr;

/** End session: Admin or session leader only. */
function assertCanManageSession(
  user: PolicyUser,
  session: { ledByUserId: string },
): void {
  if (user.role === "ADMIN") return;
  if (session.ledByUserId === user.id) return;
  throw new AuthzError();
}

/** Read/observe: Admin, leader, or user with access to the session student. */
async function assertCanReadSession(
  user: PolicyUser,
  session: { ledByUserId: string; studentId: string },
): Promise<void> {
  if (user.role === "ADMIN") return;
  if (session.ledByUserId === user.id) return;
  await assertCanAccessStudent(user, session.studentId);
}

export type PublishedStoryOption = {
  id: string;
  title: string;
  description: string;
  categoryId: string;
  categoryName: string;
  categoryDescription: string | null;
  /**
   * @deprecated Cover kategori di-sign di klien via /api/category/[id]/cover.
   * Selalu null dari list — jangan block TTFB dengan N signed URL.
   */
  categoryCoverUrl: string | null;
  pageCount: number;
  /** Cover: prefer IMAGE story-level (pageId null); fallback halaman shared. */
  coverMediaId: string | null;
};

/** Deduped per RSC request — tanpa nested pages + tanpa signed URL storage. */
const fetchPublishedStoriesForSession = async (): Promise<
  PublishedStoryOption[]
> => {
  const stories = await prisma.story.findMany({
    where: {
      status: StoryStatus.PUBLISHED,
      category: { isActive: true },
    },
    orderBy: [{ title: "asc" }],
    take: 100,
    select: {
      id: true,
      title: true,
      description: true,
      categoryId: true,
      category: {
        select: { id: true, name: true, description: true, imageKey: true },
      },
      _count: { select: { pages: true } },
      media: {
        where: storyCoverMediaWhere,
        orderBy: { sortOrder: "desc" },
        take: 1,
        select: { id: true },
      },
    },
  });

  const missingCoverStoryIds = stories
    .filter((s) => !s.media[0]?.id)
    .map((s) => s.id);

  const fallbackCoverByStory = new Map<string, string>();
  if (missingCoverStoryIds.length > 0) {
    // Satu baris first-page shared IMAGE per story (Postgres DISTINCT ON).
    const rows = await prisma.$queryRaw<
      Array<{ id: string; story_id: string }>
    >`
      SELECT DISTINCT ON (p."storyId") m.id, p."storyId" AS story_id
      FROM "story_pages" p
      INNER JOIN "media_assets" m ON m."pageId" = p.id
      WHERE p."storyId" IN (${Prisma.join(missingCoverStoryIds)})
        AND m.kind = CAST('IMAGE' AS "MediaKind")
        AND m."studentId" IS NULL
      ORDER BY p."storyId", p."sortOrder" ASC, m."sortOrder" ASC
    `;
    for (const row of rows) {
      fallbackCoverByStory.set(row.story_id, row.id);
    }
  }

  const categoryKeys = Array.from(
    new Set(
      stories
        .map((s) => s.category.imageKey)
        .filter((k): k is string => typeof k === "string" && k.length > 0),
    ),
  );
  const categoryCoverMap =
    categoryKeys.length > 0
      ? await createMcqImagesSignedUrlMap(categoryKeys, 300)
      : new Map<string, string>();

  return stories.map((story) => ({
    id: story.id,
    title: story.title,
    description: story.description,
    categoryId: story.categoryId,
    categoryName: story.category.name,
    categoryDescription: story.category.description,
    categoryCoverUrl: story.category.imageKey
      ? (categoryCoverMap.get(story.category.imageKey) ?? null)
      : null,
    pageCount: story._count.pages,
    coverMediaId: resolveStoryCoverMediaId({
      storyLevelCoverId: story.media[0]?.id,
      pages: fallbackCoverByStory.has(story.id)
        ? [{ media: [{ id: fallbackCoverByStory.get(story.id)! }] }]
        : [],
    }),
  }));
};

const getCachedPublishedStories = cachedQuery(
  fetchPublishedStoriesForSession,
  ["published-stories-list"],
  { tags: ["published-stories"], revalidate: 300 },
);

/** Deduped per RSC request + cached globally across requests with tag invalidation. */
export const listPublishedStoriesForSession = cache(
  async (): Promise<PublishedStoryOption[]> => {
    await requireSession();
    return getCachedPublishedStories();
  },
);

const getCachedPublishedStoriesCount = cachedQuery(
  async () => {
    return prisma.story.count({
      where: {
        status: StoryStatus.PUBLISHED,
        category: { isActive: true },
      },
    });
  },
  ["published-stories-count"],
  { tags: ["published-stories"], revalidate: 300 },
);

/** Hanya boolean/count — jangan tarik katalog penuh untuk kartu entry dasbor. */
export const countPublishedStoriesForSession = cache(
  async (): Promise<number> => {
    await requireSession();
    return getCachedPublishedStoriesCount();
  },
);

export type ListedSession = {
  id: string;
  startedAt: Date;
  endedAt: Date | null;
  phase: SessionPhase;
  student: { id: string; initials: string; displayName: string };
  story: { id: string; title: string } | null;
  ledBy: { id: string; name: string };
};
const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export async function listLearningSessionsForViewer(
  raw: ListQueryInput = {},
): Promise<ListResult<ListedSession>> {
  const user = await requireSession();
  const parsed = parseListQuery(raw, {
    allowedSort: ["startedAt"],
    defaultSort: "startedAt",
    defaultOrder: "desc",
    filters: {
      state: ["OPEN", "ENDED", "ALL"],
    },
  });

  const studentIdRaw =
    typeof raw.studentId === "string" ? raw.studentId.trim() : "";
  const studentId = UUID_RE.test(studentIdRaw) ? studentIdRaw : undefined;

  const and: Prisma.LearningSessionWhereInput[] = [];

  let allowedStudentIds: string[] | null = null;
  if (user.role === "TERAPIS") {
    const rows = await prisma.therapistAssignment.findMany({
      where: { therapistId: user.id, endedAt: null },
      select: { studentId: true },
    });
    allowedStudentIds = rows.map((r) => r.studentId);
  } else if (user.role === "ORANG_TUA") {
    const rows = await prisma.parentLink.findMany({
      where: { parentId: user.id, isActive: true },
      select: { studentId: true },
    });
    allowedStudentIds = rows.map((r) => r.studentId);
  }

  if (allowedStudentIds !== null && allowedStudentIds.length === 0) {
    return toListResult(
      [],
      paginationMeta({
        page: parsed.page,
        pageSize: parsed.pageSize,
        total: 0,
      }),
    );
  }

  if (studentId) {
    if (allowedStudentIds !== null && !allowedStudentIds.includes(studentId)) {
      return toListResult(
        [],
        paginationMeta({
          page: parsed.page,
          pageSize: parsed.pageSize,
          total: 0,
        }),
      );
    }
    and.push({ studentId });
  } else if (allowedStudentIds !== null) {
    and.push({ studentId: { in: allowedStudentIds } });
  }
  if (parsed.filters.state === "OPEN") {
    and.push({ endedAt: null });
  } else if (parsed.filters.state === "ENDED") {
    and.push({ endedAt: { not: null } });
  }

  if (parsed.q) {
    and.push({
      OR: [
        {
          student: {
            initials: { contains: parsed.q, mode: "insensitive" },
          },
        },
        { story: { title: { contains: parsed.q, mode: "insensitive" } } },
        { ledBy: { name: { contains: parsed.q, mode: "insensitive" } } },
      ],
    });
  }

  const where: Prisma.LearningSessionWhereInput =
    and.length === 0 ? {} : { AND: and };

  const skip = (Math.max(parsed.page, 1) - 1) * parsed.pageSize;
  const [total, items] = await Promise.all([
    prisma.learningSession.count({ where }),
    prisma.learningSession.findMany({
      where,
      select: {
        id: true,
        startedAt: true,
        endedAt: true,
        phase: true,
        student: { select: { id: true, initials: true, displayName: true } },
        story: { select: { id: true, title: true } },
        ledBy: { select: { id: true, name: true } },
      },
      orderBy: { startedAt: parsed.order },
      skip,
      take: parsed.pageSize,
    }),
  ]);
  const meta = paginationMeta({
    page: parsed.page,
    pageSize: parsed.pageSize,
    total,
  });

  return toListResult(items, meta);
}

export async function startLearningSession(
  input: StartLearningSessionInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const parsed = startLearningSessionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();
    await assertCanLeadSession(user, parsed.data.studentId);

    const [student, story] = await Promise.all([
      prisma.student.findUnique({
        where: { id: parsed.data.studentId },
        select: {
          id: true,
          status: true,
          imageKey: true,
          requirePhotoForSession: true,
        },
      }),
      prisma.story.findUnique({
        where: { id: parsed.data.storyId },
        select: { id: true, status: true },
      }),
    ]);
    if (!student) throw new AuthzError("Murid tidak ditemukan", 404);
    if (student.status !== StudentStatus.ACTIVE) {
      throw new AuthzError("Murid tidak aktif");
    }
    if (student.requirePhotoForSession && !student.imageKey) {
      return {
        ok: false,
        error:
          "Murid ini wajib punya foto profil sebelum sesi. Unggah foto di halaman detail murid.",
      };
    }

    if (!story) throw new AuthzError("Cerita tidak ditemukan", 404);
    if (story.status !== StoryStatus.PUBLISHED) {
      throw new AuthzError("Hanya cerita terbit yang dapat dipelajari");
    }

    const session = await prisma.learningSession.create({
      data: {
        studentId: parsed.data.studentId,
        storyId: parsed.data.storyId,
        ledByUserId: user.id,
        phase: SessionPhase.DOMAIN,
      },
      select: { id: true },
    });

    await writeAudit({
      actorId: user.id,
      action: "session.start",
      entityType: "LearningSession",
      entityId: session.id,
      metadata: {
        studentId: parsed.data.studentId,
        storyId: parsed.data.storyId,
      },
    });

    revalidatePath("/dashboard/sesi");
    return { ok: true, data: session };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal memulai sesi belajar"),
    };
  }
}

/** Mulai sesi baru (PRETEST) atau lanjut sesi terbuka murid yang sama. */
export async function startOrResumeStudentSession(
  input: StartOrResumeStudentSessionInput,
): Promise<ActionResult<{ id: string; resumed: boolean }>> {
  try {
    const parsed = startOrResumeStudentSessionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();
    await assertCanLeadSession(user, parsed.data.studentId);

    const student = await prisma.student.findUnique({
      where: { id: parsed.data.studentId },
      select: {
        id: true,
        status: true,
        imageKey: true,
        requirePhotoForSession: true,
      },
    });
    if (!student) throw new AuthzError("Murid tidak ditemukan", 404);
    if (student.status !== StudentStatus.ACTIVE) {
      throw new AuthzError("Murid tidak aktif");
    }
    if (student.requirePhotoForSession && !student.imageKey) {
      return {
        ok: false,
        error:
          "Murid ini wajib punya foto profil sebelum sesi. Unggah foto di halaman detail murid.",
      };
    }

    const open = await prisma.learningSession.findFirst({
      where: {
        studentId: parsed.data.studentId,
        endedAt: null,
      },
      orderBy: { startedAt: "desc" },
      select: { id: true },
    });
    if (open) {
      return { ok: true, data: { id: open.id, resumed: true } };
    }

    const session = await prisma.learningSession.create({
      data: {
        studentId: parsed.data.studentId,
        storyId: null,
        ledByUserId: user.id,
        phase: SessionPhase.PRETEST,
        currentPageIndex: 0,
      },
      select: { id: true },
    });

    await writeAudit({
      actorId: user.id,
      action: "session.start",
      entityType: "LearningSession",
      entityId: session.id,
      metadata: {
        studentId: parsed.data.studentId,
        phase: SessionPhase.PRETEST,
      },
    });

    revalidatePath("/dashboard/sesi");
    return { ok: true, data: { id: session.id, resumed: false } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal memulai atau melanjutkan sesi"),
    };
  }
}

export type SessionDomainCard = {
  categoryId: string;
  name: string;
  description: string | null;
  storyId: string;
  storyTitle: string;
  /** Ada cover kategori di storage (imageKey). */
  hasCover: boolean;
  completed: boolean;
  /** Belum selesai dan ada domain sebelumnya yang belum selesai (urut sortOrder). */
  locked: boolean;
  lastPageIndex: number;
};

export type SessionHubPayload = {
  id: string;
  phase: SessionPhase;
  startedAt: Date;
  endedAt: Date | null;
  currentPageIndex: number;
  currentCategoryId: string | null;
  storyId: string | null;
  student: { id: string; initials: string; displayName: string };
  domains: SessionDomainCard[];
  allDomainsComplete: boolean;
  observations: Array<{
    id: string;
    note: string;
    recordedAt: Date;
    recordedBy: { id: string; name: string };
  }>;
};

type DomainProgressRow = {
  categoryId: string;
  lastPageIndex: number;
  completedAt: Date | null;
};

/** Domain = kategori aktif yang punya ≥1 cerita PUBLISHED; cerita = title asc pertama. */
async function loadDomainCards(
  domainProgress: DomainProgressRow[],
): Promise<SessionDomainCard[]> {
  const categories = await prisma.storyCategory.findMany({
    where: {
      isActive: true,
      stories: { some: { status: StoryStatus.PUBLISHED } },
    },
    orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
    select: {
      id: true,
      name: true,
      description: true,
      imageKey: true,
      stories: {
        where: { status: StoryStatus.PUBLISHED },
        orderBy: { title: "asc" },
        take: 1,
        select: { id: true, title: true },
      },
    },
  });

  const progressByCategory = new Map(
    domainProgress.map((p) => [p.categoryId, p]),
  );

  const unordered = categories
    .filter((c) => c.stories[0])
    .map((c) => {
      const story = c.stories[0]!;
      const progress = progressByCategory.get(c.id);
      return {
        categoryId: c.id,
        name: c.name,
        description: c.description,
        storyId: story.id,
        storyTitle: story.title,
        hasCover: Boolean(c.imageKey),
        completed: Boolean(progress?.completedAt),
        lastPageIndex: progress?.lastPageIndex ?? 0,
      };
    });

  return applyDomainLocks(unordered);
}

export async function listSessionDomains(
  sessionId: string,
): Promise<SessionDomainCard[]> {
  const parsed = sessionIdSchema.safeParse({ sessionId });
  if (!parsed.success) throw new AuthzError("Sesi tidak ditemukan", 404);
  const user = await requireSession();

  const session = await prisma.learningSession.findUnique({
    where: { id: parsed.data.sessionId },
    select: {
      id: true,
      ledByUserId: true,
      studentId: true,
      domainProgress: {
        select: {
          categoryId: true,
          lastPageIndex: true,
          completedAt: true,
        },
      },
    },
  });
  if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
  await assertCanReadSession(user, session);

  return loadDomainCards(session.domainProgress);
}

export async function getSessionHub(
  sessionId: string,
): Promise<SessionHubPayload> {
  const parsed = sessionIdSchema.safeParse({ sessionId });
  if (!parsed.success) throw new AuthzError("Sesi tidak ditemukan", 404);
  const user = await requireSession();

  const session = await prisma.learningSession.findUnique({
    where: { id: parsed.data.sessionId },
    select: {
      id: true,
      phase: true,
      startedAt: true,
      endedAt: true,
      currentPageIndex: true,
      currentCategoryId: true,
      storyId: true,
      ledByUserId: true,
      studentId: true,
      student: { select: { id: true, initials: true, displayName: true } },
      domainProgress: {
        select: {
          categoryId: true,
          lastPageIndex: true,
          completedAt: true,
        },
      },
      observations: {
        orderBy: { recordedAt: "desc" },
        take: 50,
        select: {
          id: true,
          note: true,
          recordedAt: true,
          recordedBy: { select: { id: true, name: true } },
        },
      },
    },
  });
  if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
  await assertCanReadSession(user, session);

  const domains = await loadDomainCards(session.domainProgress);
  return {
    id: session.id,
    phase: session.phase,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    currentPageIndex: session.currentPageIndex,
    currentCategoryId: session.currentCategoryId,
    storyId: session.storyId,
    student: session.student,
    domains,
    allDomainsComplete:
      domains.length > 0 && domains.every((d) => d.completed),
    observations: session.observations,
  };
}

export type AdvanceSessionPhaseResult = {
  phase: SessionPhase;
  domains: SessionDomainCard[];
  allDomainsComplete: boolean;
};

export async function advanceSessionPhase(
  input: AdvanceSessionPhaseInput,
): Promise<ActionResult<AdvanceSessionPhaseResult>> {
  try {
    const parsed = advanceSessionPhaseSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();
    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        phase: true,
        endedAt: true,
        ledByUserId: true,
        studentId: true,
        domainProgress: {
          select: {
            categoryId: true,
            lastPageIndex: true,
            completedAt: true,
          },
        },
      },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      return { ok: false, error: "Sesi sudah berakhir" };
    }

    const nextPhase = parsed.data.phase as SessionPhase;
    if (!canAdvanceSessionPhase(session.phase, nextPhase)) {
      return { ok: false, error: "Transisi fase tidak diizinkan" };
    }

    const domains = await loadDomainCards(session.domainProgress);
    if (
      nextPhase === SessionPhase.QUIZ ||
      nextPhase === SessionPhase.POSTTEST
    ) {
      if (domains.length === 0 || !domains.every((d) => d.completed)) {
        return {
          ok: false,
          error:
            nextPhase === SessionPhase.QUIZ
              ? "Selesaikan semua domain sebelum Tes"
              : "Selesaikan semua domain sebelum Posttest",
        };
      }
    }

    const data: Prisma.LearningSessionUpdateInput = {
      phase: nextPhase,
    };
    if (nextPhase === SessionPhase.DOMAIN) {
      data.story = { disconnect: true };
      data.currentCategory = { disconnect: true };
      data.currentPageIndex = 0;
    }
    if (nextPhase === SessionPhase.DONE) {
      data.endedAt = new Date();
    }

    const updated = await prisma.learningSession.update({
      where: { id: session.id },
      data,
      select: { id: true, phase: true, endedAt: true },
    });

    if (nextPhase === SessionPhase.DONE) {
      await writeAudit({
        actorId: user.id,
        action: "session.end",
        entityType: "LearningSession",
        entityId: updated.id,
        metadata: { phase: SessionPhase.DONE },
      });
      revalidatePath("/dashboard/sesi");
    }

    // Skip revalidatePath jalankan — klien update state lokal (hindari RSC penuh).
    return {
      ok: true,
      data: {
        phase: updated.phase,
        domains,
        allDomainsComplete:
          domains.length > 0 && domains.every((d) => d.completed),
      },
    };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal mengubah fase sesi"),
    };
  }
}

export async function saveSessionCursor(
  input: SaveSessionCursorInput,
): Promise<ActionResult<{ pageIndex: number }>> {
  try {
    const parsed = saveSessionCursorSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();
    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        endedAt: true,
        ledByUserId: true,
        currentCategoryId: true,
        storyId: true,
      },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      return { ok: false, error: "Sesi sudah berakhir" };
    }

    const categoryId =
      parsed.data.categoryId === undefined
        ? session.currentCategoryId
        : parsed.data.categoryId;
    const storyId =
      parsed.data.storyId === undefined ? session.storyId : parsed.data.storyId;

    let pageIndex = parsed.data.pageIndex;
    if (storyId) {
      const pageCount = await prisma.storyPage.count({
        where: { storyId },
      });
      if (pageCount > 0) {
        pageIndex = Math.max(0, Math.min(pageCount - 1, pageIndex));
      } else {
        pageIndex = 0;
      }
    } else {
      pageIndex = Math.max(0, pageIndex);
    }

    await prisma.$transaction(async (tx) => {
      await tx.learningSession.update({
        where: { id: session.id },
        data: {
          currentPageIndex: pageIndex,
          currentCategoryId: categoryId,
          storyId,
        },
      });

      if (categoryId && storyId) {
        await tx.sessionDomainProgress.upsert({
          where: {
            sessionId_categoryId: {
              sessionId: session.id,
              categoryId,
            },
          },
          create: {
            sessionId: session.id,
            categoryId,
            storyId,
            lastPageIndex: pageIndex,
          },
          update: {
            storyId,
            lastPageIndex: pageIndex,
          },
        });
      }
    });

    return { ok: true, data: { pageIndex } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal menyimpan posisi sesi"),
    };
  }
}

/** Masuk domain: set story/kategori cursor, buat progress jika belum ada. */
export async function enterDomain(
  input: EnterDomainInput,
): Promise<ActionResult<{ storyId: string; pageIndex: number }>> {
  try {
    const parsed = enterDomainSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();
    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        phase: true,
        endedAt: true,
        ledByUserId: true,
        domainProgress: {
          select: {
            categoryId: true,
            lastPageIndex: true,
            completedAt: true,
          },
        },
      },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      return { ok: false, error: "Sesi sudah berakhir" };
    }
    if (session.phase !== SessionPhase.DOMAIN) {
      return { ok: false, error: "Sesi belum di fase Domain" };
    }

    // Satu query ringan: urutan domain + storyId — tanpa loadDomainCards penuh.
    const categories = await prisma.storyCategory.findMany({
      where: {
        isActive: true,
        stories: { some: { status: StoryStatus.PUBLISHED } },
      },
      orderBy: [{ sortOrder: "asc" }, { name: "asc" }],
      select: {
        id: true,
        stories: {
          where: { status: StoryStatus.PUBLISHED },
          orderBy: { title: "asc" },
          take: 1,
          select: { id: true },
        },
      },
    });
    const progressByCategory = new Map(
      session.domainProgress.map((p) => [p.categoryId, p]),
    );
    const lockedList = applyDomainLocks(
      categories
        .filter((c) => c.stories[0])
        .map((c) => ({
          categoryId: c.id,
          storyId: c.stories[0]!.id,
          completed: Boolean(progressByCategory.get(c.id)?.completedAt),
        })),
    );
    const target = lockedList.find(
      (d) => d.categoryId === parsed.data.categoryId,
    );
    if (!target) {
      return { ok: false, error: "Domain tidak tersedia" };
    }
    if (target.locked) {
      return { ok: false, error: "Selesaikan domain sebelumnya dulu" };
    }

    const existing = session.domainProgress.find(
      (p) => p.categoryId === target.categoryId,
    );
    const pageCount = await prisma.storyPage.count({
      where: { storyId: target.storyId },
    });
    const rawIndex = existing?.lastPageIndex ?? 0;
    let pageIndex =
      pageCount > 0
        ? Math.max(0, Math.min(pageCount - 1, rawIndex))
        : 0;
    // Domain belum selesai tapi cursor sudah di halaman terakhir → biasanya
    // racun dari domain sebelumnya (stale reader). Mulai ulang dari halaman 1.
    if (
      !existing?.completedAt &&
      pageCount > 1 &&
      pageIndex >= pageCount - 1
    ) {
      pageIndex = 0;
    }

    await prisma.$transaction(async (tx) => {
      await tx.learningSession.update({
        where: { id: session.id },
        data: {
          storyId: target.storyId,
          currentCategoryId: target.categoryId,
          currentPageIndex: pageIndex,
        },
      });
      await tx.sessionDomainProgress.upsert({
        where: {
          sessionId_categoryId: {
            sessionId: session.id,
            categoryId: target.categoryId,
          },
        },
        create: {
          sessionId: session.id,
          categoryId: target.categoryId,
          storyId: target.storyId,
          lastPageIndex: pageIndex,
        },
        update: {
          storyId: target.storyId,
          lastPageIndex: pageIndex,
        },
      });
    });

    revalidatePath(`/belajar/${session.id}`);
    return { ok: true, data: { storyId: target.storyId, pageIndex } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal membuka domain"),
    };
  }
}

export async function completeDomain(
  input: CompleteDomainInput,
): Promise<ActionResult<{ categoryId: string }>> {
  try {
    const parsed = completeDomainSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();
    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        phase: true,
        endedAt: true,
        ledByUserId: true,
        storyId: true,
      },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      return { ok: false, error: "Sesi sudah berakhir" };
    }
    if (session.phase !== SessionPhase.DOMAIN) {
      return { ok: false, error: "Sesi belum di fase Domain" };
    }

    const progress = await prisma.sessionDomainProgress.findUnique({
      where: {
        sessionId_categoryId: {
          sessionId: session.id,
          categoryId: parsed.data.categoryId,
        },
      },
      select: { id: true, storyId: true, completedAt: true },
    });
    if (!progress) {
      return { ok: false, error: "Domain belum dimulai" };
    }

    await prisma.$transaction(async (tx) => {
      if (!progress.completedAt) {
        await tx.sessionDomainProgress.update({
          where: { id: progress.id },
          data: { completedAt: new Date() },
        });
      }
      await tx.learningSession.update({
        where: { id: session.id },
        data: {
          storyId: null,
          currentCategoryId: null,
          currentPageIndex: 0,
        },
      });
    });

    revalidatePath(`/sesi/jalankan/${session.id}`);
    return { ok: true, data: { categoryId: parsed.data.categoryId } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal menandai domain selesai"),
    };
  }
}

export async function addObservation(
  input: AddObservationInput,
): Promise<ActionResult<SessionObservation>> {
  try {
    const parsed = addObservationSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();

    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: { id: true, ledByUserId: true, studentId: true, endedAt: true },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    await assertCanReadSession(user, session);
    if (session.endedAt) {
      throw new AuthzError("Sesi sudah berakhir");
    }

    // Catatan mengikuti nama murid yang dipilih di UI (bukan race state lama).
    await ensureSessionStudent(user, session, parsed.data.studentId);

    const observation = await prisma.sessionObservation.create({
      data: {
        sessionId: parsed.data.sessionId,
        recordedById: user.id,
        note: parsed.data.note,
      },
    });

    revalidatePath(`/belajar/${parsed.data.sessionId}`);
    revalidatePath("/dashboard/sesi");
    return { ok: true, data: observation };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal menyimpan catatan"),
    };
  }
}

export async function endLearningSession(
  input: { sessionId: string },
): Promise<ActionResult<LearningSession>> {
  try {
    const parsed = sessionIdSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();

    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      throw new AuthzError("Sesi sudah berakhir");
    }

    const updated = await prisma.learningSession.update({
      where: { id: parsed.data.sessionId },
      data: { endedAt: new Date(), phase: SessionPhase.DONE },
    });

    await writeAudit({
      actorId: user.id,
      action: "session.end",
      entityType: "LearningSession",
      entityId: updated.id,
    });

    revalidatePath(`/belajar/${parsed.data.sessionId}`);
    revalidatePath(`/sesi/jalankan/${parsed.data.sessionId}`);
    revalidatePath("/dashboard/sesi");
    return { ok: true, data: updated };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal mengakhiri sesi"),
    };
  }
}

export type SessionMediaRef = {
  id: string;
  altText: string | null;
  sortOrder: number;
  url?: string | null;
};

/** Child-safe MCQ — tanpa correctKey. */
export type SessionPageMcq = {
  id: string;
  prompt: string;
  promptImageUrl: string | null;
  choices: Array<{
    key: string;
    labelText: string;
    imageUrl: string | null;
  }>;
  selectedKey: string | null;
};

export type SessionReaderPage = {
  id: string;
  sortOrder: number;
  title: string;
  bodyText: string;
  /** Foto murid personalisasi untuk murid sesi saat ini. */
  portraitImage: SessionMediaRef | null;
  /**
   * Foto personalisasi per murid (ganti nama tanpa refresh penuh).
   * URL boleh null — klien ambil signed URL via /api/media/[id].
   */
  portraitsByStudentId: Record<string, SessionMediaRef>;
  /** Ilustrasi umum admin (studentId null). */
  storyImages: SessionMediaRef[];
  /** Audio narasi umum (studentId null). */
  storyAudios: SessionMediaRef[];
  /** Soal pilihan opsional (tanpa kunci jawaban). */
  mcq: SessionPageMcq | null;
};

export type SessionForReader = {
  id: string;
  startedAt: Date;
  endedAt: Date | null;
  phase: SessionPhase;
  currentPageIndex: number;
  currentCategoryId: string | null;
  student: { id: string; initials: string; displayName: string };
  /** Murid yang boleh dipilih di child mode (ganti mid-session). */
  studentOptions: Array<{ id: string; initials: string; displayName: string }>;
  story: { id: string; title: string; categoryName: string; categoryId: string };
  /** Cerita terbit untuk ganti cerita mid-session. */
  availableStories: PublishedStoryOption[];
  pages: SessionReaderPage[];
  observations: Array<{
    id: string;
    note: string;
    recordedAt: Date;
    recordedBy: { id: string; name: string };
  }>;
  /** Preferensi pemandu sesi (ukuran teks + sakelar audio + skin). */
  preference: {
    textSize: "SM" | "MD" | "LG" | "XL";
    audioEnabled: boolean;
    uiSkin: "CERMIN" | "XP";
  };
};

type ReaderMediaRow = {
  id: string;
  pageId: string | null;
  kind: MediaKind;
  altText: string | null;
  sortOrder: number;
  studentId: string | null;
  storageKey: string;
  storageBucket: string;
};

export async function getSessionForReader(
  sessionId: string,
): Promise<SessionForReader> {
  const parsed = sessionIdSchema.safeParse({ sessionId });
  if (!parsed.success) throw new AuthzError("Sesi tidak ditemukan", 404);
  const user = await requireSession();

  // Pages tanpa media; media ±1 query terpisah. Opsi murid lazy di klien.
  const [session, preferenceRow] = await Promise.all([
    prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        startedAt: true,
        endedAt: true,
        phase: true,
        currentPageIndex: true,
        currentCategoryId: true,
        studentId: true,
        storyId: true,
        ledByUserId: true,
        student: { select: { id: true, initials: true, displayName: true } },
        story: {
          select: {
            id: true,
            title: true,
            categoryId: true,
            category: { select: { name: true } },
            pages: {
              orderBy: { sortOrder: "asc" },
              select: {
                id: true,
                sortOrder: true,
                title: true,
                bodyText: true,
              },
            },
          },
        },
        observations: {
          orderBy: { recordedAt: "desc" },
          take: 10,
          select: {
            id: true,
            note: true,
            recordedAt: true,
            recordedBy: { select: { id: true, name: true } },
          },
        },
      },
    }),
    prisma.userPreference.findUnique({
      where: { userId: user.id },
      select: { textSize: true, audioEnabled: true, uiSkin: true },
    }),
  ]);

  if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
  await assertCanReadSession(user, session);
  if (!session.story) {
    throw new AuthzError("Sesi belum punya cerita aktif", 404);
  }

  const preference = preferenceRow ?? {
    textSize: "MD" as const,
    audioEnabled: true,
    uiSkin: "CERMIN" as const,
  };

  const studentId = session.student.id;
  const pages = session.story.pages;
  const observations = session.observations;
  const availableStories: PublishedStoryOption[] = [];
  // First paint: hanya murid sesi. Dropdown load list penuh saat fokus.
  const studentOptions = [session.student];

  const cur = Math.max(0, session.currentPageIndex ?? 0);
  const signFrom = Math.max(0, cur - 1);
  const signTo = Math.min(pages.length - 1, cur + 1);
  const windowPageIds = pages
    .slice(signFrom, signTo + 1)
    .map((p) => p.id)
    .filter(Boolean);

  const mediaRows: ReaderMediaRow[] =
    windowPageIds.length === 0
      ? []
      : await prisma.mediaAsset.findMany({
          where: { pageId: { in: windowPageIds } },
          orderBy: { sortOrder: "asc" },
          select: {
            id: true,
            pageId: true,
            kind: true,
            altText: true,
            sortOrder: true,
            studentId: true,
            storageKey: true,
            storageBucket: true,
          },
        });

  const mediaByPage = new Map<string, ReaderMediaRow[]>();
  for (const m of mediaRows) {
    if (!m.pageId) continue;
    const list = mediaByPage.get(m.pageId) ?? [];
    list.push(m);
    mediaByPage.set(m.pageId, list);
  }

  // Pre-sign hanya jendela ±1 — sisanya lewat /api/media di klien.
  const mediaToSign = new Map<string, { key: string; bucket: string }>();
  for (const pageId of windowPageIds) {
    const pageMedia = mediaByPage.get(pageId) ?? [];
    for (const m of pageMedia) {
      if (m.kind === MediaKind.IMAGE && m.studentId === studentId) {
        mediaToSign.set(m.id, {
          key: m.storageKey,
          bucket: m.storageBucket || "cermin-media",
        });
      }
    }
    for (const m of pageMedia) {
      if (m.studentId == null) {
        mediaToSign.set(m.id, {
          key: m.storageKey,
          bucket: m.storageBucket || "cermin-media",
        });
      }
    }
  }

  const signedUrlMap = new Map<string, string>();
  if (mediaToSign.size > 0) {
    try {
      const byBucket = new Map<string, Array<{ id: string; key: string }>>();
      for (const [id, item] of mediaToSign.entries()) {
        const list = byBucket.get(item.bucket) ?? [];
        list.push({ id, key: item.key });
        byBucket.set(item.bucket, list);
      }
      await Promise.all(
        Array.from(byBucket.entries()).map(async ([bucket, items]) => {
          const keys = items.map((x) => x.key);
          const byKey = new Map(items.map((x) => [x.key, x.id]));
          const { hits, misses } = batchGetCachedSignedUrls(bucket, keys);

          for (const [key, url] of hits.entries()) {
            const id = byKey.get(key);
            if (id) signedUrlMap.set(id, url);
          }

          if (misses.length === 0) return;

          const supabase = getSupabaseAdmin();
          const { data, error } = await supabase.storage
            .from(bucket)
            .createSignedUrls(misses, 300);
          if (!error && data) {
            const toCache: Array<{ key: string; url: string }> = [];
            for (let i = 0; i < data.length; i++) {
              const res = data[i] as {
                signedUrl?: string;
                path?: string;
              } | null;
              if (!res?.signedUrl) continue;
              const key = res.path ?? misses[i];
              const id = byKey.get(key);
              if (id) signedUrlMap.set(id, res.signedUrl);
              if (key) toCache.push({ key, url: res.signedUrl });
            }
            if (toCache.length > 0) {
              batchSetCachedSignedUrls(bucket, toCache, 300);
            }
          }
        }),
      );
    } catch {
      // klien fallback /api/media/[id]
    }
  }

  const toRef = (m: {
    id: string;
    altText: string | null;
    sortOrder: number;
  }): SessionMediaRef => ({
    id: m.id,
    altText: m.altText,
    sortOrder: m.sortOrder,
    url: signedUrlMap.get(m.id) ?? null,
  });

  const pagesWithMcq: SessionReaderPage[] = pages.map((page) => {
    const pageMedia = mediaByPage.get(page.id) ?? [];
    const imagesAll = pageMedia.filter((m) => m.kind === MediaKind.IMAGE);
    const personalized = imagesAll.filter((m) => m.studentId === studentId);
    const shared = imagesAll.filter((m) => m.studentId == null);
    const sharedAudio = pageMedia.filter(
      (m) => m.kind === MediaKind.AUDIO && m.studentId == null,
    );

    const portraitsByStudentId: Record<string, SessionMediaRef> = {};
    for (const img of imagesAll) {
      if (img.studentId == null) continue;
      const existing = portraitsByStudentId[img.studentId];
      if (!existing || img.sortOrder < existing.sortOrder) {
        portraitsByStudentId[img.studentId] = {
          id: img.id,
          altText: img.altText,
          sortOrder: img.sortOrder,
          url:
            img.studentId === studentId
              ? (signedUrlMap.get(img.id) ?? null)
              : null,
        };
      }
    }

    return {
      id: page.id,
      sortOrder: page.sortOrder,
      title: page.title,
      bodyText: page.bodyText,
      portraitImage: personalized[0] ? toRef(personalized[0]) : null,
      portraitsByStudentId,
      storyImages: shared.map(toRef),
      storyAudios: sharedAudio.map(toRef),
      mcq: null,
    };
  });

  return {
    id: session.id,
    startedAt: session.startedAt,
    endedAt: session.endedAt,
    phase: session.phase,
    currentPageIndex: session.currentPageIndex,
    currentCategoryId: session.currentCategoryId,
    student: session.student,
    studentOptions,
    story: {
      id: session.story.id,
      title: session.story.title,
      categoryName: session.story.category.name,
      categoryId: session.story.categoryId,
    },
    availableStories,
    pages: pagesWithMcq,
    observations,
    preference,
  };
}

/** Ganti murid pada sesi aktif — foto personalisasi di child mode ikut berubah. */
export async function updateSessionStudent(
  input: UpdateSessionStudentInput,
): Promise<ActionResult<{ sessionId: string; studentId: string }>> {
  try {
    const parsed = updateSessionStudentSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();

    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        ledByUserId: true,
        studentId: true,
        endedAt: true,
      },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      throw new AuthzError("Sesi sudah berakhir");
    }

    if (session.studentId === parsed.data.studentId) {
      return {
        ok: true,
        data: { sessionId: session.id, studentId: session.studentId },
      };
    }

    const [, student] = await Promise.all([
      assertCanLeadSession(user, parsed.data.studentId),
      prisma.student.findFirst({
        where: {
          id: parsed.data.studentId,
          status: StudentStatus.ACTIVE,
        },
        select: { id: true },
      }),
    ]);
    if (!student) {
      return { ok: false, error: "Murid tidak ditemukan atau tidak aktif" };
    }

    await prisma.learningSession.update({
      where: { id: session.id },
      data: { studentId: parsed.data.studentId },
    });

    // Audit + revalidate dasbor di background — UI belajar sudah update lokal.
    void writeAudit({
      actorId: user.id,
      action: "session.student.change",
      entityType: "LearningSession",
      entityId: session.id,
      metadata: {
        fromStudentId: session.studentId,
        toStudentId: parsed.data.studentId,
      },
    });
    revalidatePath("/dashboard/sesi");

    return {
      ok: true,
      data: { sessionId: session.id, studentId: parsed.data.studentId },
    };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal mengganti murid sesi"),
    };
  }
}

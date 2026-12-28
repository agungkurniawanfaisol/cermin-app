"use server";

import { cache } from "react";
import { signMediaUrls } from "@/lib/sign-media-urls";
import { STORY_IMAGE_DISPLAY } from "@/lib/story-image";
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
import { activeStudentIdsForLeader } from "@/server/policies/leader-students";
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

/** Pooler Supabase dari WSL sering >2s dapat koneksi. Default Prisma maxWait 2s membatalkan transaksi. */
const sessionTx = { maxWait: 15_000, timeout: 20_000 } as const;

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
  /** URL sampul sudah ditandatangani. Null jika tidak ada gambar. */
  coverUrl: string | null;
};

type PublishedStoryRow = Omit<PublishedStoryOption, "coverUrl"> & {
  coverStorageKey: string | null;
  coverBucket: string | null;
};

/** Deduped per RSC request — tanpa nested pages. URL sampul ditandatangani setelah cache. */
const fetchPublishedStoriesForSession = async (): Promise<
  PublishedStoryRow[]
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
        select: { id: true, storageKey: true, storageBucket: true },
      },
    },
  });

  const missingCoverStoryIds = stories
    .filter((s) => !s.media[0]?.id)
    .map((s) => s.id);

  const fallbackCoverByStory = new Map<
    string,
    { id: string; storageKey: string; storageBucket: string | null }
  >();
  if (missingCoverStoryIds.length > 0) {
    // Satu baris first-page shared IMAGE per story (Postgres DISTINCT ON).
    const rows = await prisma.$queryRaw<
      Array<{
        id: string;
        story_id: string;
        storage_key: string;
        storage_bucket: string | null;
      }>
    >`
      SELECT DISTINCT ON (p."storyId")
        m.id,
        p."storyId" AS story_id,
        m."storageKey" AS storage_key,
        m."storageBucket" AS storage_bucket
      FROM "story_pages" p
      INNER JOIN "media_assets" m ON m."pageId" = p.id
      WHERE p."storyId" IN (${Prisma.join(missingCoverStoryIds)})
        AND m.kind = CAST('IMAGE' AS "MediaKind")
        AND m."studentId" IS NULL
      ORDER BY p."storyId", p."sortOrder" ASC, m."sortOrder" ASC
    `;
    for (const row of rows) {
      fallbackCoverByStory.set(row.story_id, {
        id: row.id,
        storageKey: row.storage_key,
        storageBucket: row.storage_bucket,
      });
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

  return stories.map((story) => {
    const fallback = fallbackCoverByStory.get(story.id);
    const storyCover = story.media[0];
    const coverMediaId = resolveStoryCoverMediaId({
      storyLevelCoverId: storyCover?.id,
      pages: fallback ? [{ media: [{ id: fallback.id }] }] : [],
    });
    const coverFromStory = storyCover?.id === coverMediaId ? storyCover : null;
    return {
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
      coverMediaId,
      coverStorageKey:
        coverFromStory?.storageKey ?? fallback?.storageKey ?? null,
      coverBucket:
        coverFromStory?.storageBucket ?? fallback?.storageBucket ?? null,
    };
  });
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
    const rows = await getCachedPublishedStories();
    const urls = await signMediaUrls(
      rows.flatMap((row) =>
        row.coverMediaId && row.coverStorageKey
          ? [
              {
                id: row.coverMediaId,
                storageKey: row.coverStorageKey,
                storageBucket: row.coverBucket,
              },
            ]
          : [],
      ),
    );
    return rows.map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      categoryId: row.categoryId,
      categoryName: row.categoryName,
      categoryDescription: row.categoryDescription,
      categoryCoverUrl: row.categoryCoverUrl,
      pageCount: row.pageCount,
      coverMediaId: row.coverMediaId,
      coverUrl: row.coverMediaId
        ? (urls.get(row.coverMediaId) ?? null)
        : null,
    }));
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
  /** Cover cerita (gambar utama), sama dengan tab Identitas. */
  coverMediaId: string | null;
  coverUrl: string | null;
  hasCover: boolean;
  completed: boolean;
  /** Belum selesai dan ada cerita sebelumnya yang belum selesai. */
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
  storyId: string;
  categoryId: string;
  lastPageIndex: number;
  completedAt: Date | null;
};

type PublishedStoryCard = {
  id: string;
  title: string;
  categoryId: string;
  coverMediaId: string | null;
  coverStorageKey: string | null;
  coverBucket: string | null;
};

/** Cerita terbit di kategori aktif. Urutan: sortOrder kategori, lalu judul. */
async function listPublishedStoryCards(): Promise<PublishedStoryCard[]> {
  const stories = await prisma.story.findMany({
    where: {
      status: StoryStatus.PUBLISHED,
      category: { isActive: true },
    },
    orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }],
    select: {
      id: true,
      title: true,
      categoryId: true,
      media: {
        where: storyCoverMediaWhere,
        orderBy: { sortOrder: "asc" },
        take: 1,
        select: { id: true, storageKey: true, storageBucket: true },
      },
    },
  });
  return stories.map((story) => ({
    id: story.id,
    title: story.title,
    categoryId: story.categoryId,
    coverMediaId: story.media[0]?.id ?? null,
    coverStorageKey: story.media[0]?.storageKey ?? null,
    coverBucket: story.media[0]?.storageBucket ?? null,
  }));
}

async function loadDomainCards(
  domainProgress: DomainProgressRow[],
): Promise<SessionDomainCard[]> {
  const stories = await listPublishedStoryCards();
  const progressByStory = new Map(
    domainProgress.map((p) => [p.storyId, p]),
  );
  const coverUrls = await signMediaUrls(
    stories.flatMap((story) =>
      story.coverMediaId && story.coverStorageKey
        ? [
            {
              id: story.coverMediaId,
              storageKey: story.coverStorageKey,
              storageBucket: story.coverBucket,
            },
          ]
        : [],
    ),
  );

  const unordered = stories.map((story) => {
    const progress = progressByStory.get(story.id);
    return {
      categoryId: story.categoryId,
      name: story.title,
      description: null,
      storyId: story.id,
      storyTitle: story.title,
      coverMediaId: story.coverMediaId,
      coverUrl: story.coverMediaId
        ? (coverUrls.get(story.coverMediaId) ?? null)
        : null,
      hasCover: Boolean(story.coverMediaId),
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
          storyId: true,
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
          storyId: true,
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

  let phase = session.phase;
  if (phase === "QUIZ" && !session.endedAt) {
    await prisma.learningSession.update({
      where: { id: session.id },
      data: { phase: "POSTTEST" },
    });
    phase = "POSTTEST";
  }

  const domains = await loadDomainCards(session.domainProgress);
  return {
    id: session.id,
    phase,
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
            storyId: true,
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

    const needsAllStories =
      nextPhase === SessionPhase.QUIZ || nextPhase === SessionPhase.POSTTEST;
    const gatedDomains = needsAllStories
      ? await loadDomainCards(session.domainProgress)
      : null;
    if (
      gatedDomains &&
      (gatedDomains.length === 0 || !gatedDomains.every((d) => d.completed))
    ) {
      return {
        ok: false,
        error: "Selesaikan semua cerita sebelum Posttest",
      };
    }

    const [updated, domains] = await Promise.all([
      prisma.learningSession.update({
        where: { id: session.id },
        data,
        select: { id: true, phase: true, endedAt: true },
      }),
      gatedDomains
        ? Promise.resolve(gatedDomains)
        : loadDomainCards(session.domainProgress),
    ]);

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
            sessionId_storyId: {
              sessionId: session.id,
              storyId,
            },
          },
          create: {
            sessionId: session.id,
            categoryId,
            storyId,
            lastPageIndex: pageIndex,
          },
          update: {
            categoryId,
            lastPageIndex: pageIndex,
          },
        });
      }
    }, sessionTx);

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
    const storiesPromise = prisma.story.findMany({
      where: {
        status: StoryStatus.PUBLISHED,
        category: { isActive: true },
      },
      orderBy: [{ category: { sortOrder: "asc" } }, { title: "asc" }],
      select: { id: true, title: true, categoryId: true },
    });
    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        phase: true,
        endedAt: true,
        ledByUserId: true,
        domainProgress: {
          select: {
            storyId: true,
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
      void storiesPromise.catch((error) => {
        console.error("[enterDomain] story list", error);
      });
      return { ok: false, error: "Sesi sudah berakhir" };
    }
    const canOpenStory =
      session.phase === SessionPhase.DOMAIN ||
      session.phase === SessionPhase.PRETEST;
    if (!canOpenStory) {
      void storiesPromise.catch((error) => {
        console.error("[enterDomain] story list", error);
      });
      return { ok: false, error: "Sesi belum di fase Cerita" };
    }
    const stories = await storiesPromise;
    const progressByStory = new Map(
      session.domainProgress.map((p) => [p.storyId, p]),
    );
    const lockedList = applyDomainLocks(
      stories.map((story) => ({
        categoryId: story.categoryId,
        storyId: story.id,
        completed: Boolean(progressByStory.get(story.id)?.completedAt),
      })),
    );
    const target = lockedList.find((d) => d.storyId === parsed.data.storyId);
    if (!target) {
      return { ok: false, error: "Cerita tidak tersedia" };
    }
    if (target.locked) {
      return { ok: false, error: "Selesaikan cerita sebelumnya dulu" };
    }

    const existing = progressByStory.get(target.storyId);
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
          ...(session.phase === SessionPhase.PRETEST
            ? { phase: SessionPhase.DOMAIN }
            : {}),
          storyId: target.storyId,
          currentCategoryId: target.categoryId,
          currentPageIndex: pageIndex,
        },
      });
      await tx.sessionDomainProgress.upsert({
        where: {
          sessionId_storyId: {
            sessionId: session.id,
            storyId: target.storyId,
          },
        },
        create: {
          sessionId: session.id,
          categoryId: target.categoryId,
          storyId: target.storyId,
          lastPageIndex: pageIndex,
        },
        update: {
          categoryId: target.categoryId,
          lastPageIndex: pageIndex,
        },
      });
    }, sessionTx);

    return { ok: true, data: { storyId: target.storyId, pageIndex } };
  } catch (error) {
    console.error("[enterDomain]", error);
    return {
      ok: false,
      error: toActionError(error, "Gagal membuka cerita"),
    };
  }
}

export async function completeDomain(
  input: CompleteDomainInput,
): Promise<ActionResult<{ storyId: string }>> {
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
      return { ok: false, error: "Sesi belum di fase Cerita" };
    }

    const progress = await prisma.sessionDomainProgress.findUnique({
      where: {
        sessionId_storyId: {
          sessionId: session.id,
          storyId: parsed.data.storyId,
        },
      },
      select: { id: true, storyId: true, completedAt: true },
    });
    if (!progress) {
      return { ok: false, error: "Cerita belum dimulai" };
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
    }, sessionTx);

    revalidatePath(`/sesi/jalankan/${session.id}`, "page");
    return { ok: true, data: { storyId: parsed.data.storyId } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal menandai cerita selesai"),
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

/** Kembalikan sesi yang sama ke Pretest. Jawaban dan catatan sesi ini hilang. */
export async function resetLearningSession(
  input: { sessionId: string },
): Promise<ActionResult<{ id: string }>> {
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
      select: { id: true, studentId: true },
    });
    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    await assertCanLeadSession(user, session.studentId);

    const otherOpen = await prisma.learningSession.findFirst({
      where: {
        studentId: session.studentId,
        endedAt: null,
        id: { not: session.id },
      },
      select: { id: true },
    });
    if (otherOpen) {
      return {
        ok: false,
        error: "Murid ini masih punya sesi terbuka lain.",
      };
    }

    const now = new Date();
    await prisma.$transaction([
      prisma.sessionDomainProgress.deleteMany({
        where: { sessionId: session.id },
      }),
      prisma.sessionAssessmentResponse.deleteMany({
        where: { sessionId: session.id },
      }),
      prisma.sessionMcqResponse.deleteMany({
        where: { sessionId: session.id },
      }),
      prisma.sessionObservation.deleteMany({
        where: { sessionId: session.id },
      }),
      prisma.learningSession.update({
        where: { id: session.id },
        data: {
          phase: SessionPhase.PRETEST,
          startedAt: now,
          endedAt: null,
          storyId: null,
          currentCategoryId: null,
          currentPageIndex: 0,
        },
      }),
    ]);

    await writeAudit({
      actorId: user.id,
      action: "session.reset",
      entityType: "LearningSession",
      entityId: session.id,
      metadata: { studentId: session.studentId },
    });

    revalidatePath("/dashboard/sesi");
    revalidatePath(`/sesi/jalankan/${session.id}`);
    revalidatePath(`/belajar/${session.id}`);
    return { ok: true, data: { id: session.id } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal mereset sesi"),
    };
  }
}

/** Reset sesi terbaru tiap murid yang user ini boleh pimpin. Tombol per murid tetap terpisah. */
export async function resetAllLearningSessions(): Promise<
  ActionResult<{ count: number; skipped: number }>
> {
  try {
    const user = await requireSession();
    const studentIds = await activeStudentIdsForLeader(user);
    if (studentIds.length === 0) {
      return { ok: true, data: { count: 0, skipped: 0 } };
    }

    const rows = await prisma.learningSession.findMany({
      where: { studentId: { in: studentIds } },
      orderBy: { startedAt: "desc" },
      select: { id: true, studentId: true, endedAt: true },
    });
    const byStudent = new Map<string, typeof rows>();
    for (const row of rows) {
      const list = byStudent.get(row.studentId) ?? [];
      list.push(row);
      byStudent.set(row.studentId, list);
    }

    const resetIds: string[] = [];
    let skipped = 0;
    for (const list of byStudent.values()) {
      const latest = list[0];
      if (!latest) continue;
      const otherOpen = list.some(
        (row) => row.id !== latest.id && row.endedAt == null,
      );
      if (otherOpen) {
        skipped += 1;
        continue;
      }
      resetIds.push(latest.id);
    }

    if (resetIds.length === 0) {
      return { ok: true, data: { count: 0, skipped } };
    }

    const now = new Date();
    await prisma.$transaction([
      prisma.sessionDomainProgress.deleteMany({
        where: { sessionId: { in: resetIds } },
      }),
      prisma.sessionAssessmentResponse.deleteMany({
        where: { sessionId: { in: resetIds } },
      }),
      prisma.sessionMcqResponse.deleteMany({
        where: { sessionId: { in: resetIds } },
      }),
      prisma.sessionObservation.deleteMany({
        where: { sessionId: { in: resetIds } },
      }),
      prisma.learningSession.updateMany({
        where: { id: { in: resetIds } },
        data: {
          phase: SessionPhase.PRETEST,
          startedAt: now,
          endedAt: null,
          storyId: null,
          currentCategoryId: null,
          currentPageIndex: 0,
        },
      }),
    ]);

    await writeAudit({
      actorId: user.id,
      action: "session.reset",
      entityType: "LearningSession",
      entityId: resetIds[0],
      metadata: { scope: "all", count: resetIds.length, sessionIds: resetIds },
    });

    revalidatePath("/dashboard/sesi");
    for (const id of resetIds) {
      revalidatePath(`/sesi/jalankan/${id}`);
      revalidatePath(`/belajar/${id}`);
    }
    return { ok: true, data: { count: resetIds.length, skipped } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal mereset semua sesi"),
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

  const allPageIds = pages.map((p) => p.id).filter(Boolean);
  const currentIndex = Math.max(
    0,
    Math.min(pages.length - 1, session.currentPageIndex ?? 0),
  );
  const signPageIds = new Set(
    pages[currentIndex] ? [pages[currentIndex].id] : [],
  );

  const mediaRows: ReaderMediaRow[] =
    allPageIds.length === 0
      ? []
      : await prisma.mediaAsset.findMany({
          where: { pageId: { in: allPageIds } },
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

  // Tanda tangan hanya halaman yang tampil, versi kecil. Halaman lain menyusul.
  const signableImages = mediaRows.filter(
    (m) =>
      m.pageId != null &&
      signPageIds.has(m.pageId) &&
      m.kind === MediaKind.IMAGE &&
      (m.studentId == null || m.studentId === studentId),
  );
  const signedUrlMap = await signMediaUrls(
    [
      ...signableImages.filter((m) => m.studentId === studentId),
      ...signableImages.filter((m) => m.studentId == null),
    ].map((m) => ({
      id: m.id,
      storageKey: m.storageKey,
      storageBucket: m.storageBucket,
    })),
    300,
    STORY_IMAGE_DISPLAY,
  );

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

import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.fn();
const requireSession = vi.fn();
const learningSessionFindUnique = vi.fn();
const learningSessionUpdate = vi.fn();
const storyFindMany = vi.fn();
const storyPageCount = vi.fn();
const sessionDomainProgressUpsert = vi.fn();
const transaction = vi.fn(
  async (fn: (tx: {
    learningSession: { update: typeof learningSessionUpdate };
    sessionDomainProgress: { upsert: typeof sessionDomainProgressUpsert };
  }) => Promise<unknown>) =>
    fn({
      learningSession: { update: learningSessionUpdate },
      sessionDomainProgress: { upsert: sessionDomainProgressUpsert },
    }),
);

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    learningSession: {
      findUnique: (...args: unknown[]) => learningSessionFindUnique(...args),
    },
    story: {
      findMany: (...args: unknown[]) => storyFindMany(...args),
    },
    storyPage: {
      count: (...args: unknown[]) => storyPageCount(...args),
    },
    sessionDomainProgress: {
      upsert: (...args: unknown[]) => sessionDomainProgressUpsert(...args),
    },
    $transaction: (...args: unknown[]) => transaction(...args),
  },
}));

vi.mock("@/server/policies/access", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/policies/access")>();
  return {
    ...actual,
    requireSession: (...args: unknown[]) => requireSession(...args),
  };
});

const SESSION_ID = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
const CAT_1 = "550e8400-e29b-41d4-a716-446655440001";
const CAT_2 = "550e8400-e29b-41d4-a716-446655440002";
const STORY_1 = "6ba7b810-9dad-41d1-80b4-00c04fd430c1";
const STORY_2 = "6ba7b810-9dad-41d1-80b4-00c04fd430c2";

describe("enterDomain page cursor", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Terapis",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    storyFindMany.mockResolvedValue([
      { id: STORY_1, title: "Cerita 1", categoryId: CAT_1, media: [] },
      { id: STORY_2, title: "Cerita 2", categoryId: CAT_2, media: [] },
    ]);
    storyPageCount.mockResolvedValue(4);
    learningSessionUpdate.mockResolvedValue({});
    sessionDomainProgressUpsert.mockResolvedValue({});
  });

  it("domain baru resume di pageIndex 0", async () => {
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      phase: "DOMAIN",
      endedAt: null,
      ledByUserId: "terapis-1",
      domainProgress: [
        {
          storyId: STORY_1,
          categoryId: CAT_1,
          lastPageIndex: 3,
          completedAt: new Date("2026-01-01T00:00:00Z"),
        },
      ],
    });

    const { enterDomain } = await import("@/server/actions/sessions");
    const result = await enterDomain({
      sessionId: SESSION_ID,
      storyId: STORY_2,
    });

    expect(result).toEqual({
      ok: true,
      data: { storyId: STORY_2, pageIndex: 0 },
    });
    expect(storyPageCount).toHaveBeenCalledWith({
      where: { storyId: STORY_2 },
    });
    expect(revalidatePath).not.toHaveBeenCalled();
    expect(learningSessionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          storyId: STORY_2,
          currentCategoryId: CAT_2,
          currentPageIndex: 0,
        }),
      }),
    );
  });

  it("clamp lalu reset ke 0 jika domain belum selesai tapi cursor di halaman terakhir", async () => {
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      phase: "DOMAIN",
      endedAt: null,
      ledByUserId: "terapis-1",
      domainProgress: [
        {
          storyId: STORY_1,
          categoryId: CAT_1,
          lastPageIndex: 3,
          completedAt: new Date("2026-01-01T00:00:00Z"),
        },
        {
          storyId: STORY_2,
          categoryId: CAT_2,
          lastPageIndex: 99,
          completedAt: null,
        },
      ],
    });
    storyPageCount.mockResolvedValue(4);

    const { enterDomain } = await import("@/server/actions/sessions");
    const result = await enterDomain({
      sessionId: SESSION_ID,
      storyId: STORY_2,
    });

    expect(result).toEqual({
      ok: true,
      data: { storyId: STORY_2, pageIndex: 0 },
    });
    expect(learningSessionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ currentPageIndex: 0 }),
      }),
    );
  });

  it("resume mid-domain tetap di lastPageIndex (bukan halaman terakhir)", async () => {
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      phase: "DOMAIN",
      endedAt: null,
      ledByUserId: "terapis-1",
      domainProgress: [
        {
          storyId: STORY_1,
          categoryId: CAT_1,
          lastPageIndex: 3,
          completedAt: new Date("2026-01-01T00:00:00Z"),
        },
        {
          storyId: STORY_2,
          categoryId: CAT_2,
          lastPageIndex: 1,
          completedAt: null,
        },
      ],
    });
    storyPageCount.mockResolvedValue(4);

    const { enterDomain } = await import("@/server/actions/sessions");
    const result = await enterDomain({
      sessionId: SESSION_ID,
      storyId: STORY_2,
    });

    expect(result).toEqual({
      ok: true,
      data: { storyId: STORY_2, pageIndex: 1 },
    });
  });

  it("pretest yang baru selesai langsung membuka cerita dan masuk fase Cerita", async () => {
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      phase: "PRETEST",
      endedAt: null,
      ledByUserId: "terapis-1",
      domainProgress: [],
    });

    const { enterDomain } = await import("@/server/actions/sessions");
    const result = await enterDomain({
      sessionId: SESSION_ID,
      storyId: STORY_1,
    });

    expect(result).toEqual({
      ok: true,
      data: { storyId: STORY_1, pageIndex: 0 },
    });
    expect(learningSessionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          phase: "DOMAIN",
          storyId: STORY_1,
          currentPageIndex: 0,
        }),
      }),
    );
  });
});

describe("saveSessionCursor page clamp", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Terapis",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    learningSessionUpdate.mockResolvedValue({});
    sessionDomainProgressUpsert.mockResolvedValue({});
    storyPageCount.mockResolvedValue(4);
  });

  it("tidak menyimpan pageIndex di luar rentang cerita", async () => {
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      endedAt: null,
      ledByUserId: "terapis-1",
      currentCategoryId: CAT_2,
      storyId: STORY_2,
    });

    const { saveSessionCursor } = await import("@/server/actions/sessions");
    const result = await saveSessionCursor({
      sessionId: SESSION_ID,
      pageIndex: 99,
      categoryId: CAT_2,
      storyId: STORY_2,
    });

    expect(result).toEqual({ ok: true, data: { pageIndex: 3 } });
    expect(storyPageCount).toHaveBeenCalledWith({
      where: { storyId: STORY_2 },
    });
    expect(learningSessionUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ currentPageIndex: 3 }),
      }),
    );
    expect(sessionDomainProgressUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ lastPageIndex: 3 }),
        update: expect.objectContaining({ lastPageIndex: 3 }),
      }),
    );
  });
});

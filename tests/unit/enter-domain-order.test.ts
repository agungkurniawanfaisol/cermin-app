import { beforeEach, describe, expect, it, vi } from "vitest";

const revalidatePath = vi.fn();
const requireSession = vi.fn();
const learningSessionFindUnique = vi.fn();
const storyCategoryFindMany = vi.fn();
const storyCategoryFindFirst = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    learningSession: {
      findUnique: (...args: unknown[]) => learningSessionFindUnique(...args),
    },
    storyCategory: {
      findMany: (...args: unknown[]) => storyCategoryFindMany(...args),
      findFirst: (...args: unknown[]) => storyCategoryFindFirst(...args),
    },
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

describe("enterDomain sequential unlock", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Terapis",
      role: "TERAPIS",
      status: "ACTIVE",
    });
  });

  it("menolak domain ke-2 jika domain ke-1 belum selesai", async () => {
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      phase: "DOMAIN",
      endedAt: null,
      ledByUserId: "terapis-1",
      domainProgress: [],
    });
    storyCategoryFindMany.mockResolvedValue([
      {
        id: CAT_1,
        name: "Bergiliran",
        description: null,
        stories: [{ id: "s1", title: "Cerita 1" }],
      },
      {
        id: CAT_2,
        name: "Kemenangan",
        description: null,
        stories: [{ id: "s2", title: "Cerita 2" }],
      },
    ]);

    const { enterDomain } = await import("@/server/actions/sessions");
    const result = await enterDomain({
      sessionId: SESSION_ID,
      categoryId: CAT_2,
    });

    expect(result).toEqual({
      ok: false,
      error: "Selesaikan domain sebelumnya dulu",
    });
    expect(storyCategoryFindFirst).not.toHaveBeenCalled();
  });
});

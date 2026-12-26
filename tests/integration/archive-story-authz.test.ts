import { StoryStatus } from "@prisma/client";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthzError } from "@/server/policies/access";

const writeAudit = vi.fn();
const revalidatePath = vi.fn();
const requireRole = vi.fn();
const storyFindUnique = vi.fn();
const storyDelete = vi.fn();
const sessionUpdateMany = vi.fn();
const progressDeleteMany = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));

vi.mock("@/lib/audit", () => ({
  writeAudit: (...args: unknown[]) => writeAudit(...args),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    story: {
      findUnique: (...args: unknown[]) => storyFindUnique(...args),
      delete: (...args: unknown[]) => storyDelete(...args),
    },
    learningSession: {
      updateMany: (...args: unknown[]) => sessionUpdateMany(...args),
    },
    sessionDomainProgress: {
      deleteMany: (...args: unknown[]) => progressDeleteMany(...args),
    },
    $transaction: async (fn: (tx: unknown) => Promise<unknown>) => {
      const { prisma } = await import("@/lib/db");
      return fn(prisma);
    },
  },
}));

vi.mock("@/server/policies/access", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/policies/access")>();
  return {
    ...actual,
    requireRole: (...args: unknown[]) => requireRole(...args),
  };
});

const STORY_ID = "aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa";
const REASON = "Konten diganti cerita baru yang lebih sesuai";

describe("archiveStory authz/audit", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("non-admin → deny, no update, no audit", async () => {
    requireRole.mockRejectedValue(new AuthzError());
    const { archiveStory } = await import("@/server/actions/stories");
    const result = await archiveStory({ storyId: STORY_ID, reason: REASON });

    expect(result.ok).toBe(false);
    expect(storyDelete).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("short reason → no update, no audit", async () => {
    requireRole.mockResolvedValue({
      id: "admin-1",
      email: "admin@cermin.local",
      name: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
    });
    const { archiveStory } = await import("@/server/actions/stories");
    const result = await archiveStory({
      storyId: STORY_ID,
      reason: "pendek",
    });

    expect(result.ok).toBe(false);
    expect(storyDelete).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("already ARCHIVED → still deleted, not left in the list", async () => {
    requireRole.mockResolvedValue({
      id: "admin-1",
      email: "admin@cermin.local",
      name: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
    });
    storyFindUnique.mockResolvedValue({
      id: STORY_ID,
      status: StoryStatus.ARCHIVED,
      title: "Cerita lama",
    });

    const { archiveStory } = await import("@/server/actions/stories");
    const result = await archiveStory({ storyId: STORY_ID, reason: REASON });

    expect(result.ok).toBe(true);
    expect(storyDelete).toHaveBeenCalledWith({ where: { id: STORY_ID } });
    expect(writeAudit).toHaveBeenCalledTimes(1);
  });

  it("admin success → delete row + story.archive audit once", async () => {
    const adminId = "11111111-1111-4111-8111-111111111111";
    requireRole.mockResolvedValue({
      id: adminId,
      email: "admin@cermin.local",
      name: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
    });
    storyFindUnique.mockResolvedValue({
      id: STORY_ID,
      status: StoryStatus.PUBLISHED,
      title: "Bergiliran di kelas",
    });
    const { archiveStory } = await import("@/server/actions/stories");
    const result = await archiveStory({ storyId: STORY_ID, reason: REASON });

    expect(result.ok).toBe(true);
    expect(sessionUpdateMany).toHaveBeenCalledWith({
      where: { storyId: STORY_ID },
      data: { storyId: null },
    });
    expect(progressDeleteMany).toHaveBeenCalledWith({
      where: { storyId: STORY_ID },
    });
    expect(storyDelete).toHaveBeenCalledWith({ where: { id: STORY_ID } });
    expect(writeAudit).toHaveBeenCalledTimes(1);
    expect(writeAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        actorId: adminId,
        action: "story.archive",
        entityType: "Story",
        entityId: STORY_ID,
        metadata: expect.objectContaining({
          from: StoryStatus.PUBLISHED,
          reason: REASON,
          deleted: true,
        }),
      }),
    );
  });
});

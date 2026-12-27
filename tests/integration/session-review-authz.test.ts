import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthzError } from "@/server/policies/access";

const requireSession = vi.fn();
const assertCanAccessStudent = vi.fn();
const learningSessionFindUnique = vi.fn();

vi.mock("@/lib/db", () => ({
  prisma: {
    learningSession: {
      findUnique: (...args: unknown[]) => learningSessionFindUnique(...args),
    },
  },
}));

vi.mock("@/server/policies/access", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/policies/access")>();
  return {
    ...actual,
    requireSession: (...args: unknown[]) => requireSession(...args),
    assertCanAccessStudent: (...args: unknown[]) =>
      assertCanAccessStudent(...args),
  };
});

const SESSION_ID = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";

describe("getSessionReview authz", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("peran tanpa akses murid ditolak dan ulasan tidak dikembalikan", async () => {
    requireSession.mockResolvedValue({
      id: "ortu-1",
      email: "o@cermin.local",
      name: "Ortu",
      role: "ORANG_TUA",
      status: "ACTIVE",
    });
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      startedAt: new Date("2026-12-27T10:00:00.000Z"),
      endedAt: null,
      ledByUserId: "terapis-1",
      studentId: "550e8400-e29b-41d4-a716-446655440000",
      student: {
        id: "550e8400-e29b-41d4-a716-446655440000",
        initials: "AL",
        displayName: "Ali",
      },
      ledBy: { name: "Tia" },
      assessmentResponses: [
        {
          selectedKey: "A",
          phase: "PRETEST",
          answeredAt: new Date("2026-12-27T10:01:00.000Z"),
          question: {
            prompt: "Rahasia",
            correctKey: "A",
            storyId: null,
            story: null,
            choices: [{ key: "A", labelText: "ya" }],
          },
        },
      ],
      domainProgress: [],
      observations: [],
    });
    assertCanAccessStudent.mockRejectedValue(new AuthzError());

    const { getSessionReview } = await import("@/server/queries/session-review");

    await expect(getSessionReview(SESSION_ID)).rejects.toBeInstanceOf(AuthzError);
    expect(learningSessionFindUnique).toHaveBeenCalledTimes(1);
  });
});
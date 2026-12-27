import { beforeEach, describe, expect, it, vi } from "vitest";

const requireSession = vi.fn();
const therapistAssignmentFindMany = vi.fn();
const learningSessionFindMany = vi.fn();

vi.mock("@/lib/db", () => ({
  prisma: {
    therapistAssignment: {
      findMany: (...args: unknown[]) => therapistAssignmentFindMany(...args),
    },
    learningSession: {
      findMany: (...args: unknown[]) => learningSessionFindMany(...args),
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

describe("getSessionCohort authz", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("terapis tanpa murid mendapat nol dan tidak membaca sesi orang lain", async () => {
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Tia",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    therapistAssignmentFindMany.mockResolvedValue([]);

    const { getSessionCohort } = await import("@/server/queries/session-cohort");
    const summary = await getSessionCohort(new Date("2026-12-27T12:00:00.000Z"));

    expect(summary.started).toBe(0);
    expect(summary.ranking).toEqual([]);
    expect(learningSessionFindMany).not.toHaveBeenCalled();
  });
});
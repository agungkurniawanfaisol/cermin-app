import { beforeEach, describe, expect, it, vi } from "vitest";
import { AuthzError } from "@/server/policies/access";

const writeAudit = vi.fn();
const revalidatePath = vi.fn();
const requireRole = vi.fn();
const requireSession = vi.fn();
const assertCanLeadSession = vi.fn();

const learningSessionFindFirst = vi.fn();
const learningSessionFindUnique = vi.fn();
const learningSessionFindMany = vi.fn();
const learningSessionCreate = vi.fn();
const learningSessionUpdate = vi.fn();
const learningSessionUpdateMany = vi.fn();
const transaction = vi.fn();
const studentFindUnique = vi.fn();
const studentFindMany = vi.fn();
const therapistAssignmentFindMany = vi.fn();
const parentLinkFindMany = vi.fn();
const deleteMany = vi.fn();
const assessmentQuestionCreate = vi.fn();
const assessmentQuestionAggregate = vi.fn();

vi.mock("next/cache", () => ({
  revalidatePath: (...args: unknown[]) => revalidatePath(...args),
}));

vi.mock("@/lib/audit", () => ({
  writeAudit: (...args: unknown[]) => writeAudit(...args),
}));

vi.mock("@/lib/db", () => ({
  prisma: {
    student: {
      findUnique: (...args: unknown[]) => studentFindUnique(...args),
      findMany: (...args: unknown[]) => studentFindMany(...args),
    },
    therapistAssignment: {
      findMany: (...args: unknown[]) => therapistAssignmentFindMany(...args),
    },
    parentLink: {
      findMany: (...args: unknown[]) => parentLinkFindMany(...args),
    },
    sessionDomainProgress: { deleteMany: (...args: unknown[]) => deleteMany(...args) },
    sessionAssessmentResponse: { deleteMany: (...args: unknown[]) => deleteMany(...args) },
    sessionMcqResponse: { deleteMany: (...args: unknown[]) => deleteMany(...args) },
    sessionObservation: { deleteMany: (...args: unknown[]) => deleteMany(...args) },
    $transaction: (...args: unknown[]) => transaction(...args),
    learningSession: {
      findFirst: (...args: unknown[]) => learningSessionFindFirst(...args),
      findUnique: (...args: unknown[]) => learningSessionFindUnique(...args),
      findMany: (...args: unknown[]) => learningSessionFindMany(...args),
      create: (...args: unknown[]) => learningSessionCreate(...args),
      update: (...args: unknown[]) => learningSessionUpdate(...args),
      updateMany: (...args: unknown[]) => learningSessionUpdateMany(...args),
    },
    assessmentQuestion: {
      create: (...args: unknown[]) => assessmentQuestionCreate(...args),
      aggregate: (...args: unknown[]) => assessmentQuestionAggregate(...args),
    },
  },
}));

vi.mock("@/server/policies/access", async (importOriginal) => {
  const actual =
    await importOriginal<typeof import("@/server/policies/access")>();
  return {
    ...actual,
    requireRole: (...args: unknown[]) => requireRole(...args),
    requireSession: (...args: unknown[]) => requireSession(...args),
    assertCanLeadSession: (...args: unknown[]) => assertCanLeadSession(...args),
  };
});

const STUDENT_ID = "550e8400-e29b-41d4-a716-446655440000";
const SESSION_ID = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";

describe("session phase + assessment authz", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("Terapis tidak boleh CRUD asesmen", async () => {
    requireRole.mockRejectedValue(new AuthzError());
    const { createAssessmentQuestion } = await import(
      "@/server/actions/assessments"
    );

    const result = await createAssessmentQuestion({
      prompt: "Soal uji",
      correctKey: "A",
      choices: [
        { key: "A", labelText: "Satu" },
        { key: "B", labelText: "Dua" },
      ],
    });

    expect(result.ok).toBe(false);
    expect(assessmentQuestionCreate).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("startOrResume mengembalikan sesi open yang sama", async () => {
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Terapis",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    assertCanLeadSession.mockResolvedValue(undefined);
    studentFindUnique.mockResolvedValue({
      id: STUDENT_ID,
      status: "ACTIVE",
      imageKey: "students/x.jpg",
      requirePhotoForSession: false,
    });
    learningSessionFindFirst.mockResolvedValue({ id: SESSION_ID });

    const { startOrResumeStudentSession } = await import(
      "@/server/actions/sessions"
    );
    const result = await startOrResumeStudentSession({ studentId: STUDENT_ID });

    expect(result).toEqual({
      ok: true,
      data: { id: SESSION_ID, resumed: true },
    });
    expect(learningSessionCreate).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("startOrResume tanpa assignment → 403, tidak buat sesi", async () => {
    requireSession.mockResolvedValue({
      id: "terapis-b",
      email: "b@cermin.local",
      name: "Terapis B",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    assertCanLeadSession.mockRejectedValue(new AuthzError());

    const { startOrResumeStudentSession } = await import(
      "@/server/actions/sessions"
    );
    const result = await startOrResumeStudentSession({ studentId: STUDENT_ID });

    expect(result.ok).toBe(false);
    expect(learningSessionCreate).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("startOrResume buat sesi PRETEST jika belum ada open", async () => {
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Terapis",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    assertCanLeadSession.mockResolvedValue(undefined);
    studentFindUnique.mockResolvedValue({
      id: STUDENT_ID,
      status: "ACTIVE",
      imageKey: null,
      requirePhotoForSession: false,
    });
    learningSessionFindFirst.mockResolvedValue(null);
    learningSessionCreate.mockResolvedValue({ id: "new-session" });

    const { startOrResumeStudentSession } = await import(
      "@/server/actions/sessions"
    );
    const result = await startOrResumeStudentSession({ studentId: STUDENT_ID });

    expect(result).toEqual({
      ok: true,
      data: { id: "new-session", resumed: false },
    });
    expect(learningSessionCreate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({
          studentId: STUDENT_ID,
          storyId: null,
          phase: "PRETEST",
        }),
      }),
    );
    expect(writeAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "session.start",
        entityId: "new-session",
      }),
    );
  });

  it("reset tanpa izin memimpin → tolak, data dan audit tidak berubah", async () => {
    requireSession.mockResolvedValue({
      id: "ortu-1",
      email: "o@cermin.local",
      name: "Ortu",
      role: "ORANG_TUA",
      status: "ACTIVE",
    });
    learningSessionFindUnique.mockResolvedValue({
      id: SESSION_ID,
      studentId: STUDENT_ID,
    });
    assertCanLeadSession.mockRejectedValue(new AuthzError());

    const { resetLearningSession } = await import("@/server/actions/sessions");
    const result = await resetLearningSession({ sessionId: SESSION_ID });

    expect(result.ok).toBe(false);
    expect(transaction).not.toHaveBeenCalled();
    expect(learningSessionUpdate).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("reset semua tanpa murid yang boleh dipimpin tidak mengubah data", async () => {
    requireSession.mockResolvedValue({
      id: "terapis-1",
      email: "t@cermin.local",
      name: "Terapis",
      role: "TERAPIS",
      status: "ACTIVE",
    });
    therapistAssignmentFindMany.mockResolvedValue([]);

    const { resetAllLearningSessions } = await import(
      "@/server/actions/sessions"
    );
    const result = await resetAllLearningSessions();

    expect(result).toEqual({ ok: true, data: { count: 0, skipped: 0 } });
    expect(transaction).not.toHaveBeenCalled();
    expect(writeAudit).not.toHaveBeenCalled();
  });

  it("reset semua hanya sesi terbaru, dan melewati murid yang punya sesi terbuka lain", async () => {
    requireSession.mockResolvedValue({
      id: "admin-1",
      email: "a@cermin.local",
      name: "Admin",
      role: "ADMIN",
      status: "ACTIVE",
    });
    studentFindMany.mockResolvedValue([{ id: STUDENT_ID }, { id: "student-b" }]);
    learningSessionFindMany.mockResolvedValue([
      { id: SESSION_ID, studentId: STUDENT_ID, endedAt: null },
      { id: "latest-b", studentId: "student-b", endedAt: null },
      { id: "open-other", studentId: "student-b", endedAt: null },
    ]);

    const { resetAllLearningSessions } = await import(
      "@/server/actions/sessions"
    );
    const result = await resetAllLearningSessions();

    expect(result).toEqual({ ok: true, data: { count: 1, skipped: 1 } });
    expect(transaction).toHaveBeenCalledTimes(1);
    expect(learningSessionUpdateMany).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: { in: [SESSION_ID] } },
        data: expect.objectContaining({ phase: "PRETEST", endedAt: null }),
      }),
    );
    expect(writeAudit).toHaveBeenCalledTimes(1);
    expect(writeAudit).toHaveBeenCalledWith(
      expect.objectContaining({
        action: "session.reset",
        metadata: expect.objectContaining({ scope: "all", count: 1 }),
      }),
    );
  });
});

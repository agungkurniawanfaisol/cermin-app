import { cache } from "react";
import { prisma } from "@/lib/db";
import {
  AuthzError,
  assertCanAccessStudent,
  requireSession,
} from "@/server/policies/access";
import { studentIdSchema } from "@/server/validations/student";

export type StudentReportAnswer = {
  questionId: string;
  prompt: string;
  phase: "PRETEST" | "POSTTEST" | "QUIZ";
  selectedKey: string;
  correctKey: string;
  isCorrect: boolean;
  answeredAt: Date;
};

export type StudentReportDomain = {
  categoryId: string;
  categoryName: string;
  storyTitle: string;
  completedAt: Date | null;
  lastPageIndex: number;
};

export type StudentReportObservation = {
  id: string;
  note: string;
  recordedAt: Date;
  recordedByName: string;
};

export type StudentReportSession = {
  id: string;
  startedAt: Date;
  endedAt: Date | null;
  phase: string;
  ledByName: string;
  pretest: { correct: number; total: number; answers: StudentReportAnswer[] };
  quiz: { correct: number; total: number; answers: StudentReportAnswer[] };
  posttest: { correct: number; total: number; answers: StudentReportAnswer[] };
  domains: StudentReportDomain[];
  observations: StudentReportObservation[];
};

export type StudentLearningReport = {
  studentId: string;
  sessionCount: number;
  completedSessionCount: number;
  openSessionCount: number;
  sessions: StudentReportSession[];
};

function bucketAnswers(
  answers: StudentReportAnswer[],
  phase: StudentReportAnswer["phase"],
) {
  const list = answers.filter((a) => a.phase === phase);
  return {
    correct: list.filter((a) => a.isCorrect).length,
    total: list.length,
    answers: list,
  };
}

/** Laporan sesi + asesmen + domain + catatan untuk satu murid (authz server). */
export const getStudentLearningReport = cache(
  async (studentId: string): Promise<StudentLearningReport> => {
    const user = await requireSession();
    const parsed = studentIdSchema.safeParse({ studentId });
    if (!parsed.success) {
      throw new AuthzError(
        parsed.error.issues[0]?.message ?? "ID murid tidak valid",
        400,
      );
    }

    if (user.role !== "ADMIN") {
      await assertCanAccessStudent(user, parsed.data.studentId);
    }

    const sessions = await prisma.learningSession.findMany({
      where: { studentId: parsed.data.studentId },
      orderBy: { startedAt: "desc" },
      take: 30,
      select: {
        id: true,
        startedAt: true,
        endedAt: true,
        phase: true,
        ledBy: { select: { name: true } },
        assessmentResponses: {
          orderBy: { answeredAt: "asc" },
          select: {
            selectedKey: true,
            phase: true,
            answeredAt: true,
            question: {
              select: {
                id: true,
                prompt: true,
                correctKey: true,
              },
            },
          },
        },
        domainProgress: {
          select: {
            lastPageIndex: true,
            completedAt: true,
            category: { select: { id: true, name: true, sortOrder: true } },
            story: { select: { title: true } },
          },
        },
        observations: {
          orderBy: { recordedAt: "desc" },
          take: 20,
          select: {
            id: true,
            note: true,
            recordedAt: true,
            recordedBy: { select: { name: true } },
          },
        },
      },
    });

    const mapped: StudentReportSession[] = sessions.map((s) => {
      const answers: StudentReportAnswer[] = s.assessmentResponses.map((r) => ({
        questionId: r.question.id,
        prompt: r.question.prompt,
        phase: r.phase,
        selectedKey: r.selectedKey,
        correctKey: r.question.correctKey,
        isCorrect: r.selectedKey === r.question.correctKey,
        answeredAt: r.answeredAt,
      }));

      return {
        id: s.id,
        startedAt: s.startedAt,
        endedAt: s.endedAt,
        phase: s.phase,
        ledByName: s.ledBy.name,
        pretest: bucketAnswers(answers, "PRETEST"),
        quiz: bucketAnswers(answers, "QUIZ"),
        posttest: bucketAnswers(answers, "POSTTEST"),
        domains: [...s.domainProgress]
          .sort(
            (a, b) =>
              a.category.sortOrder - b.category.sortOrder ||
              a.category.name.localeCompare(b.category.name, "id"),
          )
          .map((d) => ({
            categoryId: d.category.id,
            categoryName: d.category.name,
            storyTitle: d.story.title,
            completedAt: d.completedAt,
            lastPageIndex: d.lastPageIndex,
          })),
        observations: s.observations.map((o) => ({
          id: o.id,
          note: o.note,
          recordedAt: o.recordedAt,
          recordedByName: o.recordedBy.name,
        })),
      };
    });

    return {
      studentId: parsed.data.studentId,
      sessionCount: mapped.length,
      completedSessionCount: mapped.filter((s) => s.endedAt != null).length,
      openSessionCount: mapped.filter((s) => s.endedAt == null).length,
      sessions: mapped,
    };
  },
);

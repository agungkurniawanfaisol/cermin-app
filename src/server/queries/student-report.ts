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
  selectedLabel: string;
  correctKey: string;
  correctLabel: string;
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

export type PhaseBucket = {
  correct: number;
  total: number;
  answers: StudentReportAnswer[];
};

export type StudentReportSession = {
  id: string;
  startedAt: Date;
  endedAt: Date | null;
  /** Durasi menit (null jika sesi masih terbuka). */
  durationMinutes: number | null;
  phase: string;
  ledByName: string;
  pretest: PhaseBucket;
  quiz: PhaseBucket;
  posttest: PhaseBucket;
  domains: StudentReportDomain[];
  domainsCompleted: number;
  observationCount: number;
  observations: StudentReportObservation[];
};

export type StudentLearningReport = {
  studentId: string;
  sessionCount: number;
  completedSessionCount: number;
  openSessionCount: number;
  totals: {
    pretest: { correct: number; total: number };
    quiz: { correct: number; total: number };
    posttest: { correct: number; total: number };
    domainsCompleted: number;
    domainsStarted: number;
    observationCount: number;
  };
  sessions: StudentReportSession[];
};

function bucketAnswers(
  answers: StudentReportAnswer[],
  phase: StudentReportAnswer["phase"],
): PhaseBucket {
  const list = answers.filter((a) => a.phase === phase);
  return {
    correct: list.filter((a) => a.isCorrect).length,
    total: list.length,
    answers: list,
  };
}

function choiceLabel(
  choices: Array<{ key: string; labelText: string }>,
  key: string,
): string {
  const hit = choices.find((c) => c.key === key);
  const text = hit?.labelText?.trim();
  return text ? `${key}. ${text}` : key;
}

function durationMinutes(startedAt: Date, endedAt: Date | null): number | null {
  if (!endedAt) return null;
  const ms = endedAt.getTime() - startedAt.getTime();
  if (ms < 0) return null;
  return Math.max(1, Math.round(ms / 60_000));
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
                choices: {
                  select: { key: true, labelText: true },
                  orderBy: { key: "asc" },
                },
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
        selectedLabel: choiceLabel(r.question.choices, r.selectedKey),
        correctKey: r.question.correctKey,
        correctLabel: choiceLabel(r.question.choices, r.question.correctKey),
        isCorrect: r.selectedKey === r.question.correctKey,
        answeredAt: r.answeredAt,
      }));

      const domains = [...s.domainProgress]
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
        }));

      const observations = s.observations.map((o) => ({
        id: o.id,
        note: o.note,
        recordedAt: o.recordedAt,
        recordedByName: o.recordedBy.name,
      }));

      return {
        id: s.id,
        startedAt: s.startedAt,
        endedAt: s.endedAt,
        durationMinutes: durationMinutes(s.startedAt, s.endedAt),
        phase: s.phase,
        ledByName: s.ledBy.name,
        pretest: bucketAnswers(answers, "PRETEST"),
        quiz: bucketAnswers(answers, "QUIZ"),
        posttest: bucketAnswers(answers, "POSTTEST"),
        domains,
        domainsCompleted: domains.filter((d) => d.completedAt).length,
        observationCount: observations.length,
        observations,
      };
    });

    const sumPhase = (key: "pretest" | "quiz" | "posttest") =>
      mapped.reduce(
        (acc, s) => ({
          correct: acc.correct + s[key].correct,
          total: acc.total + s[key].total,
        }),
        { correct: 0, total: 0 },
      );

    return {
      studentId: parsed.data.studentId,
      sessionCount: mapped.length,
      completedSessionCount: mapped.filter((s) => s.endedAt != null).length,
      openSessionCount: mapped.filter((s) => s.endedAt == null).length,
      totals: {
        pretest: sumPhase("pretest"),
        quiz: sumPhase("quiz"),
        posttest: sumPhase("posttest"),
        domainsCompleted: mapped.reduce((n, s) => n + s.domainsCompleted, 0),
        domainsStarted: mapped.reduce((n, s) => n + s.domains.length, 0),
        observationCount: mapped.reduce((n, s) => n + s.observationCount, 0),
      },
      sessions: mapped,
    };
  },
);

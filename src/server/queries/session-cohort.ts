import { cache } from "react";
import { prisma } from "@/lib/db";
import {
  buildSessionCohortSummary,
  COHORT_WINDOW_MS,
  type CohortAnswer,
  type SessionCohortSummary,
} from "@/lib/session-cohort";
import { requireSession } from "@/server/policies/access";
import { activeStudentIdsForLeader } from "@/server/policies/leader-students";

export const getSessionCohort = cache(
  async (now = new Date()): Promise<SessionCohortSummary> => {
    const user = await requireSession();
    const studentIds = await activeStudentIdsForLeader(user);
    if (studentIds.length === 0) {
      return buildSessionCohortSummary({ now, sessions: [], answers: [] });
    }
    const since = new Date(now.getTime() - COHORT_WINDOW_MS);
    const rows = await prisma.learningSession.findMany({
      where: { studentId: { in: studentIds }, startedAt: { gte: since } },
      select: {
        id: true,
        studentId: true,
        startedAt: true,
        endedAt: true,
        student: { select: { initials: true } },
        assessmentResponses: {
          where: { phase: { in: ["PRETEST", "POSTTEST", "QUIZ"] } },
          select: {
            phase: true,
            selectedKey: true,
            question: {
              select: {
                correctKey: true,
                story: { select: { title: true } },
              },
            },
          },
        },
      },
    });

    const answers: CohortAnswer[] = [];
    for (const row of rows) {
      for (const response of row.assessmentResponses) {
        if (
          response.phase !== "PRETEST" &&
          response.phase !== "POSTTEST" &&
          response.phase !== "QUIZ"
        ) {
          continue;
        }
        answers.push({
          sessionId: row.id,
          phase: response.phase,
          storyTitle: response.question.story?.title ?? null,
          isCorrect: response.selectedKey === response.question.correctKey,
        });
      }
    }

    return buildSessionCohortSummary({
      now,
      sessions: rows.map((row) => ({
        id: row.id,
        studentId: row.studentId,
        initials: row.student.initials,
        startedAt: row.startedAt,
        endedAt: row.endedAt,
      })),
      answers,
    });
  },
);

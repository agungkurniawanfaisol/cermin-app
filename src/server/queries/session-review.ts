import { cache } from "react";
import { prisma } from "@/lib/db";
import {
  buildSessionReviewTimeline,
  type ReviewAnswer,
  type ReviewNote,
  type ReviewStory,
  type SessionReviewTimeline,
} from "@/lib/session-review";
import {
  AuthzError,
  assertCanAccessStudent,
  requireSession,
} from "@/server/policies/access";
import { sessionIdSchema } from "@/server/validations/session";

export type SessionReview = SessionReviewTimeline & {
  id: string;
  startedAt: Date;
  endedAt: Date | null;
  student: { id: string; initials: string; displayName: string };
  ledByName: string;
};

function choiceLabel(
  choices: Array<{ key: string; labelText: string }>,
  key: string,
): string {
  const hit = choices.find((choice) => choice.key === key);
  const text = hit?.labelText?.trim();
  return text ? `${key}. ${text}` : key;
}

export const getSessionReview = cache(
  async (sessionId: string): Promise<SessionReview> => {
    const user = await requireSession();
    const parsed = sessionIdSchema.safeParse({ sessionId });
    if (!parsed.success) {
      throw new AuthzError(
        parsed.error.issues[0]?.message ?? "ID sesi tidak valid",
        400,
      );
    }

    const session = await prisma.learningSession.findUnique({
      where: { id: parsed.data.sessionId },
      select: {
        id: true,
        startedAt: true,
        endedAt: true,
        ledByUserId: true,
        studentId: true,
        student: { select: { id: true, initials: true, displayName: true } },
        ledBy: { select: { name: true } },
        assessmentResponses: {
          orderBy: { answeredAt: "asc" },
          select: {
            selectedKey: true,
            phase: true,
            answeredAt: true,
            question: {
              select: {
                prompt: true,
                correctKey: true,
                storyId: true,
                story: { select: { title: true } },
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
            storyId: true,
            completedAt: true,
            story: { select: { title: true } },
          },
        },
        observations: {
          orderBy: { recordedAt: "asc" },
          select: {
            id: true,
            note: true,
            recordedAt: true,
            recordedBy: { select: { name: true } },
          },
        },
      },
    });

    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    if (user.role !== "ADMIN" && session.ledByUserId !== user.id) {
      await assertCanAccessStudent(user, session.studentId);
    }

    const answers: ReviewAnswer[] = session.assessmentResponses.flatMap(
      (response) => {
        if (
          response.phase !== "PRETEST" &&
          response.phase !== "POSTTEST" &&
          response.phase !== "QUIZ"
        ) {
          return [];
        }
        return [
          {
            phase: response.phase,
            storyId: response.question.storyId,
            storyTitle: response.question.story?.title ?? null,
            prompt: response.question.prompt,
            selectedLabel: choiceLabel(
              response.question.choices,
              response.selectedKey,
            ),
            isCorrect: response.selectedKey === response.question.correctKey,
            answeredAt: response.answeredAt,
          },
        ];
      },
    );

    const stories: ReviewStory[] = session.domainProgress.map((row) => ({
      storyId: row.storyId,
      title: row.story.title,
      completedAt: row.completedAt,
    }));

    const notes: ReviewNote[] = session.observations.map((row) => ({
      id: row.id,
      note: row.note,
      recordedAt: row.recordedAt,
      recordedByName: row.recordedBy.name,
    }));

    const timeline = buildSessionReviewTimeline({
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      now: new Date(),
      answers,
      stories,
      notes,
    });

    return {
      ...timeline,
      id: session.id,
      startedAt: session.startedAt,
      endedAt: session.endedAt,
      student: session.student,
      ledByName: session.ledBy.name,
    };
  },
);

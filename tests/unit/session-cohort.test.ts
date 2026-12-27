import { describe, expect, it } from "vitest";
import {
  buildSessionCohortSummary,
  COHORT_WINDOW_MS,
} from "@/lib/session-cohort";

const now = new Date("2026-12-27T12:00:00.000Z");

describe("buildSessionCohortSummary", () => {
  it("peringkat posttest, cerita tersulit, dan abaikan sesi di luar 30 hari", () => {
    const summary = buildSessionCohortSummary({
      now,
      sessions: [
        {
          id: "old",
          studentId: "old-student",
          initials: "OL",
          startedAt: new Date(now.getTime() - COHORT_WINDOW_MS - 1),
          endedAt: now,
        },
        {
          id: "ali-done",
          studentId: "ali",
          initials: "AL",
          startedAt: new Date("2026-12-20T10:00:00.000Z"),
          endedAt: new Date("2026-12-20T11:00:00.000Z"),
        },
        {
          id: "bia-done",
          studentId: "bia",
          initials: "BI",
          startedAt: new Date("2026-12-21T10:00:00.000Z"),
          endedAt: new Date("2026-12-21T11:00:00.000Z"),
        },
        {
          id: "open",
          studentId: "cit",
          initials: "CI",
          startedAt: new Date("2026-12-26T10:00:00.000Z"),
          endedAt: null,
        },
      ],
      answers: [
        {
          sessionId: "old",
          phase: "POSTTEST",
          storyTitle: null,
          isCorrect: true,
        },
        {
          sessionId: "old",
          phase: "QUIZ",
          storyTitle: "Cerita lama",
          isCorrect: false,
        },
        {
          sessionId: "ali-done",
          phase: "POSTTEST",
          storyTitle: null,
          isCorrect: true,
        },
        {
          sessionId: "ali-done",
          phase: "POSTTEST",
          storyTitle: null,
          isCorrect: false,
        },
        {
          sessionId: "bia-done",
          phase: "POSTTEST",
          storyTitle: null,
          isCorrect: true,
        },
        {
          sessionId: "ali-done",
          phase: "QUIZ",
          storyTitle: "Antre",
          isCorrect: false,
        },
        {
          sessionId: "bia-done",
          phase: "QUIZ",
          storyTitle: "Sapaan",
          isCorrect: true,
        },
        {
          sessionId: "open",
          phase: "PRETEST",
          storyTitle: null,
          isCorrect: true,
        },
      ],
    });

    expect(summary.started).toBe(3);
    expect(summary.finished).toBe(2);
    expect(summary.open).toBe(1);
    expect(summary.pretest).toMatchObject({ correct: 1, total: 1, percent: 100 });
    expect(summary.posttest).toMatchObject({ correct: 2, total: 3 });
    expect(summary.ranking.map((row) => row.initials)).toEqual(["BI", "AL"]);
    expect(summary.hardestStories.map((row) => row.title)).toEqual([
      "Antre",
      "Sapaan",
    ]);
  });
});

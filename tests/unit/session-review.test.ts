import { describe, expect, it } from "vitest";
import { buildSessionReviewTimeline } from "@/lib/session-review";

const t = (iso: string) => new Date(iso);

describe("buildSessionReviewTimeline", () => {
  it("mengurutkan pretest, cerita, posttest, catatan, dan menghitung jeda", () => {
    const timeline = buildSessionReviewTimeline({
      startedAt: t("2026-12-27T10:00:00.000Z"),
      endedAt: t("2026-12-27T10:30:00.000Z"),
      now: t("2026-12-27T11:00:00.000Z"),
      answers: [
        {
          phase: "PRETEST",
          storyId: null,
          storyTitle: null,
          prompt: "Pre",
          selectedLabel: "A. ya",
          isCorrect: true,
          answeredAt: t("2026-12-27T10:02:00.000Z"),
        },
        {
          phase: "QUIZ",
          storyId: "story-b",
          storyTitle: "Antre",
          prompt: "Soal antre",
          selectedLabel: "B. tunggu",
          isCorrect: false,
          answeredAt: t("2026-12-27T10:10:00.000Z"),
        },
        {
          phase: "QUIZ",
          storyId: "story-a",
          storyTitle: "Sapaan",
          prompt: "Soal sapa",
          selectedLabel: "A. halo",
          isCorrect: true,
          answeredAt: t("2026-12-27T10:20:00.000Z"),
        },
        {
          phase: "POSTTEST",
          storyId: null,
          storyTitle: null,
          prompt: "Post",
          selectedLabel: "A. ya",
          isCorrect: true,
          answeredAt: t("2026-12-27T10:25:00.000Z"),
        },
      ],
      stories: [
        {
          storyId: "story-b",
          title: "Antre",
          completedAt: t("2026-12-27T10:12:00.000Z"),
        },
        {
          storyId: "story-a",
          title: "Sapaan",
          completedAt: t("2026-12-27T10:21:00.000Z"),
        },
      ],
      notes: [
        {
          id: "note-1",
          note: "Tenang",
          recordedAt: t("2026-12-27T10:28:00.000Z"),
          recordedByName: "Ana",
        },
      ],
    });

    expect(timeline.open).toBe(false);
    expect(timeline.durationMs).toBe(30 * 60_000);
    expect(timeline.blocks.map((block) => block.title)).toEqual([
      "Pretest",
      "Antre",
      "Sapaan",
      "Posttest",
      "Catatan",
    ]);
    expect(timeline.blocks[1]).toMatchObject({
      correct: 0,
      total: 1,
      durationMs: 2 * 60_000,
    });
    expect(timeline.gaps.map((gap) => gap.durationMs)).toEqual([
      8 * 60_000,
      8 * 60_000,
      4 * 60_000,
      3 * 60_000,
    ]);
  });
});

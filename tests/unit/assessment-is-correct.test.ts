import { describe, expect, it } from "vitest";

/** Mirror logika submitAssessmentAnswer.isCorrect (tanpa Prisma). */
function isAssessmentAnswerCorrect(
  selectedKey: string,
  correctKey: string,
): boolean {
  return selectedKey === correctKey;
}

describe("assessment isCorrect", () => {
  it("true when selected matches correctKey", () => {
    expect(isAssessmentAnswerCorrect("B", "B")).toBe(true);
  });

  it("false when selected differs", () => {
    expect(isAssessmentAnswerCorrect("A", "C")).toBe(false);
  });
});

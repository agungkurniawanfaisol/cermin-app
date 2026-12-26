import { describe, expect, it } from "vitest";
import {
  createAssessmentQuestionSchema,
  submitAssessmentAnswerSchema,
} from "@/server/validations/assessment";
import {
  advanceSessionPhaseSchema,
  saveSessionCursorSchema,
  startOrResumeStudentSessionSchema,
} from "@/server/validations/session";

const Q_ID = "550e8400-e29b-41d4-a716-446655440000";
const S_ID = "6ba7b810-9dad-41d1-80b4-00c04fd430c8";
const STUDENT_ID = "6ba7b811-9dad-41d1-80b4-00c04fd430c8";

const twoChoices = [
  { key: "A" as const, labelText: "Satu" },
  { key: "B" as const, labelText: "Dua" },
];

describe("createAssessmentQuestionSchema", () => {
  it("accepts A–B choices without kind (defaults STANDARD bank)", () => {
    const result = createAssessmentQuestionSchema.safeParse({
      prompt: "Apa yang kamu lakukan?",
      correctKey: "B",
      choices: twoChoices,
    });
    expect(result.success).toBe(true);
    if (result.success) expect(result.data.bank).toBe("STANDARD");
  });

  it("accepts QUIZ bank with A–D and choice images", () => {
    const result = createAssessmentQuestionSchema.safeParse({
      bank: "QUIZ",
      storyId: "6ba7b812-9dad-41d1-80b4-00c04fd430c8",
      prompt: "Pilih yang benar",
      correctKey: "C",
      choices: [
        { key: "A", labelText: "Satu", imageKey: "assessments/u/a.webp" },
        { key: "B", labelText: "Dua" },
        { key: "C", labelText: "", imageKey: "assessments/u/c.webp" },
        { key: "D", labelText: "Empat" },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("accepts image-only choices", () => {
    const result = createAssessmentQuestionSchema.safeParse({
      prompt: "Pilih gambar",
      correctKey: "A",
      promptImageKeys: ["assessments/u/prompt-1.webp"],
      choices: [
        { key: "A", labelText: "", imageKey: "assessments/u/a.webp" },
        { key: "B", labelText: "", imageKey: "assessments/u/b.webp" },
      ],
    });
    expect(result.success).toBe(true);
  });

  it("rejects fewer than 2 choices", () => {
    const result = createAssessmentQuestionSchema.safeParse({
      prompt: "Soal",
      correctKey: "A",
      choices: [{ key: "A", labelText: "Satu" }],
    });
    expect(result.success).toBe(false);
  });

  it("rejects correctKey not in choices", () => {
    const result = createAssessmentQuestionSchema.safeParse({
      prompt: "Soal",
      correctKey: "E",
      choices: twoChoices,
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty choices without images", () => {
    const result = createAssessmentQuestionSchema.safeParse({
      prompt: "Soal",
      correctKey: "A",
      choices: [
        { key: "A", labelText: "" },
        { key: "B", labelText: "" },
      ],
    });
    expect(result.success).toBe(false);
  });
});

describe("submitAssessmentAnswerSchema", () => {
  it("accepts valid answer", () => {
    const result = submitAssessmentAnswerSchema.safeParse({
      sessionId: S_ID,
      questionId: Q_ID,
      selectedKey: "C",
    });
    expect(result.success).toBe(true);
  });
});

describe("session phase schemas", () => {
  it("startOrResume accepts student uuid", () => {
    const result = startOrResumeStudentSessionSchema.safeParse({
      studentId: STUDENT_ID,
    });
    expect(result.success).toBe(true);
  });

  it("advanceSessionPhase accepts known phases", () => {
    for (const phase of [
      "PRETEST",
      "DOMAIN",
      "QUIZ",
      "POSTTEST",
      "NOTES",
      "DONE",
    ] as const) {
      const result = advanceSessionPhaseSchema.safeParse({
        sessionId: S_ID,
        phase,
      });
      expect(result.success).toBe(true);
    }
  });

  it("advanceSessionPhase rejects unknown phase", () => {
    const result = advanceSessionPhaseSchema.safeParse({
      sessionId: S_ID,
      phase: "MIDTERM",
    });
    expect(result.success).toBe(false);
  });

  it("saveSessionCursor accepts page index", () => {
    const result = saveSessionCursorSchema.safeParse({
      sessionId: S_ID,
      pageIndex: 2,
      categoryId: Q_ID,
      storyId: STUDENT_ID,
    });
    expect(result.success).toBe(true);
  });
});

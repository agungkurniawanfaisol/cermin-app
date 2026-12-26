import { z } from "zod";
import {
  MCQ_KEY_POOL,
  MCQ_MAX_CHOICES,
  MCQ_MIN_CHOICES,
  mcqKeySchema,
} from "@/server/validations/evaluation";

/** Fase sesi saat menjawab bank asesmen. */
export const assessmentPhaseSchema = z.enum(["PRETEST", "POSTTEST", "QUIZ"]);

/** Bank soal Admin. */
export const assessmentBankSchema = z.enum(["STANDARD", "QUIZ"]);

export const ASSESSMENT_MAX_PROMPT_IMAGES = 4;

export const assessmentChoiceInputSchema = z.object({
  key: mcqKeySchema,
  labelText: z
    .string()
    .trim()
    .max(500, "Teks pilihan terlalu panjang")
    .default(""),
  imageKey: z.string().trim().min(1).max(500).nullable().optional(),
});

const assessmentChoicesSchema = z
  .array(assessmentChoiceInputSchema)
  .min(MCQ_MIN_CHOICES, `Minimal ${MCQ_MIN_CHOICES} pilihan`)
  .max(MCQ_MAX_CHOICES, `Maksimal ${MCQ_MAX_CHOICES} pilihan`);

const assessmentQuestionBodySchema = z.object({
  bank: assessmentBankSchema.default("STANDARD"),
  storyId: z.string().uuid("ID cerita tidak valid").optional(),
  prompt: z
    .string()
    .trim()
    .min(1, "Pertanyaan soal wajib")
    .max(1000, "Pertanyaan terlalu panjang"),
  correctKey: mcqKeySchema,
  sortOrder: z.number().int().min(0).max(9999).optional(),
  promptImageKeys: z
    .array(z.string().trim().min(1).max(500))
    .max(ASSESSMENT_MAX_PROMPT_IMAGES, "Maksimal 4 gambar soal")
    .default([]),
  choices: assessmentChoicesSchema,
});

function refineAssessmentBody(
  data: {
    correctKey: string;
    choices: Array<{ key: string; labelText: string; imageKey?: string | null }>;
  },
  ctx: z.RefinementCtx,
) {
  const keys = data.choices.map((c) => c.key);
  const unique = new Set(keys);
  if (unique.size !== keys.length) {
    ctx.addIssue({
      code: "custom",
      message: "Setiap pilihan harus punya huruf unik",
      path: ["choices"],
    });
  }
  if (!unique.has(data.correctKey)) {
    ctx.addIssue({
      code: "custom",
      message: "Jawaban benar harus salah satu pilihan yang ada",
      path: ["correctKey"],
    });
  }
  const hasAnyLabel = data.choices.some((c) => c.labelText.trim().length > 0);
  const hasAnyImage = data.choices.some(
    (c) => typeof c.imageKey === "string" && c.imageKey.length > 0,
  );
  if (!hasAnyLabel && !hasAnyImage) {
    ctx.addIssue({
      code: "custom",
      message: "Minimal satu pilihan punya teks atau gambar",
      path: ["choices"],
    });
  }
  for (const key of keys) {
    if (!MCQ_KEY_POOL.includes(key as (typeof MCQ_KEY_POOL)[number])) {
      ctx.addIssue({
        code: "custom",
        message: "Huruf pilihan tidak valid",
        path: ["choices"],
      });
    }
  }
}

function refineStoryScope(
  data: { bank: "STANDARD" | "QUIZ"; storyId?: string },
  ctx: z.RefinementCtx,
) {
  if (data.bank === "QUIZ" && !data.storyId) {
    ctx.addIssue({
      code: "custom",
      message: "Soal evaluasi harus milik satu cerita",
      path: ["storyId"],
    });
  }
  if (data.bank === "STANDARD" && data.storyId) {
    ctx.addIssue({
      code: "custom",
      message: "Pretest/Posttest tidak terikat cerita",
      path: ["storyId"],
    });
  }
}

export const createAssessmentQuestionSchema = assessmentQuestionBodySchema
  .superRefine(refineAssessmentBody)
  .superRefine(refineStoryScope);

export const updateAssessmentQuestionSchema = assessmentQuestionBodySchema
  .extend({
    id: z.string().uuid("ID soal tidak valid"),
    isActive: z.boolean().optional(),
  })
  .superRefine(refineAssessmentBody)
  .superRefine(refineStoryScope);

export const assessmentQuestionIdSchema = z.object({
  id: z.string().uuid("ID soal tidak valid"),
});

export const listAssessmentQuestionsSchema = z.object({
  phase: assessmentPhaseSchema,
});

export const listAssessmentQuestionsAdminSchema = z.object({
  bank: assessmentBankSchema.optional(),
  storyId: z.string().uuid().optional(),
});

export const submitAssessmentAnswerSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  questionId: z.string().uuid("ID soal tidak valid"),
  selectedKey: mcqKeySchema,
});

export type CreateAssessmentQuestionInput = z.infer<
  typeof createAssessmentQuestionSchema
>;
export type UpdateAssessmentQuestionInput = z.infer<
  typeof updateAssessmentQuestionSchema
>;
export type SubmitAssessmentAnswerInput = z.infer<
  typeof submitAssessmentAnswerSchema
>;

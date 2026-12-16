import { z } from "zod";

export const startLearningSessionSchema = z.object({
  studentId: z.string().uuid("ID murid tidak valid"),
  storyId: z.string().uuid("ID cerita tidak valid"),
});

export const startOrResumeStudentSessionSchema = z.object({
  studentId: z.string().uuid("ID murid tidak valid"),
});

export const sessionPhaseSchema = z.enum([
  "PRETEST",
  "DOMAIN",
  "QUIZ",
  "POSTTEST",
  "NOTES",
  "DONE",
]);

export const sessionIdSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
});

export const advanceSessionPhaseSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  phase: sessionPhaseSchema,
});

export const saveSessionCursorSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  pageIndex: z.number().int().min(0).max(500),
  categoryId: z.string().uuid("ID kategori tidak valid").nullable().optional(),
  storyId: z.string().uuid("ID cerita tidak valid").nullable().optional(),
});

export const completeDomainSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  categoryId: z.string().uuid("ID kategori tidak valid"),
});

export const enterDomainSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  categoryId: z.string().uuid("ID kategori tidak valid"),
});

export const addObservationSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  /** Murid yang dipilih di UI — disinkronkan ke sesi saat simpan. */
  studentId: z.string().uuid("ID murid tidak valid"),
  note: z
    .string()
    .trim()
    .min(1, "Catatan tidak boleh kosong")
    .max(5000, "Catatan terlalu panjang"),
});

export const updateSessionStudentSchema = z.object({
  sessionId: z.string().uuid("ID sesi tidak valid"),
  studentId: z.string().uuid("ID murid tidak valid"),
});

export type StartLearningSessionInput = z.infer<
  typeof startLearningSessionSchema
>;
export type StartOrResumeStudentSessionInput = z.infer<
  typeof startOrResumeStudentSessionSchema
>;
export type AdvanceSessionPhaseInput = z.infer<typeof advanceSessionPhaseSchema>;
export type SaveSessionCursorInput = z.infer<typeof saveSessionCursorSchema>;
export type CompleteDomainInput = z.infer<typeof completeDomainSchema>;
export type EnterDomainInput = z.infer<typeof enterDomainSchema>;
export type AddObservationInput = z.infer<typeof addObservationSchema>;
export type UpdateSessionStudentInput = z.infer<
  typeof updateSessionStudentSchema
>;

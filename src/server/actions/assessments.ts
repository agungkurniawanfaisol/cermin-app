"use server";

import {
  AssessmentBank,
  AssessmentKind,
  StoryStatus,
  UserRole,
  type AssessmentQuestion,
} from "@prisma/client";
import { revalidatePath } from "next/cache";
import { toActionError } from "@/lib/action-error";
import { writeAudit } from "@/lib/audit";
import { prisma } from "@/lib/db";
import {
  assessmentChoiceKey,
  assessmentPromptKey,
  createMcqImageSignedUrl,
  createMcqImagesSignedUrlMap,
  deleteMcqImageObject,
  uploadMcqImageObject,
  validateMcqImageFile,
} from "@/lib/mcq-storage";
import { AuthzError, requireSession } from "@/server/policies/access";
import {
  assessmentQuestionIdSchema,
  createAssessmentQuestionSchema,
  listAssessmentQuestionsAdminSchema,
  listAssessmentQuestionsSchema,
  submitAssessmentAnswerSchema,
  updateAssessmentQuestionSchema,
  type CreateAssessmentQuestionInput,
  type SubmitAssessmentAnswerInput,
  type UpdateAssessmentQuestionInput,
} from "@/server/validations/assessment";
import {
  MCQ_KEY_POOL,
  type McqKey,
} from "@/server/validations/evaluation";
import { sessionIdSchema } from "@/server/validations/session";

export type ActionOk<T> = { ok: true; data: T };
export type ActionErr = { ok: false; error: string };
export type ActionResult<T> = ActionOk<T> | ActionErr;

export type AssessmentQuestionAdmin = {
  id: string;
  bank: "STANDARD" | "QUIZ";
  prompt: string;
  promptImageKeys: string[];
  promptImageUrls: Array<string | null>;
  correctKey: string;
  sortOrder: number;
  isActive: boolean;
  choices: Array<{
    id: string;
    key: string;
    labelText: string;
    imageKey: string | null;
    imageUrl: string | null;
  }>;
};

/** Child-safe: tanpa correctKey. */
export type AssessmentQuestionForSession = {
  id: string;
  prompt: string;
  promptImageUrls: string[];
  sortOrder: number;
  choices: Array<{
    key: string;
    labelText: string;
    imageUrl: string | null;
  }>;
  selectedKey: string | null;
};

async function assertCanEditEvaluation(
  user: { id: string; role: string },
  storyId: string | null,
): Promise<void> {
  if (!storyId) {
    if (user.role !== UserRole.ADMIN) throw new AuthzError();
    return;
  }
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { id: true, status: true, createdById: true },
  });
  if (!story) throw new AuthzError("Cerita tidak ditemukan", 404);
  if (user.role === UserRole.ADMIN && story.status !== StoryStatus.ARCHIVED) {
    return;
  }
  if (
    user.role === UserRole.TERAPIS &&
    story.status === StoryStatus.DRAFT &&
    story.createdById === user.id
  ) {
    return;
  }
  throw new AuthzError();
}

function assertCanManageSession(
  user: { id: string; role: string },
  session: { ledByUserId: string },
): void {
  if (user.role === "ADMIN") return;
  if (session.ledByUserId === user.id) return;
  throw new AuthzError();
}

function bankForSessionPhase(
  phase: "PRETEST" | "POSTTEST" | "QUIZ",
): AssessmentBank {
  return phase === "QUIZ" ? AssessmentBank.QUIZ : AssessmentBank.STANDARD;
}

function kindForSessionPhase(
  phase: "PRETEST" | "POSTTEST" | "QUIZ",
): AssessmentKind {
  if (phase === "PRETEST") return AssessmentKind.PRETEST;
  if (phase === "POSTTEST") return AssessmentKind.POSTTEST;
  return AssessmentKind.QUIZ;
}

async function signAdminQuestions(
  rows: Array<{
    id: string;
    bank: AssessmentBank;
    prompt: string;
    promptImageKeys: string[];
    correctKey: string;
    sortOrder: number;
    isActive: boolean;
    choices: Array<{
      id: string;
      key: string;
      labelText: string;
      imageKey: string | null;
    }>;
  }>,
): Promise<AssessmentQuestionAdmin[]> {
  const keys: string[] = [];
  for (const q of rows) {
    keys.push(...q.promptImageKeys);
    for (const c of q.choices) {
      if (c.imageKey) keys.push(c.imageKey);
    }
  }
  const urlMap = await createMcqImagesSignedUrlMap(keys);
  return rows.map((q) => ({
    id: q.id,
    bank: q.bank,
    prompt: q.prompt,
    promptImageKeys: q.promptImageKeys,
    promptImageUrls: q.promptImageKeys.map((k) => urlMap.get(k) ?? null),
    correctKey: q.correctKey,
    sortOrder: q.sortOrder,
    isActive: q.isActive,
    choices: q.choices.map((c) => ({
      id: c.id,
      key: c.key,
      labelText: c.labelText,
      imageKey: c.imageKey,
      imageUrl: c.imageKey ? (urlMap.get(c.imageKey) ?? null) : null,
    })),
  }));
}

export async function listAssessmentQuestionsAdmin(filter?: {
  bank?: "STANDARD" | "QUIZ";
  storyId?: string;
}): Promise<AssessmentQuestionAdmin[]> {
  const user = await requireSession();
  const parsed = listAssessmentQuestionsAdminSchema.safeParse(filter ?? {});
  if (!parsed.success) {
    throw new AuthzError("Data tidak valid", 404);
  }
  await assertCanEditEvaluation(user, parsed.data.storyId ?? null);

  const rows = await prisma.assessmentQuestion.findMany({
    where: {
      ...(parsed.data.bank ? { bank: parsed.data.bank } : {}),
      ...(parsed.data.storyId
        ? { storyId: parsed.data.storyId }
        : { storyId: null }),
    },
    orderBy: [{ bank: "asc" }, { sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      bank: true,
      prompt: true,
      promptImageKeys: true,
      correctKey: true,
      sortOrder: true,
      isActive: true,
      choices: {
        orderBy: { key: "asc" },
        select: { id: true, key: true, labelText: true, imageKey: true },
      },
    },
  });
  return signAdminQuestions(rows);
}

export async function uploadAssessmentImage(formData: FormData): Promise<
  ActionResult<{ storageKey: string; url: string }>
> {
  try {
    const admin = await requireSession();
    if (admin.role !== UserRole.ADMIN && admin.role !== UserRole.TERAPIS) {
      throw new AuthzError();
    }
    const slot = String(formData.get("slot") ?? "");
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return { ok: false, error: "File gambar wajib" };
    }
    const valid = validateMcqImageFile(file);
    if (!valid.ok) return { ok: false, error: valid.error };

    let storageKey: string;
    if (slot === "prompt") {
      storageKey = assessmentPromptKey(admin.id, valid.ext);
    } else if (MCQ_KEY_POOL.includes(slot as McqKey)) {
      storageKey = assessmentChoiceKey(admin.id, slot, valid.ext);
    } else {
      return { ok: false, error: "Slot gambar tidak valid" };
    }

    const uploaded = await uploadMcqImageObject(storageKey, file);
    if (!uploaded.ok) return { ok: false, error: uploaded.error };

    const signed = await createMcqImageSignedUrl(storageKey);
    if (!signed.ok) {
      return { ok: false, error: signed.error };
    }

    await writeAudit({
      actorId: admin.id,
      action: "assessment.image.upload",
      entityType: "AssessmentQuestion",
      entityId: admin.id,
      metadata: { slot },
    });

    return { ok: true, data: { storageKey, url: signed.url } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal mengunggah gambar asesmen"),
    };
  }
}

export async function createAssessmentQuestion(
  input: CreateAssessmentQuestionInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireSession();
    const parsed = createAssessmentQuestionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }

    const bank = parsed.data.bank;
    const storyId = parsed.data.storyId ?? null;
    await assertCanEditEvaluation(admin, storyId);
    const maxSort = await prisma.assessmentQuestion.aggregate({
      where: storyId ? { storyId } : { bank, storyId: null },
      _max: { sortOrder: true },
    });
    const sortOrder =
      parsed.data.sortOrder ?? (maxSort._max.sortOrder ?? -1) + 1;

    const row = await prisma.assessmentQuestion.create({
      data: {
        bank,
        storyId,
        prompt: parsed.data.prompt,
        promptImageKeys: parsed.data.promptImageKeys,
        correctKey: parsed.data.correctKey,
        sortOrder,
        choices: {
          create: parsed.data.choices.map((c) => ({
            key: c.key,
            labelText: c.labelText,
            imageKey: c.imageKey ?? null,
          })),
        },
      },
      select: { id: true },
    });

    await writeAudit({
      actorId: admin.id,
      action: "assessment.create",
      entityType: "AssessmentQuestion",
      entityId: row.id,
      metadata: { bank },
    });

    revalidatePath("/dashboard/asesmen");
    if (storyId) revalidatePath(`/dashboard/cerita/${storyId}`);
    return { ok: true, data: row };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal membuat soal asesmen"),
    };
  }
}

export async function updateAssessmentQuestion(
  input: UpdateAssessmentQuestionInput,
): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireSession();
    const parsed = updateAssessmentQuestionSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }

    const existing = await prisma.assessmentQuestion.findUnique({
      where: { id: parsed.data.id },
      select: {
        id: true,
        bank: true,
        storyId: true,
        promptImageKeys: true,
        choices: { select: { key: true, imageKey: true } },
      },
    });
    if (!existing) throw new AuthzError("Soal tidak ditemukan", 404);
    await assertCanEditEvaluation(admin, existing.storyId);

    const nextPromptKeys = parsed.data.promptImageKeys;
    const nextChoiceKeys = new Set(
      parsed.data.choices
        .map((c) => c.imageKey)
        .filter((k): k is string => typeof k === "string" && k.length > 0),
    );

    for (const oldKey of existing.promptImageKeys) {
      if (!nextPromptKeys.includes(oldKey)) {
        await deleteMcqImageObject(oldKey);
      }
    }
    for (const old of existing.choices) {
      if (old.imageKey && !nextChoiceKeys.has(old.imageKey)) {
        await deleteMcqImageObject(old.imageKey);
      }
    }

    await prisma.$transaction(async (tx) => {
      await tx.assessmentChoice.deleteMany({
        where: { questionId: parsed.data.id },
      });
      await tx.assessmentQuestion.update({
        where: { id: parsed.data.id },
        data: {
          bank: parsed.data.bank,
          storyId: parsed.data.storyId ?? null,
          prompt: parsed.data.prompt,
          promptImageKeys: nextPromptKeys,
          correctKey: parsed.data.correctKey,
          ...(parsed.data.sortOrder != null
            ? { sortOrder: parsed.data.sortOrder }
            : {}),
          ...(parsed.data.isActive != null
            ? { isActive: parsed.data.isActive }
            : {}),
          choices: {
            create: parsed.data.choices.map((c) => ({
              key: c.key,
              labelText: c.labelText,
              imageKey: c.imageKey ?? null,
            })),
          },
        },
      });
    });

    await writeAudit({
      actorId: admin.id,
      action: "assessment.update",
      entityType: "AssessmentQuestion",
      entityId: parsed.data.id,
      metadata: { bank: parsed.data.bank },
    });

    revalidatePath("/dashboard/asesmen");
    if (existing.storyId) revalidatePath(`/dashboard/cerita/${existing.storyId}`);
    return { ok: true, data: { id: parsed.data.id } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal memperbarui soal asesmen"),
    };
  }
}

export async function deactivateAssessmentQuestion(
  input: { id: string },
): Promise<ActionResult<{ id: string }>> {
  try {
    const admin = await requireSession();
    const parsed = assessmentQuestionIdSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }

    const existing = await prisma.assessmentQuestion.findUnique({
      where: { id: parsed.data.id },
      select: { id: true, storyId: true },
    });
    if (!existing) throw new AuthzError("Soal tidak ditemukan", 404);
    await assertCanEditEvaluation(admin, existing.storyId);

    await prisma.assessmentQuestion.update({
      where: { id: parsed.data.id },
      data: { isActive: false },
    });

    await writeAudit({
      actorId: admin.id,
      action: "assessment.deactivate",
      entityType: "AssessmentQuestion",
      entityId: parsed.data.id,
    });

    revalidatePath("/dashboard/asesmen");
    if (existing.storyId) revalidatePath(`/dashboard/cerita/${existing.storyId}`);
    return { ok: true, data: { id: parsed.data.id } };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal menonaktifkan soal asesmen"),
    };
  }
}

/** Pratinjau dewasa: soal Evaluasi cerita, termasuk kunci. Akses sama dengan detail cerita. */
export async function listStoryEvaluationPreview(
  storyId: string,
): Promise<AssessmentQuestionAdmin[]> {
  if (!zUuid(storyId)) throw new AuthzError("Data tidak valid", 404);
  const user = await requireSession();
  const story = await prisma.story.findUnique({
    where: { id: storyId },
    select: { status: true },
  });
  if (!story) throw new AuthzError("Cerita tidak ditemukan", 404);
  if (user.role === "ORANG_TUA" && story.status !== StoryStatus.PUBLISHED) {
    throw new AuthzError();
  }
  const rows = await prisma.assessmentQuestion.findMany({
    where: { isActive: true, bank: AssessmentBank.QUIZ, storyId },
    orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
    select: {
      id: true,
      bank: true,
      prompt: true,
      promptImageKeys: true,
      correctKey: true,
      sortOrder: true,
      isActive: true,
      choices: {
        orderBy: { key: "asc" },
        select: { id: true, key: true, labelText: true, imageKey: true },
      },
    },
  });
  return signAdminQuestions(rows);
}

/** Soal Evaluasi milik cerita yang sedang dibaca. */
export async function listStoryEvaluationQuestions(
  sessionId: string,
  storyId: string,
): Promise<AssessmentQuestionForSession[]> {
  const parsedSession = sessionIdSchema.safeParse({ sessionId });
  if (!parsedSession.success || !zUuid(storyId)) {
    throw new AuthzError("Data tidak valid", 404);
  }

  const user = await requireSession();
  const session = await prisma.learningSession.findUnique({
    where: { id: parsedSession.data.sessionId },
    select: { id: true, ledByUserId: true, storyId: true },
  });
  if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
  assertCanManageSession(user, session);
  if (session.storyId && session.storyId !== storyId) {
    throw new AuthzError("Cerita tidak cocok dengan sesi", 404);
  }

  const [questions, responses] = await Promise.all([
    prisma.assessmentQuestion.findMany({
      where: { isActive: true, bank: AssessmentBank.QUIZ, storyId },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: {
        id: true,
        prompt: true,
        promptImageKeys: true,
        sortOrder: true,
        choices: {
          orderBy: { key: "asc" },
          select: { key: true, labelText: true, imageKey: true },
        },
      },
    }),
    prisma.sessionAssessmentResponse.findMany({
      where: { sessionId: session.id, phase: AssessmentKind.QUIZ },
      select: { questionId: true, selectedKey: true },
    }),
  ]);

  const keys: string[] = [];
  for (const q of questions) {
    keys.push(...q.promptImageKeys);
    for (const c of q.choices) {
      if (c.imageKey) keys.push(c.imageKey);
    }
  }
  const urlMap = await createMcqImagesSignedUrlMap(keys);
  const selectedByQuestion = new Map(
    responses.map((r) => [r.questionId, r.selectedKey]),
  );

  return questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    promptImageUrls: q.promptImageKeys
      .map((k) => urlMap.get(k) ?? null)
      .filter((u): u is string => Boolean(u)),
    sortOrder: q.sortOrder,
    choices: q.choices.map((c) => ({
      key: c.key,
      labelText: c.labelText,
      imageUrl: c.imageKey ? (urlMap.get(c.imageKey) ?? null) : null,
    })),
    selectedKey: selectedByQuestion.get(q.id) ?? null,
  }));
}

function zUuid(value: string): boolean {
  return /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(
    value,
  );
}

export async function listAssessmentQuestionsForSession(
  sessionId: string,
  phase: "PRETEST" | "POSTTEST" | "QUIZ",
): Promise<AssessmentQuestionForSession[]> {
  const parsedSession = sessionIdSchema.safeParse({ sessionId });
  const parsedPhase = listAssessmentQuestionsSchema.safeParse({ phase });
  if (!parsedSession.success || !parsedPhase.success) {
    throw new AuthzError("Data tidak valid", 404);
  }

  const user = await requireSession();
  const session = await prisma.learningSession.findUnique({
    where: { id: parsedSession.data.sessionId },
    select: { id: true, ledByUserId: true, endedAt: true },
  });
  if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
  assertCanManageSession(user, session);

  const responsePhase = kindForSessionPhase(parsedPhase.data.phase);
  const preferredBank = bankForSessionPhase(parsedPhase.data.phase);

  const questionSelect = {
    id: true,
    prompt: true,
    promptImageKeys: true,
    sortOrder: true,
    choices: {
      orderBy: { key: "asc" as const },
      select: { key: true, labelText: true, imageKey: true },
    },
  };

  // QUIZ: findMany dulu; bank kosong → fallback STANDARD (tanpa count terpisah).
  const [preferredQuestions, responses] = await Promise.all([
    prisma.assessmentQuestion.findMany({
      where: { isActive: true, bank: preferredBank, storyId: null },
      orderBy: [{ sortOrder: "asc" }, { createdAt: "asc" }],
      select: questionSelect,
    }),
    prisma.sessionAssessmentResponse.findMany({
      where: { sessionId: session.id, phase: responsePhase },
      select: { questionId: true, selectedKey: true },
    }),
  ]);

  const questions = preferredQuestions;

  const keys: string[] = [];
  for (const q of questions) {
    keys.push(...q.promptImageKeys);
    for (const c of q.choices) {
      if (c.imageKey) keys.push(c.imageKey);
    }
  }
  const urlMap = await createMcqImagesSignedUrlMap(keys);

  const selectedByQuestion = new Map(
    responses.map((r) => [r.questionId, r.selectedKey]),
  );

  return questions.map((q) => ({
    id: q.id,
    prompt: q.prompt,
    promptImageUrls: q.promptImageKeys
      .map((k) => urlMap.get(k) ?? null)
      .filter((u): u is string => Boolean(u)),
    sortOrder: q.sortOrder,
    choices: q.choices.map((c) => ({
      key: c.key,
      labelText: c.labelText,
      imageUrl: c.imageKey ? (urlMap.get(c.imageKey) ?? null) : null,
    })),
    selectedKey: selectedByQuestion.get(q.id) ?? null,
  }));
}

export async function submitAssessmentAnswer(
  input: SubmitAssessmentAnswerInput,
): Promise<
  ActionResult<{ selectedKey: string; isCorrect: boolean; correctKey?: string }>
> {
  try {
    const parsed = submitAssessmentAnswerSchema.safeParse(input);
    if (!parsed.success) {
      return {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Data tidak valid",
      };
    }
    const user = await requireSession();

    const [session, question] = await Promise.all([
      prisma.learningSession.findUnique({
        where: { id: parsed.data.sessionId },
        select: {
          id: true,
          ledByUserId: true,
          endedAt: true,
          phase: true,
          storyId: true,
        },
      }),
      prisma.assessmentQuestion.findUnique({
        where: { id: parsed.data.questionId },
        select: {
          id: true,
          bank: true,
          storyId: true,
          isActive: true,
          correctKey: true,
          choices: { select: { key: true } },
        },
      }),
    ]);

    if (!session) throw new AuthzError("Sesi tidak ditemukan", 404);
    assertCanManageSession(user, session);
    if (session.endedAt) {
      return { ok: false, error: "Sesi sudah berakhir" };
    }
    if (!question || !question.isActive) {
      throw new AuthzError("Soal tidak ditemukan", 404);
    }

    const storyEval =
      session.phase === "DOMAIN" &&
      question.bank === AssessmentBank.QUIZ &&
      question.storyId != null &&
      question.storyId === session.storyId;

    if (
      !storyEval &&
      session.phase !== "PRETEST" &&
      session.phase !== "POSTTEST" &&
      session.phase !== "QUIZ"
    ) {
      return { ok: false, error: "Fase sesi tidak cocok untuk soal asesmen" };
    }

    if (!storyEval) {
      const expectedBank = bankForSessionPhase(
        session.phase as "PRETEST" | "POSTTEST" | "QUIZ",
      );
      if (question.bank !== expectedBank || question.storyId != null) {
        return { ok: false, error: "Soal tidak cocok untuk fase ini" };
      }
    }

    const responsePhase = storyEval
      ? AssessmentKind.QUIZ
      : kindForSessionPhase(session.phase as "PRETEST" | "POSTTEST" | "QUIZ");

    const allowedKeys = new Set(question.choices.map((c) => c.key));
    if (!allowedKeys.has(parsed.data.selectedKey)) {
      return { ok: false, error: "Pilihan tidak valid" };
    }

    const isCorrect = parsed.data.selectedKey === question.correctKey;

    await prisma.sessionAssessmentResponse.upsert({
      where: {
        sessionId_questionId_phase: {
          sessionId: session.id,
          questionId: question.id,
          phase: responsePhase,
        },
      },
      create: {
        sessionId: session.id,
        questionId: question.id,
        phase: responsePhase,
        selectedKey: parsed.data.selectedKey,
      },
      update: {
        selectedKey: parsed.data.selectedKey,
        answeredAt: new Date(),
      },
    });

    return {
      ok: true,
      data: {
        selectedKey: parsed.data.selectedKey,
        isCorrect,
        ...(storyEval ? { correctKey: question.correctKey } : {}),
      },
    };
  } catch (error) {
    return {
      ok: false,
      error: toActionError(error, "Gagal menyimpan jawaban asesmen"),
    };
  }
}

/** Type re-export for admin forms. */
export type { AssessmentQuestion };

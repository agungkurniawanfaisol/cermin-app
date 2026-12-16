"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ChevronDown, ChevronRight } from "lucide-react";
import {
  createAssessmentQuestion,
  deactivateAssessmentQuestion,
  updateAssessmentQuestion,
  uploadAssessmentImage,
  type AssessmentQuestionAdmin,
} from "@/server/actions/assessments";
import { ASSESSMENT_MAX_PROMPT_IMAGES } from "@/server/validations/assessment";
import {
  MCQ_MAX_CHOICES,
  MCQ_MIN_CHOICES,
  nextMcqKey,
  type McqKey,
} from "@/server/validations/evaluation";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

type ChoiceDraft = {
  key: McqKey;
  labelText: string;
  imageKey: string | null;
  imageUrl: string | null;
};

type AssessmentBank = "STANDARD" | "QUIZ";

type FormState = {
  id?: string;
  bank: AssessmentBank;
  prompt: string;
  correctKey: McqKey;
  promptImageKeys: string[];
  promptImageUrls: Array<string | null>;
  choices: ChoiceDraft[];
};

function blankChoices(bank: AssessmentBank): ChoiceDraft[] {
  const keys: McqKey[] =
    bank === "QUIZ" ? ["A", "B", "C", "D"] : ["A", "B"];
  return keys.map((key) => ({
    key,
    labelText: "",
    imageKey: null,
    imageUrl: null,
  }));
}

function blankForm(bank: AssessmentBank = "STANDARD"): FormState {
  return {
    bank,
    prompt: "",
    correctKey: "A",
    promptImageKeys: [],
    promptImageUrls: [],
    choices: blankChoices(bank),
  };
}

function formFromQuestion(q: AssessmentQuestionAdmin): FormState {
  const choices = q.choices.map((c) => ({
    key: c.key as McqKey,
    labelText: c.labelText,
    imageKey: c.imageKey,
    imageUrl: c.imageUrl,
  }));
  while (choices.length < MCQ_MIN_CHOICES) {
    const key = nextMcqKey(choices.map((c) => c.key));
    if (!key) break;
    choices.push({ key, labelText: "", imageKey: null, imageUrl: null });
  }
  return {
    id: q.id,
    bank: q.bank,
    prompt: q.prompt,
    correctKey: (choices.find((c) => c.key === q.correctKey)?.key ??
      choices[0]?.key ??
      "A") as McqKey,
    promptImageKeys: [...q.promptImageKeys],
    promptImageUrls: [...q.promptImageUrls],
    choices,
  };
}

export function AssessmentAdminClient({
  questions,
}: {
  questions: AssessmentQuestionAdmin[];
}) {
  const router = useRouter();
  const [bankTab, setBankTab] = useState<AssessmentBank>("STANDARD");
  const [form, setForm] = useState<FormState>(() => blankForm("STANDARD"));
  const [modalOpen, setModalOpen] = useState(false);
  const [expandedIds, setExpandedIds] = useState<Set<string>>(() => new Set());
  const [error, setError] = useState<string | null>(null);
  const [uploading, setUploading] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const editing = Boolean(form.id);
  const title = editing ? "Edit soal" : "Buat soal baru";
  const visibleQuestions = questions.filter((q) => q.bank === bankTab);
  const bankLabel =
    bankTab === "STANDARD" ? "Pretest & Posttest" : "Tes setelah domain";

  function resetForm() {
    setForm(blankForm(bankTab));
    setError(null);
  }

  function openCreate() {
    setForm(blankForm(bankTab));
    setError(null);
    setModalOpen(true);
  }

  function openEdit(q: AssessmentQuestionAdmin) {
    setForm(formFromQuestion(q));
    setError(null);
    setModalOpen(true);
  }

  function closeModal() {
    setModalOpen(false);
    setForm(blankForm(bankTab));
    setError(null);
  }

  function toggleExpanded(id: string) {
    setExpandedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id);
      else next.add(id);
      return next;
    });
  }

  function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    startTransition(async () => {
      const payload = {
        bank: form.bank,
        prompt: form.prompt,
        correctKey: form.correctKey,
        promptImageKeys: form.promptImageKeys,
        choices: form.choices.map((c) => ({
          key: c.key,
          labelText: c.labelText,
          imageKey: c.imageKey,
        })),
      };
      const result = form.id
        ? await updateAssessmentQuestion({ id: form.id, ...payload })
        : await createAssessmentQuestion(payload);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      closeModal();
      router.refresh();
    });
  }

  function onDeactivate(id: string) {
    if (!window.confirm("Nonaktifkan soal ini?")) return;
    setError(null);
    startTransition(async () => {
      const result = await deactivateAssessmentQuestion({ id });
      if (!result.ok) {
        setError(result.error);
        return;
      }
      if (form.id === id) closeModal();
      router.refresh();
    });
  }

  async function onUploadPrompt(file: File | null) {
    if (!file) return;
    if (form.promptImageKeys.length >= ASSESSMENT_MAX_PROMPT_IMAGES) {
      setError("Maksimal 4 gambar soal");
      return;
    }
    setError(null);
    setUploading("prompt");
    try {
      const fd = new FormData();
      fd.set("slot", "prompt");
      fd.set("file", file);
      const result = await uploadAssessmentImage(fd);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setForm((f) => ({
        ...f,
        promptImageKeys: [...f.promptImageKeys, result.data.storageKey],
        promptImageUrls: [...f.promptImageUrls, result.data.url],
      }));
    } finally {
      setUploading(null);
    }
  }

  async function onUploadChoice(key: McqKey, file: File | null) {
    if (!file) return;
    setError(null);
    setUploading(key);
    try {
      const fd = new FormData();
      fd.set("slot", key);
      fd.set("file", file);
      const result = await uploadAssessmentImage(fd);
      if (!result.ok) {
        setError(result.error);
        return;
      }
      setForm((f) => ({
        ...f,
        choices: f.choices.map((c) =>
          c.key === key
            ? {
                ...c,
                imageKey: result.data.storageKey,
                imageUrl: result.data.url,
              }
            : c,
        ),
      }));
    } finally {
      setUploading(null);
    }
  }

  function removePromptImage(index: number) {
    setForm((f) => ({
      ...f,
      promptImageKeys: f.promptImageKeys.filter((_, i) => i !== index),
      promptImageUrls: f.promptImageUrls.filter((_, i) => i !== index),
    }));
  }

  /** Batas praktis UI A–D (pool tetap sampai F). */
  const choiceCap = Math.min(4, MCQ_MAX_CHOICES);

  function addChoice() {
    setForm((f) => {
      const key = nextMcqKey(f.choices.map((c) => c.key));
      if (!key || f.choices.length >= choiceCap) return f;
      return {
        ...f,
        choices: [
          ...f.choices,
          { key, labelText: "", imageKey: null, imageUrl: null },
        ],
      };
    });
  }

  function removeChoice(key: McqKey) {
    setForm((f) => {
      if (f.choices.length <= MCQ_MIN_CHOICES) return f;
      const choices = f.choices.filter((c) => c.key !== key);
      const correctKey = choices.some((c) => c.key === f.correctKey)
        ? f.correctKey
        : (choices[0]?.key ?? "A");
      return { ...f, choices, correctKey };
    });
  }

  return (
    <div className="mt-6 space-y-4">
      <div
        className="flex flex-wrap gap-2"
        role="tablist"
        aria-label="Bank soal"
      >
        {(
          [
            { id: "STANDARD" as const, label: "Pretest & Posttest" },
            { id: "QUIZ" as const, label: "Tes setelah domain" },
          ] as const
        ).map((tab) => {
          const active = bankTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setBankTab(tab.id)}
              className={`inline-flex min-h-11 items-center rounded-xl border px-4 text-sm font-semibold focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] ${
                active
                  ? "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)] text-[var(--cermin-accent,#3d7c6b)]"
                  : "border-[var(--cermin-border,#d9e2ec)] bg-white text-[var(--cermin-muted,#5c6b73)] hover:border-[var(--cermin-accent,#3d7c6b)]"
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-[var(--text,#1f2933)]">
            Daftar soal · {bankLabel}
          </h2>
          <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
            {bankTab === "STANDARD"
              ? "Dipakai di Pretest dan Posttest sesi."
              : "Dipakai di fase Tes setelah semua domain selesai. Pilihan A–D, teks dan/atau foto."}
          </p>
        </div>
        <Button
          type="button"
          className="min-h-11 w-full sm:w-auto"
          onClick={openCreate}
        >
          Tambah soal
        </Button>
      </div>

      {visibleQuestions.length === 0 ? (
        <p className="rounded-2xl border border-dashed border-[var(--cermin-border,#d9e2ec)] bg-white px-4 py-8 text-center text-sm text-[var(--cermin-muted,#5c6b73)]">
          Belum ada soal di bank ini. Tekan Tambah soal.
        </p>
      ) : (
        <ul className="space-y-2">
          {visibleQuestions.map((q) => {
            const open = expandedIds.has(q.id);
            return (
              <li
                key={q.id}
                className={`rounded-2xl border bg-white ${
                  q.isActive
                    ? "border-[var(--cermin-border,#d9e2ec)]"
                    : "border-dashed border-[var(--cermin-border,#d9e2ec)] opacity-70"
                }`}
              >
                <div className="flex flex-col gap-2 px-3 py-3 sm:flex-row sm:items-start sm:gap-3">
                  <button
                    type="button"
                    onClick={() => toggleExpanded(q.id)}
                    className="flex min-h-11 min-w-0 flex-1 items-start gap-2 rounded-xl px-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)]"
                    aria-expanded={open}
                    aria-controls={`answers-${q.id}`}
                  >
                    {open ? (
                      <ChevronDown
                        className="mt-1 size-4 shrink-0 text-[var(--cermin-accent,#3d7c6b)]"
                        aria-hidden
                      />
                    ) : (
                      <ChevronRight
                        className="mt-1 size-4 shrink-0 text-[var(--cermin-muted,#5c6b73)]"
                        aria-hidden
                      />
                    )}
                    <span className="min-w-0">
                      <span className="block text-sm font-medium text-[var(--text,#1f2933)]">
                        {q.prompt}
                      </span>
                      <span className="mt-1 block text-xs text-[var(--cermin-muted,#5c6b73)]">
                        Kunci: {q.correctKey} · {q.choices.length} pilihan
                        {q.promptImageKeys.length > 0
                          ? ` · ${q.promptImageKeys.length} gambar`
                          : ""}
                        {!q.isActive ? " · Nonaktif" : ""}
                        {open ? "" : " · ketuk untuk lihat jawaban"}
                      </span>
                    </span>
                  </button>
                  <div className="flex flex-wrap gap-2 sm:shrink-0">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      className="min-h-11"
                      disabled={pending}
                      onClick={() => openEdit(q)}
                    >
                      Edit
                    </Button>
                    {q.isActive ? (
                      <Button
                        type="button"
                        variant="destructive"
                        size="sm"
                        className="min-h-11"
                        disabled={pending}
                        onClick={() => onDeactivate(q.id)}
                      >
                        Nonaktifkan
                      </Button>
                    ) : null}
                  </div>
                </div>

                {open ? (
                  <ul
                    id={`answers-${q.id}`}
                    className="space-y-2 border-t border-[var(--cermin-border,#d9e2ec)] px-3 py-3 sm:px-4"
                  >
                    {q.choices.map((c) => {
                      const isCorrect = c.key === q.correctKey;
                      return (
                        <li
                          key={c.id}
                          className={`flex items-start gap-3 rounded-xl border px-3 py-2 ${
                            isCorrect
                              ? "border-[var(--cermin-accent,#3d7c6b)] bg-[var(--accent-soft,#e6f2ee)]"
                              : "border-[var(--cermin-border,#d9e2ec)] bg-[var(--bg,#f7f4ef)]/50"
                          }`}
                        >
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg bg-white text-sm font-bold text-[var(--cermin-accent,#3d7c6b)]">
                            {c.key}
                          </span>
                          <span className="min-w-0 flex-1">
                            {c.imageUrl ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={c.imageUrl}
                                alt=""
                                className="mb-1 max-h-20 rounded-lg object-contain"
                              />
                            ) : null}
                            <span className="block text-sm text-[var(--text,#1f2933)]">
                              {c.labelText || (
                                <span className="text-[var(--cermin-muted,#5c6b73)]">
                                  (tanpa teks)
                                </span>
                              )}
                            </span>
                            {isCorrect ? (
                              <span className="mt-0.5 block text-xs font-medium text-[var(--success,#2f6f4e)]">
                                Jawaban benar
                              </span>
                            ) : null}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}

      <Dialog
        open={modalOpen}
        onOpenChange={(open) => {
          if (!open) closeModal();
          else setModalOpen(true);
        }}
      >
        <DialogContent
          className="max-h-[90dvh] overflow-y-auto border border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)] sm:max-w-lg"
          showCloseButton
        >
          <DialogHeader>
            <DialogTitle className="text-[var(--text,#1f2933)]">
              {title}
            </DialogTitle>
            <DialogDescription className="text-[var(--cermin-muted,#5c6b73)]">
              {form.bank === "QUIZ"
                ? "Soal dipakai di fase Tes setelah domain. Pilihan A–D, teks dan/atau foto."
                : "Soal dipakai di Pretest dan Posttest."}
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={onSubmit} className="space-y-4">
            <label className="block space-y-1.5">
              <span className="text-sm font-medium text-[var(--text,#1f2933)]">
                Pertanyaan
              </span>
              <textarea
                value={form.prompt}
                onChange={(e) =>
                  setForm((f) => ({ ...f, prompt: e.target.value }))
                }
                rows={3}
                required
                className="w-full rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white px-3 py-2 text-sm text-[var(--text,#1f2933)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)]"
              />
            </label>

            <div className="space-y-2">
              <span className="text-sm font-medium text-[var(--text,#1f2933)]">
                Gambar soal (opsional, maks {ASSESSMENT_MAX_PROMPT_IMAGES})
              </span>
              {form.promptImageUrls.length > 0 ? (
                <ul className="flex flex-wrap gap-2">
                  {form.promptImageUrls.map((url, i) => (
                    <li
                      key={`${form.promptImageKeys[i]}-${i}`}
                      className="relative"
                    >
                      {url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={url}
                          alt=""
                          className="h-20 w-20 rounded-lg border border-[var(--cermin-border,#d9e2ec)] object-cover"
                        />
                      ) : (
                        <div className="flex h-20 w-20 items-center justify-center rounded-lg border border-[var(--cermin-border,#d9e2ec)] text-xs text-[var(--cermin-muted,#5c6b73)]">
                          Tersimpan
                        </div>
                      )}
                      <button
                        type="button"
                        className="absolute -right-1 -top-1 inline-flex size-7 items-center justify-center rounded-full bg-[var(--danger,#9b2c2c)] text-xs text-white"
                        onClick={() => removePromptImage(i)}
                        aria-label={`Hapus gambar ${i + 1}`}
                      >
                        ×
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}
              {form.promptImageKeys.length < ASSESSMENT_MAX_PROMPT_IMAGES ? (
                <input
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  disabled={pending || uploading === "prompt"}
                  onChange={(e) => {
                    void onUploadPrompt(e.target.files?.[0] ?? null);
                    e.target.value = "";
                  }}
                  className="block w-full text-sm text-[var(--cermin-muted,#5c6b73)]"
                />
              ) : null}
            </div>

            <fieldset className="space-y-3">
              <legend className="text-sm font-medium text-[var(--text,#1f2933)]">
                Pilihan jawaban ({form.choices.length} opsi)
              </legend>
              {form.choices.map((choice) => (
                <div
                  key={choice.key}
                  className="rounded-xl border border-[var(--cermin-border,#d9e2ec)] bg-white p-3"
                >
                  <div className="mb-2 flex flex-wrap items-center gap-3">
                    <span className="inline-flex size-9 items-center justify-center rounded-lg bg-[var(--accent-soft,#e6f2ee)] text-sm font-semibold text-[var(--cermin-accent,#3d7c6b)]">
                      {choice.key}
                    </span>
                    <label className="flex min-h-11 cursor-pointer items-center gap-2 text-sm text-[var(--text,#1f2933)]">
                      <input
                        type="radio"
                        name="assessment-correct"
                        checked={form.correctKey === choice.key}
                        onChange={() =>
                          setForm((f) => ({ ...f, correctKey: choice.key }))
                        }
                        className="size-4 accent-[var(--cermin-accent,#3d7c6b)]"
                      />
                      Jawaban benar
                    </label>
                    {form.choices.length > MCQ_MIN_CHOICES ? (
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        className="ml-auto min-h-11"
                        disabled={pending}
                        onClick={() => removeChoice(choice.key)}
                      >
                        Hapus
                      </Button>
                    ) : null}
                  </div>
                  <input
                    type="text"
                    value={choice.labelText}
                    placeholder={`Teks ${choice.key} (opsional jika ada gambar)`}
                    onChange={(e) => {
                      const value = e.target.value;
                      setForm((f) => ({
                        ...f,
                        choices: f.choices.map((c) =>
                          c.key === choice.key
                            ? { ...c, labelText: value }
                            : c,
                        ),
                      }));
                    }}
                    className="mb-2 min-h-11 w-full rounded-xl border border-[var(--cermin-border,#d9e2ec)] px-3 text-sm text-[var(--text,#1f2933)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)]"
                  />
                  {choice.imageUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={choice.imageUrl}
                      alt=""
                      className="mb-2 max-h-28 rounded-lg border border-[var(--cermin-border,#d9e2ec)] object-contain"
                    />
                  ) : choice.imageKey ? (
                    <p className="mb-2 text-xs text-[var(--cermin-muted,#5c6b73)]">
                      Gambar tersimpan
                    </p>
                  ) : null}
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    disabled={pending || uploading === choice.key}
                    onChange={(e) => {
                      void onUploadChoice(
                        choice.key,
                        e.target.files?.[0] ?? null,
                      );
                      e.target.value = "";
                    }}
                    className="block w-full text-sm text-[var(--cermin-muted,#5c6b73)]"
                  />
                </div>
              ))}
              {form.choices.length < choiceCap ? (
                <Button
                  type="button"
                  variant="outline"
                  className="min-h-11 w-full sm:w-auto"
                  disabled={pending}
                  onClick={addChoice}
                >
                  Tambah pilihan
                </Button>
              ) : null}
            </fieldset>

            {error ? (
              <p className="text-sm text-[var(--danger,#9b2c2c)]" role="alert">
                {error}
              </p>
            ) : null}

            <div className="flex flex-col gap-2 sm:flex-row sm:justify-end">
              <Button
                type="button"
                variant="outline"
                className="min-h-11"
                disabled={pending}
                onClick={closeModal}
              >
                Batal
              </Button>
              <Button type="submit" className="min-h-11" disabled={pending}>
                {pending
                  ? "Menyimpan…"
                  : editing
                    ? "Simpan perubahan"
                    : "Tambah soal"}
              </Button>
            </div>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}

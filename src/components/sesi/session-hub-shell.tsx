"use client";

import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { LogOut } from "lucide-react";
import {
  advanceSessionPhase,
  type SessionHubPayload,
} from "@/server/actions/sessions";
import { exitSessionFullscreen } from "@/lib/session-fullscreen";
import { canAdvanceSessionPhase } from "@/lib/session-phase";
import {
  listAssessmentQuestionsForSession,
  type AssessmentQuestionForSession,
} from "@/server/actions/assessments";
import { AssessmentPhase } from "@/components/sesi/assessment-phase";
import { DomainGrid } from "@/components/sesi/domain-grid";
import { SessionTimer } from "@/components/sesi/session-timer";
import { EvaluationPanel } from "@/components/belajar/evaluation-panel";
import { ObservationPanel } from "@/components/belajar/observation-panel";
import { Button } from "@/components/ui/button";

type AssessPhase = "PRETEST" | "QUIZ" | "POSTTEST";

type Props = {
  hub: SessionHubPayload;
  pretestQuestions: AssessmentQuestionForSession[];
  quizQuestions: AssessmentQuestionForSession[];
  posttestQuestions: AssessmentQuestionForSession[];
};

export function SessionHubShell({
  hub: hubProp,
  pretestQuestions: pretestInit,
  quizQuestions: quizInit,
  posttestQuestions: posttestInit,
}: Props) {
  const router = useRouter();
  const [hub, setHub] = useState(hubProp);
  const [phase, setPhase] = useState(hubProp.phase);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  const [assessLoading, setAssessLoading] = useState(false);
  const [pretestQuestions, setPretestQuestions] = useState(pretestInit);
  const [quizQuestions, setQuizQuestions] = useState(quizInit);
  const [posttestQuestions, setPosttestQuestions] = useState(posttestInit);
  const [loadedKinds, setLoadedKinds] = useState<Set<AssessPhase>>(() => {
    const s = new Set<AssessPhase>();
    // Fase aktif dari RSC sudah di-query (meski kosong).
    if (hubProp.phase === "PRETEST") s.add("PRETEST");
    if (hubProp.phase === "QUIZ") s.add("QUIZ");
    if (hubProp.phase === "POSTTEST") s.add("POSTTEST");
    return s;
  });
  const loadedKindsRef = useRef(loadedKinds);
  loadedKindsRef.current = loadedKinds;
  const phaseRef = useRef(phase);
  phaseRef.current = phase;
  const phaseAdvanceLockRef = useRef(false);
  const [assessProgress, setAssessProgress] = useState<{
    current: number;
    total: number;
  } | null>(null);

  useEffect(() => {
    setHub(hubProp);
    setPhase(hubProp.phase);
    phaseRef.current = hubProp.phase;
  }, [hubProp]);

  useEffect(() => {
    setPretestQuestions(pretestInit);
  }, [pretestInit]);
  useEffect(() => {
    setQuizQuestions(quizInit);
  }, [quizInit]);
  useEffect(() => {
    setPosttestQuestions(posttestInit);
  }, [posttestInit]);

  const activeQuestions =
    phase === "PRETEST"
      ? pretestQuestions
      : phase === "QUIZ"
        ? quizQuestions
        : phase === "POSTTEST"
          ? posttestQuestions
          : null;

  useEffect(() => {
    if (!activeQuestions || activeQuestions.length === 0) {
      setAssessProgress(null);
      return;
    }
    const total = activeQuestions.length;
    const firstUnanswered = activeQuestions.findIndex((q) => !q.selectedKey);
    const start = firstUnanswered >= 0 ? firstUnanswered + 1 : total;
    setAssessProgress((prev) => {
      if (prev && prev.total === total) return prev;
      return { current: start, total };
    });
  }, [activeQuestions, phase]);

  const assessTotal = activeQuestions?.length ?? 0;

  function leaveWithoutEnding() {
    void exitSessionFullscreen();
    router.push("/dashboard/sesi");
  }

  async function ensureQuestions(
    kind: AssessPhase,
    opts?: { quiet?: boolean },
  ) {
    if (loadedKindsRef.current.has(kind)) return;
    if (!opts?.quiet) setAssessLoading(true);
    try {
      const rows = await listAssessmentQuestionsForSession(hub.id, kind);
      if (kind === "PRETEST") setPretestQuestions(rows);
      else if (kind === "QUIZ") setQuizQuestions(rows);
      else setPosttestQuestions(rows);
      setLoadedKinds((prev) => {
        const next = new Set(prev).add(kind);
        loadedKindsRef.current = next;
        return next;
      });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : "Gagal memuat soal asesmen";
      setError(message);
      // Tandai loaded agar tidak stuck "Memuat soal…"; UI empty-bank tetap ada.
      setLoadedKinds((prev) => {
        const next = new Set(prev).add(kind);
        loadedKindsRef.current = next;
        return next;
      });
    } finally {
      if (!opts?.quiet) setAssessLoading(false);
    }
  }

  // Prefetch Posttest begitu masuk Tes (termasuk refresh di fase QUIZ).
  useEffect(() => {
    if (phase !== "QUIZ") return;
    if (loadedKindsRef.current.has("POSTTEST")) return;
    void ensureQuestions("POSTTEST", { quiet: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps -- once per QUIZ entry
  }, [phase]);

  function goPhase(next: "DOMAIN" | "QUIZ" | "POSTTEST" | "NOTES" | "DONE") {
    const prev = phaseRef.current;
    if (phaseAdvanceLockRef.current) return;
    if (!canAdvanceSessionPhase(prev, next)) {
      setError("Transisi fase tidak diizinkan");
      return;
    }

    setError(null);
    phaseAdvanceLockRef.current = true;
    setPhase(next);
    phaseRef.current = next;
    startTransition(async () => {
      try {
        const result = await advanceSessionPhase({
          sessionId: hub.id,
          phase: next,
        });
        if (!result.ok) {
          setPhase(prev);
          phaseRef.current = prev;
          setError(result.error);
          return;
        }

        setPhase(result.data.phase);
        phaseRef.current = result.data.phase;
        setHub((h) => ({
          ...h,
          phase: result.data.phase,
          domains: result.data.domains,
          allDomainsComplete: result.data.allDomainsComplete,
        }));

        if (next === "DONE") {
          void exitSessionFullscreen();
          router.push("/dashboard/sesi");
          return;
        }

        // Server dulu, baru bank soal — hindari Posttest kosong/skip.
        if (next === "QUIZ") {
          await ensureQuestions("QUIZ");
          void ensureQuestions("POSTTEST", { quiet: true });
        } else if (next === "POSTTEST") {
          await ensureQuestions("POSTTEST");
        }
      } finally {
        phaseAdvanceLockRef.current = false;
      }
    });
  }

  const assessCountLabel =
    assessTotal > 0
      ? ` ${assessProgress?.current ?? 1}/${assessTotal}`
      : "";

  const headerCenter =
    phase === "PRETEST" || phase === "QUIZ" || phase === "POSTTEST" ? (
      <div className="text-center">
        <p className="whitespace-nowrap text-lg font-semibold text-[var(--text,#1f2933)] sm:text-xl md:text-2xl">
          {phase === "PRETEST"
            ? "Pretest"
            : phase === "POSTTEST"
              ? "Posttest"
              : "Tes"}
          {assessCountLabel}
        </p>
      </div>
    ) : phase === "DOMAIN" ? (
      <div className="text-center">
        <p className="text-lg font-semibold text-[var(--text,#1f2933)] sm:text-xl">
          Domain
        </p>
        <p className="mt-0.5 text-[11px] leading-tight text-[var(--cermin-muted,#5c6b73)] sm:text-xs">
          Selesaikan berurutan
        </p>
      </div>
    ) : phase === "NOTES" ? (
      <div className="text-center">
        <p className="text-lg font-semibold text-[var(--text,#1f2933)] sm:text-xl">
          Catatan
        </p>
      </div>
    ) : (
      <div className="text-center">
        <p className="text-lg font-semibold text-[var(--text,#1f2933)] sm:text-xl">
          Selesai
        </p>
      </div>
    );

  const assessKindReady =
    phase === "PRETEST" || phase === "QUIZ" || phase === "POSTTEST"
      ? loadedKinds.has(phase) && !assessLoading
      : false;

  return (
    <div className="flex h-dvh min-h-dvh w-full flex-col overflow-hidden">
      <header className="grid w-full shrink-0 grid-cols-3 items-center gap-2 border-b border-[var(--cermin-border,#d9e2ec)] bg-[var(--surface,#ffffff)]/90 px-3 py-3 backdrop-blur-sm sm:gap-3 sm:px-6 md:px-8">
        <div className="min-w-0 justify-self-start">
          <p className="truncate text-sm font-semibold text-[var(--text,#1f2933)]">
            {hub.student.initials}
          </p>
        </div>
        <div className="min-w-0 justify-self-center px-1">{headerCenter}</div>
        <div className="flex items-center justify-end gap-2 sm:gap-3">
          <SessionTimer startedAt={hub.startedAt} />
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="size-11 shrink-0"
            aria-label="Keluar"
            title="Keluar"
            onClick={leaveWithoutEnding}
          >
            <LogOut className="size-5" aria-hidden />
          </Button>
        </div>
      </header>

      <main className="flex min-h-0 flex-1 flex-col overflow-y-auto">
        {error ? (
          <p
            className="px-4 pt-4 text-center text-sm text-[var(--danger,#9b2c2c)] sm:px-6 md:px-8"
            role="alert"
          >
            {error}
          </p>
        ) : null}

        {phase === "PRETEST" || phase === "QUIZ" || phase === "POSTTEST" ? (
          !assessKindReady ? (
            <p
              className="px-4 py-12 text-center text-sm text-[var(--cermin-muted,#5c6b73)]"
              role="status"
            >
              Memuat soal…
            </p>
          ) : phase === "PRETEST" ? (
            <AssessmentPhase
              key="PRETEST"
              sessionId={hub.id}
              kind="PRETEST"
              questions={pretestQuestions}
              completeLabel="Lanjut ke Domain"
              onProgress={setAssessProgress}
              onComplete={() => goPhase("DOMAIN")}
            />
          ) : phase === "QUIZ" ? (
            <AssessmentPhase
              key="QUIZ"
              sessionId={hub.id}
              kind="QUIZ"
              questions={quizQuestions}
              completeLabel="Lanjut ke Posttest"
              onProgress={setAssessProgress}
              onComplete={() => goPhase("POSTTEST")}
            />
          ) : (
            <AssessmentPhase
              key="POSTTEST"
              sessionId={hub.id}
              kind="POSTTEST"
              questions={posttestQuestions}
              completeLabel="Lanjut ke catatan"
              onProgress={setAssessProgress}
              onComplete={() => goPhase("NOTES")}
            />
          )
        ) : null}

        {phase === "DOMAIN" ? (
          <DomainGrid
            sessionId={hub.id}
            domains={hub.domains}
            allComplete={hub.allDomainsComplete}
            onGoQuiz={() => goPhase("QUIZ")}
          />
        ) : null}

        {phase === "NOTES" ? (
          <div className="mx-auto w-full max-w-3xl px-4 py-6 sm:px-6 md:px-8">
            <h2 className="text-xl font-semibold text-[var(--text,#1f2933)]">
              Catatan terapis
            </h2>
            <p className="mt-1 text-sm text-[var(--cermin-muted,#5c6b73)]">
              Tulis observasi setelah Posttest, lalu akhiri sesi.
            </p>
            <ObservationPanel
              sessionId={hub.id}
              studentId={hub.student.id}
              studentName={hub.student.initials}
              observations={hub.observations}
            />
            <EvaluationPanel
              sessionId={hub.id}
              studentId={hub.student.id}
              studentName={hub.student.initials}
            />
            <div className="mt-6 flex justify-end">
              <Button
                type="button"
                className="min-h-11"
                disabled={pending}
                onClick={() => goPhase("DONE")}
              >
                {pending ? "Menyimpan…" : "Selesai sesi"}
              </Button>
            </div>
          </div>
        ) : null}

        {phase === "DONE" ? (
          <div className="px-4 py-12 text-center sm:px-6 md:px-8">
            <p className="text-base text-[var(--cermin-muted,#5c6b73)]">
              Sesi sudah selesai.
            </p>
            <Button
              type="button"
              className="mt-4 min-h-11"
              onClick={() => router.push("/dashboard/sesi")}
            >
              Kembali ke daftar sesi
            </Button>
          </div>
        ) : null}

        {pending ? (
          <p className="sr-only" role="status">
            Menyimpan…
          </p>
        ) : null}
      </main>
    </div>
  );
}

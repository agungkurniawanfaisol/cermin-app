import { Suspense } from "react";
import { PageLoading } from "@/components/ui/page-loading";
import { ClientRedirect } from "@/components/ui/client-redirect";
import { SessionHubShell } from "@/components/sesi/session-hub-shell";
import { listAssessmentQuestionsForSession } from "@/server/actions/assessments";
import { getSessionHub } from "@/server/actions/sessions";
import { AuthzError } from "@/server/policies/access";

async function JalankanContent({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { sessionId } = await params;
  const sp = await searchParams;
  const hubKey = typeof sp.v === "string" ? sp.v : "hub";

  let hub;
  try {
    hub = await getSessionHub(sessionId);
  } catch (error) {
    if (error instanceof AuthzError) {
      if (error.status === 401) {
        return <ClientRedirect href="/login" message="Mengalihkan ke login…" />;
      }
      return (
        <ClientRedirect href="/dashboard/sesi" message="Mengalihkan ke Sesi…" />
      );
    }
    throw error;
  }

  if (hub.endedAt || hub.phase === "DONE") {
    return (
      <ClientRedirect href="/dashboard/sesi" message="Sesi sudah selesai…" />
    );
  }

  // Hanya load bank yang dipakai fase aktif (hindari signed URL QUIZ+POSTTEST di DOMAIN).
  const [pretestQuestions, posttestQuestions] = await Promise.all([
    hub.phase === "PRETEST"
      ? listAssessmentQuestionsForSession(sessionId, "PRETEST")
      : Promise.resolve([]),
    hub.phase === "POSTTEST"
      ? listAssessmentQuestionsForSession(sessionId, "POSTTEST")
      : Promise.resolve([]),
  ]);

  return (
    <SessionHubShell
      key={hubKey}
      hub={hub}
      pretestQuestions={pretestQuestions}
      posttestQuestions={posttestQuestions}
    />
  );
}

export default function JalankanSesiPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={<PageLoading message="Memuat sesi…" variant="belajar" />}
    >
      <JalankanContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

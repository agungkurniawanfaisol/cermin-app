import { Suspense } from "react";
import { PageLoading } from "@/components/ui/page-loading";
import { ClientRedirect } from "@/components/ui/client-redirect";
import { SessionReader } from "@/components/belajar/session-reader";
import { AuthzError } from "@/server/policies/access";
import { getSessionForReader } from "@/server/actions/sessions";

async function BelajarSessionContent({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const { sessionId } = await params;
  const sp = await searchParams;
  const fromRaw = sp.from;
  const fromHub =
    fromRaw === "hub" || (Array.isArray(fromRaw) && fromRaw[0] === "hub");

  let session;
  try {
    session = await getSessionForReader(sessionId);
  } catch (error) {
    // Jangan redirect()/notFound() di sini — abort RSC memicu bug
    // Performance.measure negative timestamp di next dev (Turbopack).
    if (error instanceof AuthzError) {
      if (error.status === 401) {
        return <ClientRedirect href="/login" message="Mengalihkan ke login…" />;
      }
      if (error.status === 404) {
        return (
          <ClientRedirect href="/dashboard/sesi" message="Sesi tidak ditemukan…" />
        );
      }
      return (
        <ClientRedirect href="/dashboard/sesi" message="Mengalihkan ke Sesi…" />
      );
    }
    throw error;
  }

  const hubMode = fromHub || session.phase === "DOMAIN";

  return (
    <SessionReader
      key={`${session.currentCategoryId ?? "none"}-${session.story.id}`}
      session={session}
      hubMode={hubMode}
    />
  );
}

export default function BelajarSessionPage({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <Suspense
      fallback={
        <PageLoading message="Memuat cerita…" variant="belajar" />
      }
    >
      <BelajarSessionContent params={params} searchParams={searchParams} />
    </Suspense>
  );
}

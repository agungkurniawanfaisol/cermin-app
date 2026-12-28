import { Suspense } from "react";
import { connection } from "next/server";
import Link from "next/link";
import { PageLoading } from "@/components/ui/page-loading";
import { ClientRedirect } from "@/components/ui/client-redirect";
import { SessionReader } from "@/components/belajar/session-reader";
import { AuthzError } from "@/server/policies/access";
import { enterDomain, getSessionForReader } from "@/server/actions/sessions";

async function BelajarSessionContent({
  params,
  searchParams,
}: {
  params: Promise<{ sessionId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  await connection();
  const { sessionId } = await params;
  const sp = await searchParams;
  const fromRaw = sp.from;
  const fromHub =
    fromRaw === "hub" || (Array.isArray(fromRaw) && fromRaw[0] === "hub");
  const storyRaw = sp.story;
  const requestedStory =
    typeof storyRaw === "string"
      ? storyRaw
      : Array.isArray(storyRaw)
        ? storyRaw[0]
        : undefined;

  if (requestedStory) {
    const opened = await enterDomain({
      sessionId,
      storyId: requestedStory,
    });
    if (!opened.ok) {
      return (
        <main className="mx-auto flex min-h-dvh w-full max-w-lg flex-col items-center justify-center gap-4 px-4">
          <p className="text-center text-lg text-[var(--text,#1f2933)]">
            {opened.error}
          </p>
          <Link
            href={`/sesi/jalankan/${sessionId}`}
            className="inline-flex min-h-11 items-center justify-center rounded-xl bg-[var(--accent,#3d7c6b)] px-5 text-base text-white"
          >
            Kembali ke daftar cerita
          </Link>
        </main>
      );
    }
  }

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

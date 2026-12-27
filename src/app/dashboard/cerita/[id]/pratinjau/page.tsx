import Link from "next/link";
import { MediaKind } from "@prisma/client";
import { listStoryEvaluationPreview } from "@/server/actions/assessments";
import { getStoryDetail } from "@/server/actions/stories";
import { ClientRedirect } from "@/components/ui/client-redirect";
import { AuthzError } from "@/server/policies/access";
import { prisma } from "@/lib/db";
import { signMediaUrls } from "@/lib/sign-media-urls";
import { StoryPreviewPanel } from "../story-preview-panel";

export const instant = false;

export default async function CeritaPratinjauPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;

  let detail: Awaited<ReturnType<typeof getStoryDetail>>;
  let evaluations: Awaited<ReturnType<typeof listStoryEvaluationPreview>>;
  try {
    [detail, evaluations] = await Promise.all([
      getStoryDetail(id),
      listStoryEvaluationPreview(id),
    ]);
  } catch (error) {
    if (error instanceof AuthzError) {
      return (
        <ClientRedirect
          href="/dashboard/cerita"
          message={
            error.status === 404
              ? "Cerita tidak ditemukan…"
              : "Mengalihkan ke Cerita…"
          }
          variant="page"
        />
      );
    }
    throw error;
  }

  const imageIds = detail.pages.flatMap((page) =>
    page.media
      .filter((media) => media.kind === MediaKind.IMAGE && media.studentId == null)
      .map((media) => media.id),
  );
  const imageRows =
    imageIds.length === 0
      ? []
      : await prisma.mediaAsset.findMany({
          where: { id: { in: imageIds } },
          select: { id: true, storageKey: true, storageBucket: true },
        });
  const imageUrls = await signMediaUrls(imageRows);

  const pages = detail.pages.map((p) => ({
    id: p.id,
    sortOrder: p.sortOrder,
    title: p.title,
    bodyText: p.bodyText,
    media: p.media.map((m) => ({
      id: m.id,
      kind: m.kind,
      altText: m.altText,
      sortOrder: m.sortOrder,
      studentId: m.studentId,
      url: imageUrls.get(m.id) ?? null,
    })),
  }));

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-4 px-4 py-6 sm:px-6 sm:py-8">
      <Link
        href="/dashboard/cerita"
        className="inline-flex min-h-11 items-center text-sm text-[var(--cermin-accent,#3d7c6b)] hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus,#0b6e4f)] focus-visible:ring-offset-2"
      >
        ← Kembali ke daftar cerita
      </Link>
      <h1 className="text-2xl font-semibold text-[var(--text,#1f2933)] sm:text-3xl">
        {detail.title}
      </h1>
      <StoryPreviewPanel
        title={detail.title}
        pages={pages}
        evaluations={evaluations.map((q) => ({
          id: q.id,
          prompt: q.prompt,
          promptImageUrls: q.promptImageUrls,
          correctKey: q.correctKey,
          choices: q.choices.map((c) => ({
            key: c.key,
            labelText: c.labelText,
            imageUrl: c.imageUrl,
          })),
        }))}
      />
    </main>
  );
}

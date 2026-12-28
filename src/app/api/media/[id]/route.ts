import { NextRequest, NextResponse } from "next/server";
import { signMediaUrls } from "@/lib/sign-media-urls";
import { STORY_IMAGE_DISPLAY } from "@/lib/story-image";
import {
  AuthzError,
  loadMediaForSignedUrl,
  requireSession,
} from "@/server/policies/access";
import { mediaIdSchema } from "@/server/validations/media";

const SIGNED_TTL_SECONDS = 120;

/**
 * Authz-gated signed URL for private bucket `cermin-media`
 * (bucket must stay non-public — docs/ROADMAP.md §3.4).
 *
 * Default: JSON `{ url }`. Pass `?redirect=1` to redirect to the signed URL.
 */
export async function GET(
  request: NextRequest,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const user = await requireSession();
    const { id: rawId } = await context.params;
    const parsed = mediaIdSchema.safeParse({ id: rawId });
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message ?? "ID media tidak valid" },
        { status: 400 },
      );
    }

    const media = await loadMediaForSignedUrl(user, parsed.data.id);
    const display =
      request.nextUrl.searchParams.get("w") === String(STORY_IMAGE_DISPLAY.width)
        ? STORY_IMAGE_DISPLAY
        : undefined;
    const signed = await signMediaUrls(
      [
        {
          id: media.id,
          storageKey: media.storageKey,
          storageBucket: media.storageBucket,
        },
      ],
      SIGNED_TTL_SECONDS,
      display,
    );
    const signedUrl = signed.get(media.id);
    if (!signedUrl) {
      return NextResponse.json(
        { error: "Gagal membuat URL media" },
        { status: 500 },
      );
    }

    if (request.nextUrl.searchParams.get("redirect") === "1") {
      return NextResponse.redirect(signedUrl);
    }

    return NextResponse.json(
      { url: signedUrl },
      {
        headers: {
          "Cache-Control": "private, max-age=120, stale-while-revalidate=60",
        },
      },
    );
  } catch (error) {
    if (error instanceof AuthzError) {
      return NextResponse.json(
        { error: error.message },
        { status: error.status },
      );
    }
    return NextResponse.json({ error: "Gagal memuat media" }, { status: 500 });
  }
}

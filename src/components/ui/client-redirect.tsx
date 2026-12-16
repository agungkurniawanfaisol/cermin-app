"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { PageLoading } from "@/components/ui/page-loading";

/** Redirect di klien — hindari abort RSC yang memicu bug Performance.measure di next dev. */
export function ClientRedirect({
  href,
  message = "Mengalihkan…",
  variant = "belajar",
}: {
  href: string;
  message?: string;
  variant?: "page" | "belajar" | "inline";
}) {
  const router = useRouter();

  useEffect(() => {
    router.replace(href);
  }, [href, router]);

  return <PageLoading message={message} variant={variant} />;
}

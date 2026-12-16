"use client";

import { useEffect } from "react";
import type { UiSkin } from "@prisma/client";
import { applyUiSkinDom } from "@/lib/ui-skin-client";

/** Sync html data-theme + cookie from server preference (belajar / sesi). */
export function ThemeApply({ uiSkin }: { uiSkin: UiSkin }) {
  useEffect(() => {
    applyUiSkinDom(uiSkin);
  }, [uiSkin]);
  return null;
}

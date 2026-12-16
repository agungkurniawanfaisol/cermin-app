"use client";

import {
  UI_SKIN_COOKIE,
  uiSkinToDom,
  type UiSkinDb,
  type UiSkinDom,
} from "@/lib/ui-skin";

export function applyUiSkinDom(skin: UiSkinDb | UiSkinDom): void {
  const dom: UiSkinDom =
    skin === "xp" || skin === "cermin" ? skin : uiSkinToDom(skin);
  document.documentElement.dataset.theme = dom;
  document.cookie = `${UI_SKIN_COOKIE}=${dom}; path=/; max-age=${60 * 60 * 24 * 365}; samesite=lax`;
}

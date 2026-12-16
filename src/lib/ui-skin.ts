export type UiSkinDom = "cermin" | "xp";
export type UiSkinDb = "CERMIN" | "XP";

export const UI_SKIN_COOKIE = "cermin-ui-skin";

export function uiSkinToDom(skin: UiSkinDb): UiSkinDom {
  return skin === "XP" ? "xp" : "cermin";
}

export function uiSkinFromDom(value: string | undefined | null): UiSkinDom {
  return value === "xp" ? "xp" : "cermin";
}

export function uiSkinFromDb(value: string | undefined | null): UiSkinDb {
  return value === "XP" ? "XP" : "CERMIN";
}

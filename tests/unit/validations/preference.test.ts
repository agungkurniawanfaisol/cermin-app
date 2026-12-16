import { describe, expect, it } from "vitest";
import { updatePreferenceSchema } from "@/server/validations/preference";

describe("updatePreferenceSchema", () => {
  it("accepts valid preference", () => {
    const result = updatePreferenceSchema.safeParse({
      textSize: "MD",
      audioEnabled: true,
      uiSkin: "CERMIN",
    });
    expect(result.success).toBe(true);
  });

  it("accepts XP skin", () => {
    const result = updatePreferenceSchema.safeParse({
      textSize: "LG",
      audioEnabled: false,
      uiSkin: "XP",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid textSize", () => {
    const result = updatePreferenceSchema.safeParse({
      textSize: "HUGE",
      audioEnabled: false,
      uiSkin: "CERMIN",
    });
    expect(result.success).toBe(false);
  });

  it("rejects non-boolean audioEnabled", () => {
    const result = updatePreferenceSchema.safeParse({
      textSize: "LG",
      audioEnabled: "yes",
      uiSkin: "CERMIN",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid uiSkin", () => {
    const result = updatePreferenceSchema.safeParse({
      textSize: "MD",
      audioEnabled: true,
      uiSkin: "DARK",
    });
    expect(result.success).toBe(false);
  });

  it("rejects missing uiSkin", () => {
    const result = updatePreferenceSchema.safeParse({
      textSize: "MD",
      audioEnabled: true,
    });
    expect(result.success).toBe(false);
  });
});

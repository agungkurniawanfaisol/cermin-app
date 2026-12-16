import { describe, expect, it } from "vitest";
import { isSessionFullscreen } from "@/lib/session-fullscreen";

describe("session-fullscreen", () => {
  it("isSessionFullscreen false without document fullscreen", () => {
    expect(isSessionFullscreen()).toBe(false);
  });
});

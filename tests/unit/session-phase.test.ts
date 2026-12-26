import { describe, expect, it } from "vitest";
import { canAdvanceSessionPhase } from "@/lib/session-phase";

describe("canAdvanceSessionPhase", () => {
  it("allows DOMAIN → QUIZ → POSTTEST → NOTES → DONE", () => {
    expect(canAdvanceSessionPhase("DOMAIN", "QUIZ")).toBe(true);
    expect(canAdvanceSessionPhase("QUIZ", "POSTTEST")).toBe(true);
    expect(canAdvanceSessionPhase("POSTTEST", "NOTES")).toBe(true);
    expect(canAdvanceSessionPhase("NOTES", "DONE")).toBe(true);
  });

  it("allows DOMAIN → POSTTEST (evaluasi ada di tiap cerita)", () => {
    expect(canAdvanceSessionPhase("DOMAIN", "POSTTEST")).toBe(true);
  });

  it("rejects skip QUIZ → NOTES", () => {
    expect(canAdvanceSessionPhase("QUIZ", "NOTES")).toBe(false);
  });

  it("allows same phase (idempotent)", () => {
    expect(canAdvanceSessionPhase("QUIZ", "QUIZ")).toBe(true);
  });
});

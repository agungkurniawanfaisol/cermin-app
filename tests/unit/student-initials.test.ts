import { describe, expect, it } from "vitest";
import { studentInitialsSchema } from "@/server/validations/student";

describe("studentInitialsSchema", () => {
  it("normalizes to uppercase", () => {
    expect(studentInitialsSchema.parse("as")).toBe("AS");
    expect(studentInitialsSchema.parse("m-01")).toBe("M-01");
  });

  it("rejects too short or invalid chars", () => {
    expect(studentInitialsSchema.safeParse("A").success).toBe(false);
    expect(studentInitialsSchema.safeParse("A B").success).toBe(false);
    expect(studentInitialsSchema.safeParse("AS!").success).toBe(false);
    expect(studentInitialsSchema.safeParse("").success).toBe(false);
  });

  it("rejects longer than 12", () => {
    expect(studentInitialsSchema.safeParse("ABCDEFGHIJKLM").success).toBe(
      false,
    );
  });

  it("accepts valid codes", () => {
    expect(studentInitialsSchema.parse("AS")).toBe("AS");
    expect(studentInitialsSchema.parse("M-01")).toBe("M-01");
    expect(studentInitialsSchema.parse("12AB")).toBe("12AB");
  });
});

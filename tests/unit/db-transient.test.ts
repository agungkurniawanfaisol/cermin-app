import { describe, expect, it } from "vitest";
import { isTransientDbError } from "@/lib/db";

describe("isTransientDbError", () => {
  it("mengenali timeout jaringan Prisma", () => {
    expect(isTransientDbError({ code: "ETIMEDOUT", message: "timeout" })).toBe(
      true,
    );
    expect(isTransientDbError({ code: "P1001" })).toBe(true);
  });

  it("bukan error skema atau validasi", () => {
    expect(
      isTransientDbError({
        message: "Failed to get session",
        body: { code: "FAILED_TO_GET_SESSION" },
      }),
    ).toBe(true);
    expect(isTransientDbError({ code: "P2025", message: "not found" })).toBe(
      false,
    );
    expect(isTransientDbError(null)).toBe(false);
  });
});

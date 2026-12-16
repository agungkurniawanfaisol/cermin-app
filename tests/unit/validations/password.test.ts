import { describe, expect, it } from "vitest";
import { changePasswordSchema } from "@/server/validations/password";

describe("changePasswordSchema", () => {
  it("accepts valid change", () => {
    const parsed = changePasswordSchema.safeParse({
      currentPassword: "lama1234",
      newPassword: "baru1234",
      confirmPassword: "baru1234",
    });
    expect(parsed.success).toBe(true);
  });

  it("rejects mismatch confirm", () => {
    const parsed = changePasswordSchema.safeParse({
      currentPassword: "lama1234",
      newPassword: "baru1234",
      confirmPassword: "beda1234",
    });
    expect(parsed.success).toBe(false);
  });

  it("rejects same as current", () => {
    const parsed = changePasswordSchema.safeParse({
      currentPassword: "sama1234",
      newPassword: "sama1234",
      confirmPassword: "sama1234",
    });
    expect(parsed.success).toBe(false);
  });
});

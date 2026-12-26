import { describe, expect, it } from "vitest";
import { sessionStartStatus } from "@/lib/session-start-status";

describe("sessionStartStatus", () => {
  it("pretest terbuka bukan berjalan", () => {
    expect(
      sessionStartStatus({ endedAt: null, phase: "PRETEST" }),
    ).toBe("pretest");
  });

  it("fase cerita tetap berjalan", () => {
    expect(
      sessionStartStatus({ endedAt: null, phase: "DOMAIN" }),
    ).toBe("open");
  });

  it("sesi selesai menang atas fase", () => {
    expect(
      sessionStartStatus({ endedAt: new Date(), phase: "PRETEST" }),
    ).toBe("done");
  });
});

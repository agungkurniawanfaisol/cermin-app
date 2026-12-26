import { describe, expect, it } from "vitest";
import {
  ageYearsFromDob,
  dateOfBirthFromAgeYears,
  formatAgeId,
  formatDateId,
  formatDateTimeId,
} from "@/lib/format-date";

describe("format-date", () => {
  it("formats fixed instant in Asia/Jakarta", () => {
    const instant = new Date("2026-10-15T10:00:00.000Z");
    expect(formatDateId(instant)).toMatch(/2026/);
    expect(formatDateTimeId(instant)).toMatch(/2026/);
  });

  it("formatAgeId returns dash for empty", () => {
    expect(formatAgeId(null)).toBe("—");
    expect(formatAgeId(undefined)).toBe("—");
    expect(formatAgeId("")).toBe("—");
  });

  it("formatAgeId computes years and months", () => {
    const now = new Date("2026-12-25T03:00:00.000Z");
    expect(formatAgeId("2019-09-25", now)).toBe("7 tahun 3 bulan");
    expect(formatAgeId("2019-12-25", now)).toBe("7 tahun");
  });

  it("ageYearsFromDob and dateOfBirthFromAgeYears round-trip years", () => {
    const now = new Date("2026-12-25T03:00:00.000Z");
    expect(ageYearsFromDob("2019-12-25", now)).toBe(7);
    expect(dateOfBirthFromAgeYears(7, now)).toBe("2019-12-25");
  });
});

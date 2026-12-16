import { describe, expect, it } from "vitest";
import { applyDomainLocks } from "@/lib/domain-locks";

describe("applyDomainLocks", () => {
  it("opens first incomplete domain only", () => {
    const result = applyDomainLocks([
      { id: "a", completed: false },
      { id: "b", completed: false },
      { id: "c", completed: false },
    ]);
    expect(result.map((d) => d.locked)).toEqual([false, true, true]);
  });

  it("unlocks next after previous completed", () => {
    const result = applyDomainLocks([
      { id: "a", completed: true },
      { id: "b", completed: false },
      { id: "c", completed: false },
    ]);
    expect(result.map((d) => d.locked)).toEqual([false, false, true]);
  });

  it("keeps completed domains unlocked for revisit", () => {
    const result = applyDomainLocks([
      { id: "a", completed: true },
      { id: "b", completed: true },
      { id: "c", completed: false },
    ]);
    expect(result.map((d) => d.locked)).toEqual([false, false, false]);
  });

  it("locks nothing when all complete", () => {
    const result = applyDomainLocks([
      { id: "a", completed: true },
      { id: "b", completed: true },
    ]);
    expect(result.every((d) => !d.locked)).toBe(true);
  });
});

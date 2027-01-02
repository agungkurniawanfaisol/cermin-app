import { describe, expect, it } from "vitest";
import { ANSWER_FEEDBACK_PHRASE } from "@/lib/ui-sounds";

describe("kalimat umpan balik evaluasi", () => {
  it("mengucapkan jawaban benar dan salah", () => {
    expect(ANSWER_FEEDBACK_PHRASE.correct).toBe("Jawaban Anda Benar");
    expect(ANSWER_FEEDBACK_PHRASE.incorrect).toBe("Jawaban Anda Salah");
  });
});

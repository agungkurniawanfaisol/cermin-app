export type StudentSessionStartStatus = "idle" | "pretest" | "open" | "done";

/** Kartu Mulai: Pretest beda dari sesi yang sudah masuk cerita. */
export function sessionStartStatus(row: {
  endedAt: Date | null;
  phase: string;
} | null): StudentSessionStartStatus {
  if (!row) return "idle";
  if (row.endedAt) return "done";
  if (row.phase === "PRETEST") return "pretest";
  return "open";
}

import { describe, expect, it } from "vitest";
import {
  archiveStudentSchema,
  assignTherapistSchema,
  createStudentSchema,
  linkParentSchema,
  updateStudentSchema,
} from "@/server/validations/student";

describe("createStudentSchema", () => {
  it("requires initials and displayName", () => {
    const noInitials = createStudentSchema.safeParse({ displayName: "Alya" });
    expect(noInitials.success).toBe(false);

    const emptyName = createStudentSchema.safeParse({
      initials: "ALY",
      displayName: "",
    });
    expect(emptyName.success).toBe(false);
    if (!emptyName.success) {
      expect(emptyName.error.issues[0]?.message).toBe("Nama panggilan wajib");
    }
  });

  it("accepts initials + displayName", () => {
    const result = createStudentSchema.safeParse({
      initials: "aly",
      displayName: "Alya",
    });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.initials).toBe("ALY");
    }
  });

  it("accepts optional ISO date and notes", () => {
    const result = createStudentSchema.safeParse({
      initials: "ALY",
      displayName: "Alya",
      dateOfBirth: "2018-05-12",
      adminNotes: "Catatan singkat",
    });
    expect(result.success).toBe(true);
  });

  it("rejects adminNotes over 2000 chars", () => {
    const result = createStudentSchema.safeParse({
      initials: "ALY",
      displayName: "Alya",
      adminNotes: "x".repeat(2001),
    });
    expect(result.success).toBe(false);
  });

  it("accepts optional parentId and relationLabel", () => {
    const result = createStudentSchema.safeParse({
      initials: "ALY",
      displayName: "Alya",
      parentId: "6ba7b811-9dad-11d1-80b4-00c04fd430c8",
      relationLabel: "Ibu",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid parentId", () => {
    const result = createStudentSchema.safeParse({
      initials: "ALY",
      displayName: "Alya",
      parentId: "bukan-uuid",
    });
    expect(result.success).toBe(false);
  });
});

describe("updateStudentSchema", () => {
  it("requires uuid id", () => {
    const result = updateStudentSchema.safeParse({
      id: "not-uuid",
      initials: "ALY",
      displayName: "Alya",
    });
    expect(result.success).toBe(false);
  });
});

const STUDENT_ID = "550e8400-e29b-41d4-a716-446655440000";
const THERAPIST_ID = "6ba7b810-9dad-11d1-80b4-00c04fd430c8";
const PARENT_ID = "6ba7b811-9dad-11d1-80b4-00c04fd430c8";

describe("assignTherapistSchema", () => {
  it("requires student and therapist uuids", () => {
    const ok = assignTherapistSchema.safeParse({
      studentId: STUDENT_ID,
      therapistId: THERAPIST_ID,
    });
    expect(ok.success).toBe(true);

    const bad = assignTherapistSchema.safeParse({
      studentId: "x",
      therapistId: "y",
    });
    expect(bad.success).toBe(false);
  });
});

describe("linkParentSchema", () => {
  it("accepts optional relationLabel", () => {
    const result = linkParentSchema.safeParse({
      studentId: STUDENT_ID,
      parentId: PARENT_ID,
      relationLabel: "Ibu",
    });
    expect(result.success).toBe(true);
  });
});

describe("archiveStudentSchema", () => {
  it("requires reason min 10 chars", () => {
    const short = archiveStudentSchema.safeParse({
      studentId: STUDENT_ID,
      reason: "pendek",
    });
    expect(short.success).toBe(false);

    const ok = archiveStudentSchema.safeParse({
      studentId: STUDENT_ID,
      reason: "Keluarga pindah klinik lain",
    });
    expect(ok.success).toBe(true);
  });

  it("rejects reason over 500 chars", () => {
    const result = archiveStudentSchema.safeParse({
      studentId: STUDENT_ID,
      reason: "x".repeat(501),
    });
    expect(result.success).toBe(false);
  });
});

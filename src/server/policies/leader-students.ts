import { StudentStatus } from "@prisma/client";
import { prisma } from "@/lib/db";
import type { PolicyUser } from "@/server/policies/access";

export async function activeStudentIdsForLeader(
  user: PolicyUser,
): Promise<string[]> {
  if (user.role === "TERAPIS") {
    const rows = await prisma.therapistAssignment.findMany({
      where: { therapistId: user.id, endedAt: null },
      select: { studentId: true },
    });
    const ids = rows.map((row) => row.studentId);
    if (ids.length === 0) return [];
    const students = await prisma.student.findMany({
      where: { id: { in: ids }, status: StudentStatus.ACTIVE },
      select: { id: true },
    });
    return students.map((student) => student.id);
  }
  if (user.role === "ORANG_TUA") {
    const rows = await prisma.parentLink.findMany({
      where: { parentId: user.id, isActive: true },
      select: { studentId: true },
    });
    const ids = rows.map((row) => row.studentId);
    if (ids.length === 0) return [];
    const students = await prisma.student.findMany({
      where: { id: { in: ids }, status: StudentStatus.ACTIVE },
      select: { id: true },
    });
    return students.map((student) => student.id);
  }
  if (user.role !== "ADMIN") return [];
  const students = await prisma.student.findMany({
    where: { status: StudentStatus.ACTIVE },
    select: { id: true },
  });
  return students.map((student) => student.id);
}

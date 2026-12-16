"use server";

import { headers } from "next/headers";
import { auth } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { checkRateLimit, RATE_LIMIT_MESSAGE } from "@/lib/rate-limit";
import { getRequestIp } from "@/lib/request-ip";
import { requireSession } from "@/server/policies/access";
import {
  changePasswordSchema,
  type ChangePasswordInput,
} from "@/server/validations/password";

export type ActionOk = { ok: true };
export type ActionErr = { ok: false; error: string };
export type ActionResult = ActionOk | ActionErr;

/** Ganti kata sandi akun sendiri (Better Auth /change-password). */
export async function changeMyPassword(
  input: ChangePasswordInput,
): Promise<ActionResult> {
  const user = await requireSession();

  const parsed = changePasswordSchema.safeParse(input);
  if (!parsed.success) {
    return {
      ok: false,
      error: parsed.error.issues[0]?.message ?? "Data tidak valid",
    };
  }

  const ip = await getRequestIp();
  const byUser = checkRateLimit(
    `password:user:${user.id}`,
    5,
    15 * 60 * 1000,
  );
  if (!byUser.ok) {
    return { ok: false, error: RATE_LIMIT_MESSAGE };
  }
  const byIp = checkRateLimit(`password:ip:${ip}`, 15, 15 * 60 * 1000);
  if (!byIp.ok) {
    return { ok: false, error: RATE_LIMIT_MESSAGE };
  }

  try {
    await auth.api.changePassword({
      body: {
        currentPassword: parsed.data.currentPassword,
        newPassword: parsed.data.newPassword,
        revokeOtherSessions: false,
      },
      headers: await headers(),
    });
  } catch {
    return {
      ok: false,
      error: "Kata sandi saat ini salah atau tidak dapat diubah",
    };
  }

  await prisma.auditLog.create({
    data: {
      actorId: user.id,
      action: "user.password.change",
      entityType: "User",
      entityId: user.id,
    },
  });

  return { ok: true };
}

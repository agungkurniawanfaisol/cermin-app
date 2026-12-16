import { z } from "zod";
import { invitePasswordSchema } from "@/server/validations/invite";

export const changePasswordSchema = z
  .object({
    currentPassword: z.string().min(1, "Kata sandi saat ini wajib").max(128),
    newPassword: invitePasswordSchema,
    confirmPassword: z.string().min(1, "Konfirmasi kata sandi wajib").max(128),
  })
  .refine((v) => v.newPassword === v.confirmPassword, {
    message: "Kata sandi baru tidak cocok",
    path: ["confirmPassword"],
  })
  .refine((v) => v.currentPassword !== v.newPassword, {
    message: "Kata sandi baru harus berbeda dari yang lama",
    path: ["newPassword"],
  });

export type ChangePasswordInput = z.infer<typeof changePasswordSchema>;

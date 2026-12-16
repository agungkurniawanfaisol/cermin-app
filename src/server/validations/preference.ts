import { z } from "zod";

export const textSizeSchema = z.enum(["SM", "MD", "LG", "XL"], {
  message: "Ukuran teks tidak valid",
});

export const uiSkinSchema = z.enum(["CERMIN", "XP"], {
  message: "Tema tampilan tidak valid",
});

export const updatePreferenceSchema = z.object({
  textSize: textSizeSchema,
  audioEnabled: z.boolean(),
  uiSkin: uiSkinSchema,
});

export type UpdatePreferenceInput = z.infer<typeof updatePreferenceSchema>;

export const TEXT_SIZE_LABELS: Record<
  z.infer<typeof textSizeSchema>,
  string
> = {
  SM: "Kecil",
  MD: "Sedang",
  LG: "Besar",
  XL: "Sangat besar",
};

export const UI_SKIN_LABELS: Record<z.infer<typeof uiSkinSchema>, string> = {
  CERMIN: "CERMIN",
  XP: "Klasik XP",
};

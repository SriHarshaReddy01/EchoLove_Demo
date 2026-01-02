import { z } from "zod";

export const voiceProfileFormSchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  isDefault: z.boolean().default(false),
  url: z.string().url().optional(),
  file: z.any({ message: "Audio File is required" }).nullable(),
});

export type VoiceProfileFormData = z.infer<typeof voiceProfileFormSchema>;

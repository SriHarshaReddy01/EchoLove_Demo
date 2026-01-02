import type { VoiceProvider } from "@prisma/client";

export interface VoiceProfile {
  id: string;
  name: string;
  description?: string;
  provider: VoiceProvider;
  audioSampleUrl?: string;
  isDefault: boolean;
  createdAt: Date;
}

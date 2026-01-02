import { env } from "@/lib/env";
import { AudioService } from "b2v-engine/services/audio";

export const speechifyAudioProvider = new AudioService({
  providerType: "speechify",
  apiKey: env.SPEECHIFY_API_KEY,
});

import type { VoiceProvider, VoiceProviderConfig } from "../../types";
import { SpeechifyVoiceProvider } from "./providers/speechify-provider";
import { ZyphraVoiceProvider } from "./providers/zyphra-provider";

export type VoiceProviderType = "zyphra" | "speechify";

class VoiceProviderFactory {
  createProvider(
    type: VoiceProviderType,
    config: VoiceProviderConfig
  ): VoiceProvider {
    switch (type) {
      case "zyphra":
        return new ZyphraVoiceProvider(config);
      case "speechify":
        return new SpeechifyVoiceProvider(config);
      default:
        throw new Error(`Unsupported voice provider type: ${type}`);
    }
  }
}

export const voiceProviderFactory = new VoiceProviderFactory();

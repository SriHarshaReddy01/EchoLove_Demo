import type { VoicesCreateRequest } from "@speechify/api-sdk";
import type { Language } from "../../types";
import type {
  SynthesisOptions,
  VoiceProvider,
  VoiceProviderConfig,
} from "../../types";
import {
  type VoiceProviderType,
  voiceProviderFactory,
} from "./provider-factory";
import { SpeechifyVoiceProvider } from "./providers/speechify-provider";

export interface AudioServiceConfig extends VoiceProviderConfig {
  providerType: VoiceProviderType;
}

export class AudioService {
  private provider: VoiceProvider;

  constructor(config: AudioServiceConfig) {
    this.provider = voiceProviderFactory.createProvider(
      config.providerType,
      config
    );
  }

  setLanguage(language: Language): void {
    this.provider.setLanguage(language);
  }

  async synthesize(
    content: string,
    options: SynthesisOptions
  ): Promise<string> {
    return await this.provider.synthesize(content, options);
  }

  async createVoiceProfile(
    options: VoicesCreateRequest
  ): Promise<string | null> {
    if (this.provider instanceof SpeechifyVoiceProvider) {
      return await this.provider.createVoiceProfile(options);
    }
    console.warn(
      "Voice profile creation is only supported for Speechify provider."
    );
    return null;
  }

  setProvider<T extends VoiceProviderType>(
    type: T,
    config: VoiceProviderConfig
  ): void {
    this.provider = voiceProviderFactory.createProvider(type, config);
  }
}

export type { VoiceProvider, VoiceProviderConfig } from "../../types";
export type { VoiceProviderType } from "./provider-factory";

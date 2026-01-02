import fs from "node:fs";
import { join } from "node:path";
import { Speechify, type VoicesCreateRequest } from "@speechify/api-sdk";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_TEMP_DIR,
  MIME_TO_EXTENSION,
  SPEECHIFY_SUPPORTED_LANGUAGES,
} from "b2v-engine/config/constants";
import type {
  Language,
  SpeechifySupportedLanguage,
  SynthesisOptions,
  VoiceProvider,
  VoiceProviderConfig,
} from "../../../types/index";

export class SpeechifyVoiceProvider implements VoiceProvider {
  private readonly client: Speechify;
  private readonly tempDir: string;
  private language: Language;

  constructor(config: VoiceProviderConfig) {
    this.client = new Speechify({ apiKey: config.apiKey });
    this.language = config.language ?? DEFAULT_LANGUAGE;
    this.tempDir = config.tempDir ?? DEFAULT_TEMP_DIR;
  }

  setLanguage(language: Language): void {
    if (
      !SPEECHIFY_SUPPORTED_LANGUAGES.includes(
        language as SpeechifySupportedLanguage
      )
    ) {
      throw new Error(`Unsupported language format: ${language}`);
    }
    this.language = language;
  }

  async synthesize(
    content: string,
    options: SynthesisOptions
  ): Promise<string> {
    if (!options.voiceId) {
      throw new Error("VoiceID is required to generate an audio");
    }

    const { audioFormat = "audio/mp3", filePath } = options;
    const speechifyFormat = MIME_TO_EXTENSION[audioFormat] ?? "mp3";
    if (!speechifyFormat) {
      throw new Error(`Unsupported audio format: ${audioFormat}`);
    }

    let finalPath = "";
    try {
      const stream = await this.client.audioStream({
        input: content.trim(),
        voiceId: options.voiceId,
        audioFormat: speechifyFormat,
        language: this.language === "en-US" ? "en" : this.language,
        model: "simba-turbo"
      });

      const audioBuffer = await new Response(stream).arrayBuffer();
      finalPath =
        filePath ??
        join(this.tempDir, `${crypto.randomUUID()}.${speechifyFormat}`);
      await fs.promises.writeFile(finalPath, new Uint8Array(audioBuffer));

      return finalPath;
    } catch (error) {
      if (finalPath) {
        await fs.promises.unlink(finalPath).catch(console.error);
      }
      throw error instanceof Error
        ? error
        : new Error("Audio synthesis failed");
    }
  }

  async createVoiceProfile(options: VoicesCreateRequest): Promise<string> {
    const response = await this.client.voicesCreate(options);
    return response.id;
  }
}

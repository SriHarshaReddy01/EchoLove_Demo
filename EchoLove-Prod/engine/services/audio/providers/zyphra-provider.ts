import fs from "node:fs";
import { join } from "node:path";
import { type EmotionWeights, ZyphraClient } from "@zyphra/client";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_TEMP_DIR,
  MIME_TO_EXTENSION,
} from "b2v-engine/config/constants";
import type {
  Language,
  SynthesisOptions,
  VoiceProvider,
  VoiceProviderConfig,
} from "../../../types/index";

const CONVERT_LANGUAGE: Partial<
  Record<Language, "en-us" | "fr-fr" | "de" | "ja" | "ko" | "cmn">
> = {
  "en-US": "en-us",
  "fr-FR": "fr-fr",
  "de-DE": "de",
  "ja-JP": "ja",
  "ko-KR": "ko",
  "zh-CH": "cmn",
};

export class ZyphraVoiceProvider implements VoiceProvider {
  private readonly client: ZyphraClient;
  private readonly tempDir: string;
  private language: Language;

  constructor(config: VoiceProviderConfig) {
    this.client = new ZyphraClient({ apiKey: config.apiKey });
    this.language = config.language ?? DEFAULT_LANGUAGE;
    this.tempDir = config.tempDir ?? DEFAULT_TEMP_DIR;
  }

  setLanguage(language: Language): void {
    this.language = language;
  }

  async synthesize(
    content: string,
    options: SynthesisOptions
  ): Promise<string> {
    const { audioFormat = "audio/mp3", filePath, speakerAudio } = options;

    const extension = MIME_TO_EXTENSION[audioFormat];
    const finalPath =
      filePath ?? join(this.tempDir, `${crypto.randomUUID()}.${extension}`);

    const writeStream = fs.createWriteStream(finalPath);

    await new Promise<void>((resolve, reject) => {
      this.client.audio.speech
        .create(
          {
            text: content,
            speaker_audio: speakerAudio,
            mime_type: audioFormat,
            language_iso_code: CONVERT_LANGUAGE[this.language],
            emotion: this.getDefaultEmotion(),
          },
          {
            onChunk: (chunk) => {
              writeStream.write(Buffer.from(chunk));
            },
            onComplete: () => {
              writeStream.end();
              resolve();
            },
          }
        )
        .catch((err) => {
          writeStream.end();
          reject(err);
        });
    });

    return finalPath;
  }

  private getDefaultEmotion(): EmotionWeights {
    return {
      happiness: 0.8,
      neutral: 0.3,
      sadness: 0.05,
      disgust: 0.0,
      fear: 0.0,
      surprise: 0.05,
      anger: 0.0,
      other: 0,
    };
  }
}

import type {
  SPEECHIFY_SUPPORTED_LANGUAGES,
  ZYPHRA_SUPPORTED_LANGUAGES,
} from "b2v-engine/config/constants";

export type ZyphraSupportedLanguage =
  (typeof ZYPHRA_SUPPORTED_LANGUAGES)[number];
export type SpeechifySupportedLanguage =
  (typeof SPEECHIFY_SUPPORTED_LANGUAGES)[number];

export type Language = ZyphraSupportedLanguage | SpeechifySupportedLanguage;

export type AudioFormat =
  | "audio/ogg"
  | "audio/mp3"
  | "audio/mpeg"
  | "audio/aac";

export type SupportedAudioProviders = "zyphra" | "speechify";

export interface VoiceProviderConfig {
  apiKey: string;
  language?: Language;
  tempDir?: string;
}

export type SynthesisOptions =
  | {
      voiceId: string;
      speakerAudio?: never;
      audioFormat?: AudioFormat;
      filePath?: string;
    }
  | {
      voiceId?: never;
      speakerAudio: string;
      audioFormat?: AudioFormat;
      filePath?: string;
    };

export interface VoiceProvider {
  setLanguage(language: Language): void;
  synthesize(content: string, options: SynthesisOptions): Promise<string>;
}

export type AudioExtension = "mp3" | "ogg" | "aac";

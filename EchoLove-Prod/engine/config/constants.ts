import type { VoiceProviderType } from "b2v-engine/services/audio";
import type { AudioExtension, AudioFormat, Language } from "../types";

export const DEFAULT_SCRIPT_CONFIG = {
  model: "claude-3-5-haiku-20241022",
  temperature: 0.5,
} as const;

export const DEFAULT_PREPROCESSOR_CONFIG = {
  model: "gpt-4o-mini",
  temperature: 0.2,
} as const;

export const DEFAULT_LANGUAGE: Language = "en-US";
export const DEFAULT_TEMP_DIR = "/tmp";

export const UNWANTED_SELECTORS = [
  "script",
  "style",
  "head",
  "nav",
  "footer",
  "header",
  "iframe",
  "noscript",
  '[aria-hidden="true"]',
  ".hidden",
  // Add common UI elements
  ".navigation",
  ".menu",
  ".sign-in",
  ".sign-up",
  ".footer",
  '[role="navigation"]',
  '[role="complementary"]',
  // Add Medium-specific elements
  ".metabar",
  ".js-metabar",
  ".post-tags",
  ".post-footer",
].join(", ");

export const USER_AGENT =
  "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36";

export const MIME_TO_EXTENSION: Record<AudioFormat, AudioExtension> = {
  "audio/ogg": "ogg",
  "audio/mp3": "mp3",
  "audio/mpeg": "mp3",
  "audio/aac": "aac",
};

export const ZYPHRA_SUPPORTED_LANGUAGES = [
  "en-US",
  "fr-FR",
  "de-DE",
  "ja-JP",
  "ko-KR",
  "zh-CN",
] as const;

export const SPEECHIFY_SUPPORTED_LANGUAGES = [
  "en-US",
  "fr-FR",
  "de-DE",
  "es-ES",
  "pt-BR",
  "pt-PT",
  // Currently supported languages
  "ar-AE",
  "da-DK",
  "nl-NL",
  "et-EE",
  "fi-FI",
  "el-GR",
  "he-IL",
  "hi-IN",
  "it-IT",
  "ja-JP",
  "nb-NO",
  "pl-PL",
  "ru-RU",
  "sv-SE",
  "tr-TR",
  "uk-UA",
  "vi-VN",
  // Coming soon languages
  "be-BY",
  "bn-IN",
  "bg-BG",
  "zh-HK",
  "ca-ES",
  "hr-HR",
  "cs-CZ",
  "fil-PH",
  "ka-GE",
  "gu-IN",
  "hu-HU",
  "id-ID",
  "ko-KR",
  "ms-MY",
  "zh-CH",
  "mr-IN",
  "ne-NP",
  "fa-IR",
  "ro-RO",
  "sr-RS",
  "sk-SK",
  "ta-IN",
  "te-IN",
  "th-TH",
  "ur-PK",
] as const;

export const SUPPORTED_LANGUAGES: Language[] = [
  ...ZYPHRA_SUPPORTED_LANGUAGES,
  ...SPEECHIFY_SUPPORTED_LANGUAGES,
];

export const DEFAULT_VOICE_PROVIDER: VoiceProviderType = "speechify";

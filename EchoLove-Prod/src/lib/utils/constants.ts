import type { Language } from "b2v-engine/types";

type LanguageOptions = {
  code: Language;
  label: string;
  emoji: string;
  status: "Available" | "Beta" | "Coming Soon";
};

export const SUPPORTED_LANGUAGE_OPTIONS: LanguageOptions[] = [
  // Fully supported (Available)
  { code: "en-US", label: "English (US)", emoji: "🇺🇸", status: "Available" },
  { code: "fr-FR", label: "French (FR)", emoji: "🇫🇷", status: "Available" },
  { code: "de-DE", label: "German (DE)", emoji: "🇩🇪", status: "Available" },
  { code: "es-ES", label: "Spanish (ES)", emoji: "🇪🇸", status: "Available" },
  { code: "pt-BR", label: "Portuguese (BR)", emoji: "🇧🇷", status: "Available" },
  { code: "pt-PT", label: "Portuguese (PT)", emoji: "🇵🇹", status: "Available" },

  // Beta
  { code: "ar-AE", label: "Arabic (AE)", emoji: "🇦🇪", status: "Beta" },
  { code: "da-DK", label: "Danish (DK)", emoji: "🇩🇰", status: "Beta" },
  { code: "nl-NL", label: "Dutch (NL)", emoji: "🇳🇱", status: "Beta" },
  { code: "et-EE", label: "Estonian (EE)", emoji: "🇪🇪", status: "Beta" },
  { code: "fi-FI", label: "Finnish (FI)", emoji: "🇫🇮", status: "Beta" },
  { code: "el-GR", label: "Greek (GR)", emoji: "🇬🇷", status: "Beta" },
  { code: "he-IL", label: "Hebrew (IL)", emoji: "🇮🇱", status: "Beta" },
  { code: "hi-IN", label: "Hindi (IN)", emoji: "🇮🇳", status: "Beta" },
  { code: "it-IT", label: "Italian (IT)", emoji: "🇮🇹", status: "Beta" },
  { code: "ja-JP", label: "Japanese (JP)", emoji: "🇯🇵", status: "Beta" },
  { code: "nb-NO", label: "Norwegian (NO)", emoji: "🇳🇴", status: "Beta" },
  { code: "pl-PL", label: "Polish (PL)", emoji: "🇵🇱", status: "Beta" },
  { code: "ru-RU", label: "Russian (RU)", emoji: "🇷🇺", status: "Beta" },
  { code: "sv-SE", label: "Swedish (SE)", emoji: "🇸🇪", status: "Beta" },
  { code: "tr-TR", label: "Turkish (TR)", emoji: "🇹🇷", status: "Beta" },
  { code: "uk-UA", label: "Ukrainian (UA)", emoji: "🇺🇦", status: "Beta" },
  { code: "vi-VN", label: "Vietnamese (VN)", emoji: "🇻🇳", status: "Beta" },

  // Coming Soon
  {
    code: "be-BY",
    label: "Belarusian (BY)",
    emoji: "🇧🇾",
    status: "Coming Soon",
  },
  { code: "bn-IN", label: "Bengali (IN)", emoji: "🇮🇳", status: "Coming Soon" },
  {
    code: "bg-BG",
    label: "Bulgarian (BG)",
    emoji: "🇧🇬",
    status: "Coming Soon",
  },
  { code: "zh-HK", label: "Chinese (HK)", emoji: "🇭🇰", status: "Coming Soon" },
  { code: "ca-ES", label: "Catalan (ES)", emoji: "🇪🇸", status: "Coming Soon" },
  { code: "hr-HR", label: "Croatian (HR)", emoji: "🇭🇷", status: "Coming Soon" },
  { code: "cs-CZ", label: "Czech (CZ)", emoji: "🇨🇿", status: "Coming Soon" },
  {
    code: "fil-PH",
    label: "Filipino (PH)",
    emoji: "🇵🇭",
    status: "Coming Soon",
  },
  { code: "ka-GE", label: "Georgian (GE)", emoji: "🇬🇪", status: "Coming Soon" },
  { code: "gu-IN", label: "Gujarati (IN)", emoji: "🇮🇳", status: "Coming Soon" },
  {
    code: "hu-HU",
    label: "Hungarian (HU)",
    emoji: "🇭🇺",
    status: "Coming Soon",
  },
  {
    code: "id-ID",
    label: "Indonesian (ID)",
    emoji: "🇮🇩",
    status: "Coming Soon",
  },
  { code: "ms-MY", label: "Malay (MY)", emoji: "🇲🇾", status: "Coming Soon" },
  { code: "zh-CH", label: "Chinese (CH)", emoji: "🇨🇭", status: "Coming Soon" },
  { code: "mr-IN", label: "Marathi (IN)", emoji: "🇮🇳", status: "Coming Soon" },
  { code: "ne-NP", label: "Nepali (NP)", emoji: "🇳🇵", status: "Coming Soon" },
  { code: "fa-IR", label: "Persian (IR)", emoji: "🇮🇷", status: "Coming Soon" },
  { code: "ro-RO", label: "Romanian (RO)", emoji: "🇷🇴", status: "Coming Soon" },
  { code: "sr-RS", label: "Serbian (RS)", emoji: "🇷🇸", status: "Coming Soon" },
  { code: "sk-SK", label: "Slovak (SK)", emoji: "🇸🇰", status: "Coming Soon" },
  { code: "ta-IN", label: "Tamil (IN)", emoji: "🇮🇳", status: "Coming Soon" },
  { code: "te-IN", label: "Telugu (IN)", emoji: "🇮🇳", status: "Coming Soon" },
  { code: "th-TH", label: "Thai (TH)", emoji: "🇹🇭", status: "Coming Soon" },
  { code: "ur-PK", label: "Urdu (PK)", emoji: "🇵🇰", status: "Coming Soon" },

  { code: "ko-KR", label: "Korean (KR)", emoji: "🇰🇷", status: "Coming Soon" },
  { code: "zh-CN", label: "Mandarin (CN)", emoji: "🇨🇳", status: "Coming Soon" },
];

export const subscriptionStatusMap = {
  ACTIVE: {
    label: "Active",
    textColor: "#2F855A",
    backgroundColor: "#F0FFF4",
  },
  PAST_DUE: {
    label: "Past Due",
    textColor: "#D69E2E",
    backgroundColor: "#FFFFF0",
  },
  CANCELED: {
    label: "Canceled",
    textColor: "#C53030",
    backgroundColor: "#FFF5F5",
  },
  EXPIRED: {
    label: "Expired",
    textColor: "#4A5568",
    backgroundColor: "#EDF2F7",
  },
  TRIALING: {
    label: "Trialing",
    textColor: "#3182CE",
    backgroundColor: "#EBF8FF",
  },
};

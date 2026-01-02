import { VoiceProvider } from "@prisma/client";
import type { VoiceProfile } from "../types/voice-profiles";

export const mockVoiceProfiles: VoiceProfile[] = [
  {
    id: "1",
    name: "Professional Narrator",
    description: "Deep, authoritative voice for business content",
    provider: VoiceProvider.ELEVENLABS,
    audioSampleUrl: "https://example.com/sample1.mp3",
    isDefault: false,
    createdAt: new Date("2023-10-15"),
  },
  {
    id: "2",
    name: "Casual Reader",
    description: "Friendly, conversational tone for blog posts",
    provider: VoiceProvider.OPENAI,
    audioSampleUrl: "https://example.com/sample2.mp3",
    isDefault: false,
    createdAt: new Date("2023-11-20"),
  },
  {
    id: "3",
    name: "News Anchor",
    description: "Clear, articulate voice for news and updates",
    provider: VoiceProvider.ZYPHRA,
    audioSampleUrl: "https://example.com/sample3.mp3",
    isDefault: true,
    createdAt: new Date("2023-09-05"),
  },
  {
    id: "4",
    name: "Technical Explainer",
    description: "Precise and methodical voice for technical content",
    provider: VoiceProvider.GOOGLE,
    audioSampleUrl: "https://example.com/sample4.mp3",
    isDefault: false,
    createdAt: new Date("2024-01-10"),
  },
];

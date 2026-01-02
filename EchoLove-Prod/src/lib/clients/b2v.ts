import Blog2VoiceEngine from "b2v-engine/client";
import { env } from "../env";

export const blog2VoiceClient = new Blog2VoiceEngine({
  verbose: true,
  language: "en-US",
  anthropicApiKey: "sk-ant-",
  openaiApiKey: env.OPENAI_API_KEY,
  firecrawlApiKey: env.FIRECRAWL_API_KEY,
  zyphraApiKey: env.ZYPHRA_API_KEY,
  speechifyApiKey: env.SPEECHIFY_API_KEY,
});

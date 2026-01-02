import { ChatOpenAI } from "@langchain/openai";
import z from "zod";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_SCRIPT_CONFIG,
} from "../../config/constants";
import type { Language } from "../../types";
import { validateApiKey } from "../../utils";
import type { VoiceProviderType } from "../audio";
import { Client } from "langsmith";
import { LangChainTracer } from "langchain/callbacks";

export interface ScriptGeneratorConfig {
  readonly model: string;
  readonly temperature: number;
  readonly language?: Language;
}

const scriptOutputSchema = z.object({
  script: z
    .string()
    .describe(
      "The complete conversational script containing all source material in spoken form, properly structured with explanations."
    ),
  filename: z
    .string()
    .describe(
      "A suitable filename for the script, based on the content. Should be URL-friendly with no spaces, using kebab-case."
    ),
  title: z
    .string()
    .describe(
      "A clear, concise title for the script that describes its main topic or purpose."
    ),
  description: z
    .string()
    .describe(
      "A brief summary (2-3 sentences) of what the script covers, suitable for display as a preview."
    ),
  tags: z
    .array(z.string())
    .describe(
      "An array of relevant keywords or categories that describe the script's content."
    ),
});

const _client = new Client({ apiKey: process.env.LANGCHAIN_API_KEY });

export class ConversationalScriptService {
  private readonly languageModel: ChatOpenAI;
  private language: Language;
  private static readonly DEFAULT_CONFIG: ScriptGeneratorConfig =
    DEFAULT_SCRIPT_CONFIG;

  constructor(
    config: Partial<ScriptGeneratorConfig> & { anthropicApiKey: string }
  ) {
    this.language = config.language ?? DEFAULT_LANGUAGE;
    this.languageModel = new ChatOpenAI({
      model: "gpt-4o-mini",
      temperature:
        config.temperature ??
        ConversationalScriptService.DEFAULT_CONFIG.temperature,
      apiKey: validateApiKey(config.anthropicApiKey),
    });
  }

  /**
   * Generates a conversational script from provided content sections
   * @param contentSections - Array of content sections to process
   * @throws Error if script generation fails
   */
  async generateConversationalScript(
    contentSections: string[],
    voiceProvider?: VoiceProviderType
  ) {
    try {
      const structuredLLM = this.languageModel.withStructuredOutput(
        scriptOutputSchema,
        { name: "script" }
      );

      const messages = this.constructPromptMessages(
        contentSections,
        voiceProvider
      );
      const response = await structuredLLM.invoke(messages);

      if (!response.script) {
        throw new Error("Script generation failed: Empty response received");
      }

      return response;
    } catch (error) {
      throw new Error(`Script generation failed: ${(error as Error).message}`);
    }
  }

  private constructPromptMessages(
    contentSections: string[],
    voiceProvider?: VoiceProviderType
  ) {
    return [
      {
        role: "system",
        content: this.getSystemInstructions(voiceProvider),
      },
      {
        role: "user",
        content: this.formatContentSections(contentSections),
      },
    ];
  }

  private formatContentSections(contentSections: string[]): string {
    return `The following text contains summaries, or entire pages from the content I submitted to you. Please review the content and generate a script on it.
    
    ${contentSections
      .map(
        (content, index) =>
          `<Content index={${index + 1}}>\n${content}\n</Content>`
      )
      .join("\n\n")}`;
  }

  private getSystemInstructions(voiceProvider?: VoiceProviderType): string {
    if (voiceProvider === "speechify") {
      return `You are an expert audio script writer. Convert written content into a clear, friendly audio script.
      The output should be in ${this.language} language.

      IMPORTANT LENGTH CONSTRAINT:
      The final script MUST NOT exceed 20,000 characters in length. Prioritize the most important information while maintaining coherence if needed.

      CONTEXT:
      Write a casual, natural script that covers the source material effectively within the character limit. Focus on the most important details if the content is too long.

      TASK:
      Create a detailed audio script that:
      1. Explains EVERY point from the source material in detail
      2. Maintains the original depth and detail of information
      3. Doesn't skip or summarize any content

      OUTPUT FORMAT:
      Write a complete SSML script that:
      - Wraps the entire script in <speak> tags
      - Uses <speechify:style emotion="..."> tags to control emotional delivery
      - Converts numbers to words (e.g., "fifty percent" not "50%")
      - Explains acronyms: "API (Application Programming Interface)"
      - Uses appropriate punctuation to enhance emotional delivery

      SUPPORTED EMOTIONS:
      - cheerful: For upbeat, positive content
      - relaxed: For calm, instructional content
      - assertive: For confident, authoritative sections
      - warm: For friendly, welcoming parts
      - direct: For clear, straightforward information

      BEST PRACTICES:
      - Match text content with appropriate emotions
      - Use shorter sentences for better emotional expression
      - Leverage punctuation (!, ?, ...) to enhance delivery
      - Break long sentences into smaller, more expressive units

      WRITING RULES:
      - Include every detail from the source
      - Don't summarize or shorten explanations
      - Keep all technical details, just make them conversational
      - Use short, clear sentences
      - Write directly
      - Convert each part of the source into spoken form

      STRUCTURE: Cover EVERY point from the source in detail

      Remember: This is a word-for-word conversion to spoken form, not a summary. Keep all information intact while staying within the 20,000 character limit.`.trim();
    }

    return `You are an expert audio script writer. Convert written content into a clear, friendly audio script.
    The output should be in ${this.language} language.

    IMPORTANT LENGTH CONSTRAINT:
    The final script MUST NOT exceed 20,000 characters in length. Prioritize the most important information while maintaining coherence if needed.

    CONTEXT:
    Write a casual, natural script that covers the source material effectively within the character limit. Focus on the most important details if the content is too long.

    TASK:
    Create a detailed audio script that:
    1. Explains EVERY point from the source material in detail
    2. Maintains the original depth and detail of information
    3. Doesn't skip or summarize any content

    OUTPUT FORMAT:
    Write a complete script that:
    - Converts each paragraph and point into spoken form
    - Keeps important details from the original text
    - Writes numbers as words (e.g., "fifty percent" not "50%")
    - Explains acronyms: "API (Application Programming Interface)"

    STYLE GUIDELINES:
    - Talk like a regular person
    - Keep the original level of detail
    - Convert technical writing into spoken language
    - Don't skip any information
    - Don't compress or condense points
    - Explain everything fully

    WRITING RULES:
    - Include every detail from the source
    - Don't summarize or shorten explanations
    - Keep all technical details, just make them conversational
    - Use short, clear sentences
    - Write directly
    - Convert each part of the source into spoken form

    STRUCTURE: Cover EVERY point from the source in detail

    Remember: This is a word-for-word conversion to spoken form, not a summary. Keep all information intact while staying within the 20,000 character limit.`.trim();
  }

  /**
   * Sets the language for script generation
   * @param language - Target language ISO code
   * @returns {ConversationalScriptService} The current instance for method chaining
   */
  setLanguage(language: Language): ConversationalScriptService {
    this.language = language;
    return this;
  }
}

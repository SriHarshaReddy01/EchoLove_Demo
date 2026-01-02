import { ChatOpenAI } from "@langchain/openai";
import {
  DEFAULT_LANGUAGE,
  DEFAULT_PREPROCESSOR_CONFIG,
} from "../../config/constants";
import type { Language } from "../../types";
import { validateApiKey } from "../../utils";

export interface ContentPreprocessorConfig {
  readonly model: string;
  readonly temperature: number;
  readonly language?: Language;
}

export type ContentType = "html" | "markdown";

export class ContentPreprocessingService {
  private readonly languageModel: ChatOpenAI;
  private language: Language;
  private static readonly DEFAULT_CONFIG: ContentPreprocessorConfig =
    DEFAULT_PREPROCESSOR_CONFIG;

  constructor(
    config: Partial<ContentPreprocessorConfig> & { openaiApiKey?: string }
  ) {
    this.language = config.language ?? DEFAULT_LANGUAGE;
    this.languageModel = new ChatOpenAI({
      model: config.model ?? ContentPreprocessingService.DEFAULT_CONFIG.model,
      apiKey: validateApiKey(config.openaiApiKey),
      temperature:
        config.temperature ??
        ContentPreprocessingService.DEFAULT_CONFIG.temperature,
    });
  }

  /**
   * Processes and cleans content while preserving essential structure
   * @param rawContent - The content to be cleaned
   * @param contentType - The format of the content ("html" | "markdown")
   * @returns Promise containing the cleaned content
   */
  async preprocessContent(
    rawContent: string,
    contentType: ContentType = "markdown"
  ): Promise<string> {
    const systemInstructions = this.getSystemInstructions(contentType);

    try {
      const { content: processedContent } = await this.languageModel.invoke([
        {
          role: "system",
          content: systemInstructions,
        },
        {
          role: "user",
          content: rawContent,
        },
      ]);

      if (!processedContent) {
        throw new Error("Content processing failed: Empty response received");
      }

      return processedContent as string;
    } catch (error) {
      throw new Error(
        `Content preprocessing failed: ${(error as Error).message}`
      );
    }
  }

  private getSystemInstructions(contentType: ContentType): string {
    const instructionSet = {
      html: `
        Clean HTML content while preserving:
        - Article structure and semantics
        - Code samples and technical content
        - Data tables and their structure
        
        Remove:
        - Advertisement elements
        - Navigation components
        - SEO-specific elements
        - Tracking scripts
        
        Maintain the original HTML format while optimizing for readability.
        
        Output the content in ${this.language} language while preserving all HTML tags and structure.
      `,
      markdown: `
        Clean and normalize Markdown content while preserving:
        - Document structure and hierarchy
        - Code blocks with language specifications
        - Data tables and their alignment
        - Images with their original attributes
        - Links and reference integrity
        
        Remove:
        - Redundant formatting and whitespace
        - Navigation elements
        - Promotional content
        - Duplicate headers
        
        Return optimized Markdown maintaining original semantic structure.
        
        Output the content in ${this.language} language while preserving all Markdown formatting.
      `,
    } as const;

    return instructionSet[contentType].trim().replace(/\n\s+/g, "\n");
  }

  /**
   * Sets the language for content preprocessing
   * @param language - Target language ISO code
   * @returns {ContentPreprocessingService} The current instance for method chaining
   */
  setLanguage(language: Language): ContentPreprocessingService {
    this.language = language;
    return this;
  }
}

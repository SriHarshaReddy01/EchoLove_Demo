import { FireCrawlLoader } from "@langchain/community/document_loaders/web/firecrawl";
import type { DocumentInterface } from "@langchain/core/documents";
import { DEFAULT_LANGUAGE } from "../../config/constants";
import type { Language } from "../../types";
import { getPageText, validateApiKey } from "../../utils";

interface FireCrawlConfiguration {
  readonly apiKey: string;
  readonly defaultParams: {
    readonly formats: readonly string[];
  };
}

interface FireCrawlScraperConfig {
  language: Language;
}

export class FireCrawlScraperService {
  private readonly configuration: FireCrawlConfiguration;
  private language: Language;

  constructor({
    firecrawlApiKey,
    language = DEFAULT_LANGUAGE,
  }: Partial<FireCrawlScraperConfig> & {
    firecrawlApiKey: string;
  }) {
    this.language = language;
    this.configuration = {
      apiKey: validateApiKey(firecrawlApiKey),
      defaultParams: {
        formats: ["markdown", "screenshot"] as const,
      },
    };
  }

  /**
   * Extracts content from the specified URL using FireCrawl API
   * @param targetUrl - The URL to scrape content from
   * @returns Promise containing the extracted content
   * @throws Error if content extraction fails
   */
  async extractContent(targetUrl: string): Promise<string> {
    try {
      const extractedContent = await this.executeFireCrawlExtraction(targetUrl);

      if (extractedContent) {
        return extractedContent;
      }

      const fallbackContent = await getPageText(targetUrl);

      if (fallbackContent) {
        return fallbackContent;
      }

      throw new Error(`Content extraction failed for URL: ${targetUrl}`);
    } catch (error) {
      throw new Error(`Content extraction failed: ${(error as Error).message}`);
    }
  }

  private async executeFireCrawlExtraction(
    targetUrl: string
  ): Promise<string | null> {
    const documentLoader = new FireCrawlLoader({
      apiKey: this.configuration.apiKey,
      mode: "scrape",
      url: targetUrl,
      params: {
        ...this.configuration.defaultParams,
        location: {
          languages: [this.language],
        },
      },
    });

    const documents: DocumentInterface[] = await documentLoader.load();
    const extractedContent = documents
      .map((document) => document.pageContent)
      .join("\n");

    return extractedContent.length > 0 ? extractedContent : null;
  }

  /**
   * Sets the language for content scraping
   * @param language - Target language ISO code
   * @returns {FireCrawlScraperService} The current instance for method chaining
   */
  setLanguage(language: Language): FireCrawlScraperService {
    this.language = language;
    return this;
  }
}

import {
  DEFAULT_LANGUAGE,
  DEFAULT_TEMP_DIR,
  DEFAULT_VOICE_PROVIDER,
  SUPPORTED_LANGUAGES,
} from "../../config/constants";
import type { Language, SynthesisOptions } from "../../types";
import { isValidUrl } from "../../utils";
import { AudioService } from "../audio";
import type { VoiceProviderType } from "../audio/provider-factory";
import { ContentPreprocessingService } from "../content/preprocessing";
import { FireCrawlScraperService } from "../content/scraping";
import { ConversationalScriptService } from "../script/generation";

interface PerformanceMetrics {
  duration: number;
  inputLength?: number;
  outputLength?: number;
  metadata?: Record<string, unknown>;
}

/**
 * Configuration options for the Blog2Voice engine
 */
interface Blog2VoiceConfig {
  /** Enable verbose logging for detailed operation tracking */
  verbose?: boolean;
  /** Target language for content processing and synthesis */
  language?: Language;
  /** Directory for temporary file storage */
  tempDir?: string;
  voiceProvider?: VoiceProviderType;

  anthropicApiKey: string;
  openaiApiKey: string;
  firecrawlApiKey: string;
  zyphraApiKey: string;
  speechifyApiKey: string;
}

/**
 * Logger interface for custom logging implementations
 * @interface Logger
 */
interface Logger {
  info: (...args: unknown[]) => void;
  debug?: (...args: unknown[]) => void;
  error: (...args: unknown[]) => void;
}

/**
 * Custom error class for Blog2Voice-specific errors
 * @class Blog2VoiceError
 * @extends Error
 */
export class Blog2VoiceError extends Error {
  phase?: string;

  /**
   * @param message - Error message
   * @param phase - Processing phase where the error occurred
   */
  constructor(message: string, phase?: string) {
    super(message);
    this.name = "Blog2VoiceError";
    this.phase = phase;
  }
}

export class Blog2VoiceEngine {
  private readonly tempDir: string;
  private readonly verbose: boolean;
  private language: Language;
  private readonly metrics: Map<string, PerformanceMetrics> = new Map();
  private readonly contentScraper: FireCrawlScraperService;
  private readonly scriptGenerator: ConversationalScriptService;
  private readonly contentPreprocessor: ContentPreprocessingService;
  private readonly logger: Logger;
  private audioService: AudioService;
  private config: Blog2VoiceConfig;

  /**
   * Creates a new instance of the Blog2Voice engine
   * @param config - Configuration options
   * @throws {Blog2VoiceError} When Zyphra API key is missing or invalid
   */
  constructor(config: Blog2VoiceConfig) {
    const {
      verbose = false,
      language = DEFAULT_LANGUAGE,
      tempDir = DEFAULT_TEMP_DIR,
      voiceProvider = DEFAULT_VOICE_PROVIDER,
    } = config;

    this.verbose = verbose;
    this.tempDir = tempDir;
    this.language = language;
    this.logger = console;
    this.config = config;

    this.audioService = new AudioService({
      providerType: voiceProvider,
      apiKey:
        voiceProvider === "zyphra"
          ? config.zyphraApiKey
          : config.speechifyApiKey,
      language,
      tempDir,
    });
    this.contentScraper = new FireCrawlScraperService({
      language,
      firecrawlApiKey: config.firecrawlApiKey,
    });
    this.contentPreprocessor = new ContentPreprocessingService({
      language,
      openaiApiKey: config.openaiApiKey,
    });
    this.scriptGenerator = new ConversationalScriptService({
      language,
      anthropicApiKey: config.openaiApiKey,
    });
  }

  /**
   * Retrieves performance metrics for all completed operations
   * @returns {Record<string, PerformanceMetrics>} Map of phase names to their performance metrics
   */
  getMetrics(): Record<string, PerformanceMetrics> {
    return Object.fromEntries(this.metrics.entries());
  }

  /**
   * Tracks the execution time and metrics of an async operation
   * @template T - Type of operation result
   * @param phaseName - Name of the processing phase
   * @param operation - Async operation to execute
   * @param metricsExtractor - Optional function to extract additional metrics from the result
   * @returns {Promise<T>} Result of the operation
   * @throws {Blog2VoiceError} When the operation fails
   */
  private async trackPhase<T>(
    phaseName: string,
    operation: () => Promise<T>,
    metricsExtractor?: (result: T) => Partial<PerformanceMetrics>
  ): Promise<T> {
    const start = Date.now();
    try {
      const result = await operation();
      const baseMetrics = {
        duration: Date.now() - start,
        inputLength: typeof result === "string" ? result.length : undefined,
        outputLength: typeof result === "string" ? result.length : undefined,
      };

      this.metrics.set(phaseName, {
        ...baseMetrics,
        ...(metricsExtractor?.(result) || {}),
      });
      return result;
    } catch (error) {
      this.logger.error(
        `Phase ${phaseName} failed: ${(error as Error).message}`
      );
      throw new Blog2VoiceError((error as Error).message, phaseName);
    }
  }

  /**
   * Logs performance metrics for a completed phase
   * @param phase - Name of the phase
   * @param additionalMetadata - Additional metadata to log
   */
  private logPhaseMetrics(
    phase: string,
    additionalMetadata: Record<string, unknown> = {}
  ) {
    if (!this.verbose) return;

    const metrics = this.metrics.get(phase);
    if (!metrics) return;

    this.logger.info({
      phase,
      duration: `${metrics.duration}ms`,
      ...additionalMetadata,
    });
  }

  /**
   * Checks if a language is supported by the Blog2Voice engine
   * @param language - Language ISO code to check
   * @returns {boolean} True if the language is supported, false otherwise
   */
  isLanguageSupported(language: string): boolean {
    return SUPPORTED_LANGUAGES.includes(language as Language);
  }

  /**
   * Gets a list of all supported languages
   * @returns {readonly Language[]} Array of supported language codes
   */
  getSupportedLanguages(): Language[] {
    return SUPPORTED_LANGUAGES;
  }

  /**
   * Sets the language for content processing and synthesis
   * @param language - Target language ISO code
   * @returns {Blog2VoiceEngine} The current instance for method chaining
   * @throws {Blog2VoiceError} When language code is invalid
   */
  setLanguage(language: Language): Blog2VoiceEngine {
    if (!this.isLanguageSupported(language)) {
      throw new Blog2VoiceError(
        `Invalid language code: "${language}"`,
        "configuration"
      );
    }

    this.language = language;

    // Update language in dependent services
    this.contentScraper.setLanguage(language);
    this.contentPreprocessor.setLanguage(language);
    this.scriptGenerator.setLanguage(language);
    this.audioService.setLanguage(language);

    if (this.verbose) this.logger.info(`Language set to: ${language}`);

    return this;
  }

  /**
   * Scrapes content from a target URL
   * @param targetUrl - URL to scrape content from
   * @returns {Promise<string>} Scraped content
   * @throws {Blog2VoiceError} When URL is invalid or content cannot be scraped
   */
  async scrape(targetUrl: string): Promise<string> {
    if (!isValidUrl(targetUrl)) {
      throw new Blog2VoiceError(
        `Invalid URL format: "${targetUrl}"`,
        "scraping"
      );
    }

    const scrapedContent = await this.trackPhase("scraping", async () => {
      const content = await this.contentScraper.extractContent(targetUrl);
      if (!content) {
        throw new Error(`No content found at URL "${targetUrl}"`);
      }
      return content;
    });

    this.logPhaseMetrics("scraping", {
      contentLength: scrapedContent.length,
      url: targetUrl,
    });

    return scrapedContent;
  }

  /**
   * Preprocesses content to optimize it for voice synthesis
   * @param content - Raw content to preprocess
   * @returns {Promise<string>} Preprocessed content
   * @throws {Blog2VoiceError} When preprocessing fails
   */
  async preprocess(content: string): Promise<string> {
    const cleaned = await this.trackPhase("preprocessing", () =>
      this.contentPreprocessor.preprocessContent(content)
    );

    this.logPhaseMetrics("preprocessing", {
      originalLength: content.length,
      cleanedLength: cleaned.length,
      reductionPercentage: `${(
        ((content.length - cleaned.length) / content.length) * 100
      ).toFixed(2)}%`,
    });

    return cleaned;
  }

  /**
   * Generates a conversational script from preprocessed content
   * @param content - Preprocessed content
   * @throws {Blog2VoiceError} When script generation fails
   */
  async generate(content: string) {
    const result = await this.trackPhase("generation", () =>
      this.scriptGenerator.generateConversationalScript(
        [content],
        this.config.voiceProvider
      )
    );

    this.logPhaseMetrics("generation", {
      inputLength: content.length,
      outputLength: result.script.length,
      expansionRatio: (result.script.length / content.length).toFixed(2),
    });

    return result;
  }

  /**
   * Synthesizes text content into audio
   * @param content - Text content to synthesize
   * @param config - Synthesis configuration options
   * @param config.speakerAudio - Optional reference audio for voice cloning
   * @param config.speakerRate - Speaking rate (5-35)
   * @param config.audioFormat - Output audio format
   * @param config.filePath - Custom output file path
   * @returns {Promise<string>} Path to the generated audio file
   * @throws {Blog2VoiceError} When synthesis fails or parameters are invalid
   */
  async synthesize(content: string, config: SynthesisOptions): Promise<string> {
    try {
      return await this.trackPhase("synthesis", () =>
        this.audioService.synthesize(content, config)
      );
    } catch (error) {
      throw new Blog2VoiceError((error as Error).message, "synthesis");
    }
  }

  setVoiceProvider(provider: VoiceProviderType): void {
    this.audioService.setProvider(provider, {
      apiKey:
        provider === "zyphra"
          ? this.config.zyphraApiKey
          : this.config.speechifyApiKey,
      language: this.language,
      tempDir: this.tempDir,
    });
  }
}

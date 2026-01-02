import { updateGeneration } from "@/features/generations/server/service";
import { getVoiceProfileById } from "@/features/voice-profiles/server/service";
import { blog2VoiceClient } from "@/lib/clients/b2v";
import { ContentProcessingStatus, type Generation } from "@prisma/client";
import { task, usage } from "@trigger.dev/sdk/v3";
import { DEFAULT_VOICE_PROVIDER } from "b2v-engine/config/constants";
import type { Language as B2VSupportedLanguage } from "b2v-engine/types";
import fs from "node:fs";
import { mediaService } from "../features/media/server/service";

/**
 * Constants for configuration and error messages
 */
const TASK_CONFIGURATION = {
  IDENTIFIER: "article-voice-synthesis",
  MAX_EXECUTION_DURATION_SECONDS: 600, // 10 minutes
  MAX_RETRY_ATTEMPTS: 1,
  AUDIO_FORMAT: "audio/mp3" as const,
  UUID_SUBSTRING_LENGTH: 4,
  FILE_TYPE: "generated-audio" as const,
  SOURCE_IDENTIFIER: "blog2voice" as const,
};

const ERROR_DEFINITIONS = {
  GENERATION_INITIALIZATION_FAILED:
    "Generation initialization failed or ID is missing",
  VOICE_PROFILE_UNAVAILABLE: (profileId: string) =>
    `Voice profile not found or invalid for ID: ${profileId}`,
  LANGUAGE_UNSUPPORTED: (languageCode: string, supportedLanguages: string[]) =>
    `Language "${languageCode}" is not supported. Supported languages: ${supportedLanguages.join(
      ", "
    )}`,
  CONTENT_EXTRACTION_FAILED: (url: string) =>
    `Failed to extract content from URL: ${url}. Please verify the URL is accessible and contains valid content.`,
  AUDIO_SYNTHESIS_FAILED:
    "Audio synthesis failed. Please check voice profile and try again.",
  MEDIA_UPLOAD_FAILED: "Failed to upload generated audio file to storage.",
};

/**
 * Input payload for audio generation task
 */
export type AudioGenerationPayload = {
  readonly generationId: string;
};

/**
 * Result of successful audio generation
 */
type AudioGenerationResult = {
  readonly generationId: string;
  readonly mediaFileId: string;
  readonly contentType: string;
  readonly script: string;
  readonly url: string;
  readonly durationInSeconds?: number;
};

/**
 * Initialization result type
 */
type InitializationResult = {
  generation: Generation;
};

/**
 * Task definition for blog-to-voice conversion
 */
export const blog2voiceTask = task<
  typeof TASK_CONFIGURATION.IDENTIFIER,
  AudioGenerationPayload,
  AudioGenerationResult,
  InitializationResult
>({
  id: TASK_CONFIGURATION.IDENTIFIER,
  maxDuration: TASK_CONFIGURATION.MAX_EXECUTION_DURATION_SECONDS,
  retry: {
    maxAttempts: TASK_CONFIGURATION.MAX_RETRY_ATTEMPTS,
  },

  /**
   * Initialize the task by creating a generation record
   */
  init: async (payload, { ctx }): Promise<InitializationResult> => {
    const generation = await updateGeneration(payload.generationId, {
      runId: ctx.run.id,
    });
    return { generation };
  },

  /**
   * Handle successful task completion
   */
  onSuccess: async (_, output: AudioGenerationResult, { ctx }) => {
    const currentUsage = usage.getCurrent();
    const processingDurationMs = currentUsage.compute.total.durationMs;
    console.info({ processingDurationMs });
    await updateGeneration(ctx.run.id, {
      mediaFileId: output.mediaFileId,
      status: ContentProcessingStatus.COMPLETED,
      processingDurationMs,
      voiceProvider: DEFAULT_VOICE_PROVIDER,
    });
  },

  /**
   * Handle task failure
   */
  onFailure: async (_, error, { ctx }) => {
    console.error(error);

    const errorMessage = error instanceof Error ? error.message : String(error);
    console.error(`Task execution failed: ${errorMessage}`);

    await updateGeneration(ctx.run.id, {
      status: ContentProcessingStatus.FAILED,
      errorDetails: errorMessage,
    });
  },

  /**
   * Main task execution logic
   */
  run: async (
    _: AudioGenerationPayload,
    { ctx, init }
  ): Promise<AudioGenerationResult> => {
    const generationIdentifier = ctx.run.id;
    const generation = init?.generation;

    if (!generation)
      throw new Error(ERROR_DEFINITIONS.GENERATION_INITIALIZATION_FAILED);

    const targetLanguageCode = generation.language ?? "en-US";
    const formattedLanguageCode = targetLanguageCode
      .split("_")
      .join("-") as B2VSupportedLanguage;

    if (!blog2VoiceClient.isLanguageSupported(formattedLanguageCode)) {
      const supportedLanguages = blog2VoiceClient.getSupportedLanguages();
      throw new Error(
        ERROR_DEFINITIONS.LANGUAGE_UNSUPPORTED(
          targetLanguageCode,
          supportedLanguages
        )
      );
    }

    blog2VoiceClient.setLanguage(formattedLanguageCode);
    blog2VoiceClient.setVoiceProvider(DEFAULT_VOICE_PROVIDER);

    //? Step 1: Content Acquisition
    await updateGeneration(generationIdentifier, {
      status: ContentProcessingStatus.SCRAPING,
    });

    const rawArticleContent = await blog2VoiceClient
      .scrape(generation.originalUrl)
      .catch(() => {
        throw new Error(
          ERROR_DEFINITIONS.CONTENT_EXTRACTION_FAILED(generation.originalUrl)
        );
      });

    //? Step 2: Content Preprocessing
    await updateGeneration(generationIdentifier, {
      status: ContentProcessingStatus.GENERATING_SCRIPT,
      extractedText: rawArticleContent,
    });

    const scriptGenerationResult = await blog2VoiceClient.generate(
      rawArticleContent
    );

    //? Step 4: Audio Synthesis
    await updateGeneration(generationIdentifier, {
      status: ContentProcessingStatus.SYNTHESIZING,
      script: scriptGenerationResult.script,
      title: scriptGenerationResult.title,
      description: scriptGenerationResult.description,
      tags: scriptGenerationResult.tags,
    });

    const voiceProfileData = await getVoiceProfileById(
      generation.voiceProfileId
    );

    if (!voiceProfileData || !voiceProfileData?.mediaFileId)
      throw new Error(
        ERROR_DEFINITIONS.VOICE_PROFILE_UNAVAILABLE(generation.voiceProfileId)
      );

    let voiceProfileFileData:
      | { file: Buffer; cleanup?: () => void }
      | undefined;
    let audioSynthesisOptions:
      | {
          audioFormat: typeof TASK_CONFIGURATION.AUDIO_FORMAT;
          speakerAudio: string;
          voiceId?: undefined;
        }
      | {
          audioFormat: typeof TASK_CONFIGURATION.AUDIO_FORMAT;
          voiceId: string;
          speakerAudio?: undefined;
        };

    if (DEFAULT_VOICE_PROVIDER === "zyphra") {
      try {
        voiceProfileFileData = await mediaService.getFile(
          voiceProfileData.mediaFileId
        );
      } catch (error) {
        console.error(error);
      }
      if (!voiceProfileFileData) {
        throw new Error(
          "Error fetching file from the R2 Servers, might be a DNS issue."
        );
      }
      audioSynthesisOptions = {
        audioFormat: TASK_CONFIGURATION.AUDIO_FORMAT,
        speakerAudio: voiceProfileFileData.file.toString("base64"),
      };
    } else if (DEFAULT_VOICE_PROVIDER === "speechify") {
      if (!voiceProfileData.voiceId) {
        throw new Error(
          "Voice profile is missing voiceId for speechify provider"
        );
      }
      audioSynthesisOptions = {
        audioFormat: TASK_CONFIGURATION.AUDIO_FORMAT,
        voiceId: voiceProfileData.voiceId,
      };
    } else {
      throw new Error(`Unsupported voice provider: ${DEFAULT_VOICE_PROVIDER}`);
    }

    // Record start time for synthesis
    const synthesisStartTime = performance.now();

    const audioFilePath = await blog2VoiceClient
      .synthesize(scriptGenerationResult.script, audioSynthesisOptions)
      .catch(() => {
        throw new Error(ERROR_DEFINITIONS.AUDIO_SYNTHESIS_FAILED);
      });

    // Calculate synthesis time
    const synthesisTimeMs = Math.round(performance.now() - synthesisStartTime);

    if (DEFAULT_VOICE_PROVIDER === "zyphra" && voiceProfileFileData) {
      voiceProfileFileData.cleanup?.();
    }

    // Step 5: Upload the synthesized audio immediately after synthesis
    await updateGeneration(generationIdentifier, {
      status: ContentProcessingStatus.UPLOADING,
      synthesisTimeMs,
      voiceProvider: DEFAULT_VOICE_PROVIDER,
    });

    const uniqueFileIdentifier = crypto
      .randomUUID()
      .substring(0, TASK_CONFIGURATION.UUID_SUBSTRING_LENGTH);

    const outputFileName = `${scriptGenerationResult.filename}_${uniqueFileIdentifier}.mp3`;
    const audioBuffer = await fs.promises.readFile(audioFilePath);

    const audioFileUploadResult = await mediaService
      .uploadFile(audioBuffer, {
        userId: generation.userId,
        fileType: TASK_CONFIGURATION.FILE_TYPE,
        filename: outputFileName,
        contentType: TASK_CONFIGURATION.AUDIO_FORMAT,
        metadata: {
          source: TASK_CONFIGURATION.SOURCE_IDENTIFIER,
          url: generation.originalUrl,
          scriptLength: String(scriptGenerationResult.script.length),
          generatedAt: new Date().toISOString(),
          languageCode: targetLanguageCode,
        },
      })
      .catch(() => {
        throw new Error(ERROR_DEFINITIONS.MEDIA_UPLOAD_FAILED);
      });

    await fs.promises.unlink(audioFilePath);

    return {
      url: generation.originalUrl,
      script: scriptGenerationResult.script,
      generationId: generationIdentifier,
      contentType: TASK_CONFIGURATION.AUDIO_FORMAT,
      mediaFileId: audioFileUploadResult.mediaFileId,
    };
  },
});

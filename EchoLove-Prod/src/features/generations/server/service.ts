import { db } from "@/lib/clients/db";
import { v4 as uuidv4 } from "uuid";
import type { OffsetPaginationOptions, PaginatedResult } from "@/types";
import {
  type AudioFormat,
  ContentProcessingStatus,
  type Prisma,
} from "@prisma/client";
import type { Language } from "b2v-engine/types";

/**
 * Type for blog post updates
 */
type GenerationUpdates = Partial<{
  status: ContentProcessingStatus;
  extractedText: string | null;
  runId: string;
  cleanedText: string | null;
  script: string | null;
  title?: string;
  description?: string;
  tags?: string[];
  sourcePlatform: string;
  format: AudioFormat;
  duration: number;
  mediaFileId: string | null;
  errorDetails: string | null;
  voiceProfileId: string;
  processingDurationMs?: number;
  synthesisTimeMs?: number;
  voiceProvider?: string;
}>;

/**
 * Type for blog post creation payload
 */
type GenerationCreatePayload = {
  runId?: string;
  url: string;
  language: Language;
  userId: string;
  voiceProfileId: string;
  og?: {
    title?: string | null;
    description?: string | null;
    image?: string | null;
    author?: string | null;
    publishedDate?: Date | string | null;
  };
};

/**
 * Updates a blog post by ID or run ID
 * @param idOrRunId - The ID or run ID of the blog post
 * @param updates - The fields to update
 * @returns The updated blog post
 * @throws Error if the update fails
 */
export const updateGeneration = async (
  idOrRunId: string,
  updates: GenerationUpdates
) => {
  try {
    const where = idOrRunId.startsWith("run_")
      ? { runId: idOrRunId }
      : { id: idOrRunId };

    return await db.generation.update({
      where,
      data: updates,
    });
  } catch (error) {
    const identifier = idOrRunId.startsWith("run_") ? "runId" : "id";
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(
      `[Generation Service] Update operation failed for ${identifier}: ${idOrRunId}`,
      {
        error,
        updates: JSON.stringify(updates),
      }
    );

    throw new Error(
      `Failed to update blog post (${identifier}: ${idOrRunId}): ${errorMessage}. Check server logs for details.`
    );
  }
};

/**
 * Creates or updates a blog post
 * @param payload - The blog post data
 * @returns The created or updated blog post
 * @throws Error if the operation fails
 */
export const createGeneration = async (payload: GenerationCreatePayload) => {
  try {
    const runId = payload.runId ?? `run_${uuidv4()}`;

    if (!payload.runId) {
      return await db.generation.create({
        data: {
          runId,
          originalUrl: payload.url,
          language: payload.language,
          userId: payload.userId,
          voiceProfileId: payload.voiceProfileId,
          ogTitle: payload.og?.title,
          ogDescription: payload.og?.description,
          ogImageUrl: payload.og?.image,
          ogAuthor: payload.og?.author,
          ogPublishedDate: payload.og?.publishedDate,
        },
      });
    }

    return await db.generation.upsert({
      where: {
        runId: payload.runId,
      },
      create: {
        runId,
        originalUrl: payload.url,
        language: payload.language,
        userId: payload.userId,
        voiceProfileId: payload.voiceProfileId,
        ogTitle: payload.og?.title,
        ogDescription: payload.og?.description,
        ogImageUrl: payload.og?.image,
        ogAuthor: payload.og?.author,
        ogPublishedDate: payload.og?.publishedDate,
      },
      update: {
        language: payload.language,
        voiceProfileId: payload.voiceProfileId,
        status: ContentProcessingStatus.PENDING,
        originalUrl: payload.url,
        errorDetails: null,
        extractedText: null,
        cleanedText: null,
        script: null,
        mediaFileId: null,
        updatedAt: new Date(),
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(
      `[Generation Service] Create/update operation failed for URL: ${payload.url}`,
      {
        error,
        runId: payload.runId,
        userId: payload.userId,
        language: payload.language,
      }
    );

    if (errorMessage.includes("Foreign key constraint failed")) {
      throw new Error(
        `Failed to create blog post: Invalid reference - check that userId (${payload.userId}) and voiceProfileId (${payload.voiceProfileId}) exist.`
      );
    }
    if (errorMessage.includes("Unique constraint failed")) {
      throw new Error(
        `Failed to create blog post: A post with runId ${payload.runId} already exists but couldn't be updated.`
      );
    }
    throw new Error(
      `Failed to create/update blog post for URL (${payload.url}): ${errorMessage}. Check server logs for details.`
    );
  }
};

/**
 * Retrieves a generation by ID or run ID with related data
 * @param idOrRunId - The ID or run ID of the generation to retrieve
 * @param includeRelations - Whether to include related data (default: true)
 * @returns The generation with mediaFile and voiceProfile data if includeRelations is true
 * @throws Error if the retrieval fails
 */
export const getGenerationById = async (
  idOrRunId: string,
  { includeRelations }: { includeRelations: boolean } = {
    includeRelations: true,
  }
) => {
  try {
    const where = idOrRunId.startsWith("run_")
      ? { runId: idOrRunId }
      : { id: idOrRunId };

    return await db.generation.findUnique({
      where,
      include: includeRelations
        ? {
            mediaFile: true,
            voiceProfile: true,
          }
        : undefined,
      ...(includeRelations
        ? {}
        : {
            select: {
              id: true,
              originalUrl: true,
              runId: true,
              voiceProfileId: true,
              language: true,
              status: true,
              errorDetails: true,
              mediaFileId: true,
              userId: true,
              ogTitle: true,
              ogDescription: true,
              ogImageUrl: true,
              ogAuthor: true,
              ogPublishedDate: true,
            },
          }),
    });
  } catch (error) {
    const identifier = idOrRunId.startsWith("run_") ? "runId" : "id";
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(
      `[Generation Service] Retrieval operation failed for ${identifier}: ${idOrRunId}`,
      { error }
    );

    throw new Error(
      `Failed to retrieve generation (${identifier}: ${idOrRunId}): ${errorMessage}. Check server logs for details.`
    );
  }
};

/**
 * Lightweight function specifically for polling generation status
 * @param idOrRunId - The ID or run ID of the generation to check
 * @returns Minimal generation data needed for polling
 */
export const getGenerationStatus = async (idOrRunId: string) => {
  try {
    const where = idOrRunId.startsWith("run_")
      ? { runId: idOrRunId }
      : { id: idOrRunId };
    return await db.generation.findUnique({
      where,
      select: {
        id: true,
        status: true,
        userId: true,
        errorDetails: true,
        mediaFileId: true,
      },
    });
  } catch (error) {
    const identifier = idOrRunId.startsWith("run_") ? "runId" : "id";
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(
      `[Generation Service] Status check failed for ${identifier}: ${idOrRunId}`,
      { error }
    );

    throw new Error(
      `Failed to check generation status (${identifier}: ${idOrRunId}): ${errorMessage}`
    );
  }
};

/**
 * Retrieves generations with offset-based pagination
 * @param options - Pagination, filtering, and sorting options
 * @returns Paginated result of generations
 */
export const getGenerationsWithOffsetPagination = async (
  options: OffsetPaginationOptions<Prisma.GenerationWhereInput> & {
    includeUser?: boolean;
    includeVoiceProfile?: boolean;
    includeMediaFile?: boolean;
  } = {}
): Promise<
  PaginatedResult<
    Prisma.GenerationGetPayload<{
      include: { user: true; voiceProfile: true; mediaFile: true };
    }>
  >
> => {
  const {
    page = 1,
    pageSize = 10,
    where = {},
    orderBy = { createdAt: "desc" },
    includeUser = true,
    includeVoiceProfile = true,
    includeMediaFile = true,
  } = options;

  const validPage = Math.max(1, page);
  const validPageSize = Math.min(100, Math.max(1, pageSize));

  const skip = (validPage - 1) * validPageSize;

  const [totalCount, data] = await Promise.all([
    db.generation.count({ where }),
    db.generation.findMany({
      skip,
      take: validPageSize,
      where,
      orderBy,
      include: {
        user: includeUser,
        voiceProfile: includeVoiceProfile,
        mediaFile: includeMediaFile,
      },
    }),
  ]);

  const totalPages = Math.ceil(totalCount / validPageSize);

  return {
    data,
    pagination: {
      totalCount,
      pageSize: validPageSize,
      currentPage: validPage,
      totalPages,
      hasNextPage: validPage < totalPages,
      hasPreviousPage: validPage > 1,
    },
  };
};

/**
 * Gets the count of completed generations for a user
 * @param userId - The ID of the user
 * @returns The count of completed generations
 * @throws Error if the count operation fails
 */
export const getCompletedGenerationsCount = async (userId: string) => {
  try {
    return await db.generation.count({
      where: {
        userId,
        status: ContentProcessingStatus.COMPLETED,
      },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(
      `[Generation Service] Count operation failed for userId: ${userId}`,
      { error }
    );

    throw new Error(
      `Failed to count completed generations for user (${userId}): ${errorMessage}. Check server logs for details.`
    );
  }
};

/**
 * Deletes a generation by ID
 * @param id - The ID of the generation to delete
 * @returns The deleted generation
 * @throws Error if the deletion fails
 */
export const deleteGeneration = async (id: string) => {
  try {
    return await db.generation.delete({
      where: { id },
    });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : String(error);

    console.error(
      `[Generation Service] Delete operation failed for id: ${id}`,
      { error }
    );

    throw new Error(
      `Failed to delete generation (${id}): ${errorMessage}. Check server logs for details.`
    );
  }
};

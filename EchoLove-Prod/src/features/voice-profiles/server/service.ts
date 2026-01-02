"use server";

import { db } from "@/lib/clients/db";
import { speechifyAudioProvider } from "@/lib/clients/speechify";
import type { OffsetPaginationOptions, PaginatedResult } from "@/types";
import type { Prisma, VoiceProfile, VoiceProvider } from "@prisma/client";
import { DEFAULT_VOICE_PROVIDER } from "b2v-engine/config/constants";

/**
 * Interface for creating a new voice profile
 */
interface CreateVoiceProfileParams {
  name: string;
  description?: string;
  provider?: VoiceProvider;
  isDefault?: boolean;
  mediaFileId?: string;
  userId: string;
  username: string;
  email: string;
}

/**
 * Interface for updating an existing voice profile
 */
interface UpdateVoiceProfileParams {
  id: string;
  name?: string;
  description?: string;
  provider?: VoiceProvider;
  voiceId?: string;
  isDefault?: boolean;
  mediaFileId?: string;
  userId: string;
  updatedBy: string;
}

/**
 * Interface for voice profile query options
 */
interface VoiceProfileQueryOptions {
  includeUser?: boolean;
  includeMediaFile?: boolean;
  includeGenerations?: boolean | Prisma.VoiceProfile$generationsArgs;
}

/**
 * Creates a new voice profile
 * @param params - Parameters for creating a voice profile
 * @returns The newly created voice profile
 */
export const createVoiceProfile = async (
  params: CreateVoiceProfileParams,
  audio?: Buffer
): Promise<VoiceProfile> => {
  console.info(params);
  if (params.isDefault) {
    await db.voiceProfile.updateMany({
      where: { userId: params.userId, isDefault: true },
      data: { isDefault: false },
    });
  } else {
    const defaultCount = await db.voiceProfile.count({
      where: { userId: params.userId, isDefault: true },
    });
    params.isDefault = defaultCount === 0;
  }

  if (!audio)
    throw new Error("Audio is required for Speechify Voice Provider.");

  const voiceId =
    DEFAULT_VOICE_PROVIDER === "speechify"
      ? await speechifyAudioProvider.createVoiceProfile({
          name: params.name,
          sample: audio,
          consent: {
            fullName: params.username,
            email: params.email,
          },
        })
      : null;

  return await db.voiceProfile.create({
    data: {
      name: params.name,
      description: params.description,
      provider: params.provider,
      voiceId: voiceId,
      isDefault: params.isDefault ?? false,
      userId: params.userId,
      mediaFileId: params.mediaFileId,
      createdBy: params.userId,
    },
  });
};

/**
 * Updates an existing voice profile
 * @param params - Parameters for updating a voice profile
 * @returns The updated voice profile
 */
/**
 * Updates an existing voice profile
 * @param params - Parameters for updating a voice profile
 * @returns The updated voice profile
 */
export const updateVoiceProfile = async (
  params: UpdateVoiceProfileParams
): Promise<VoiceProfile> => {
  return await db.$transaction(async (tx) => {
    if ("isDefault" in params && params.isDefault === true) {
      await tx.voiceProfile.updateMany({
        where: {
          userId: params.userId,
          id: { not: params.id },
          isDefault: true,
        },
        data: { isDefault: false },
      });
    }

    const updatedProfile = await tx.voiceProfile.update({
      where: { id: params.id },
      data: {
        name: params.name,
        description: params.description,
        provider: params.provider,
        voiceId: params.voiceId,
        mediaFileId: params.mediaFileId,
        updatedBy: params.updatedBy,
        updatedAt: new Date(),
        ...("isDefault" in params && { isDefault: params.isDefault }),
      },
    });

    return updatedProfile;
  });
};

/**
 * Retrieves a voice profile by ID
 * @param id - The ID of the voice profile to retrieve
 * @param options - Query options for including related data
 * @returns The voice profile or null if not found
 */
export const getVoiceProfileById = async (
  id: string,
  options: VoiceProfileQueryOptions = {}
) =>
  await db.voiceProfile.findUnique({
    where: { id },
    include: {
      user: options.includeUser || false,
      mediaFile: options.includeMediaFile || false,
      generations: options.includeGenerations || false,
    },
  });

/**
 * Retrieves all default voice profiles (system voices)
 * @param options - Query options for including related data
 * @returns Array of default voice profiles
 */
export const getDefaultVoiceProfile = async (
  options: VoiceProfileQueryOptions = {}
): Promise<Prisma.VoiceProfileGetPayload<{
  include: { mediaFile: true };
}> | null> =>
  await db.voiceProfile.findFirst({
    where: { isDefault: true },
    include: {
      mediaFile: options.includeMediaFile || false,
    },
  });

/**
 * Deletes a voice profile
 * @param id - The ID of the voice profile to delete
 * @returns The deleted voice profile
 */
export const deleteVoiceProfile = async (id: string): Promise<VoiceProfile> => {
  const deletedProfile = await db.voiceProfile.delete({ where: { id } });

  if (deletedProfile.isDefault) {
    const nextProfile = await db.voiceProfile.findFirst({
      where: { userId: deletedProfile.userId },
      orderBy: { createdAt: "asc" },
    });
    if (nextProfile) {
      await db.voiceProfile.update({
        where: { id: nextProfile.id },
        data: { isDefault: true },
      });
    }
  }

  return deletedProfile;
};

/**
 * Logs an analytics event for voice profile actions
 * @param userId - The ID of the user performing the action
 * @param eventType - The type of event (create, update, delete)
 * @param metadata - Additional metadata for the event
 */
export const logVoiceProfileEvent = async (
  userId: string,
  eventType:
    | "VOICE_PROFILE_CREATE"
    | "VOICE_PROFILE_UPDATE"
    | "VOICE_PROFILE_DELETE",
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  metadata?: Record<string, string | number | boolean>
): Promise<void> => {
  try {
    await db.analytics.create({
      data: {
        eventType,
        userId,
        metadata: metadata || {},
      },
    });
  } catch (error) {
    console.error("Failed to log voice profile event:", error);
  }
};

/**
 * Checks if a user can create more voice profiles based on their subscription
 * @param userId - The ID of the user
 * @returns Object containing whether the user can create more profiles and their limits
 */
export const checkVoiceProfileQuota = async (
  userId: string
): Promise<{
  canCreate: boolean;
  currentCount: number;
  maxAllowed: number;
}> => {
  const [user, currentCount] = await Promise.all([
    db.user.findUnique({
      where: { id: userId },
      include: {
        subscription: {
          select: {
            maxVoiceProfiles: true,
          },
        },
      },
    }),
    db.voiceProfile.count({
      where: { userId },
    }),
  ]);
  const maxAllowed = user?.subscription?.maxVoiceProfiles || 1;
  return {
    canCreate: currentCount < maxAllowed,
    currentCount,
    maxAllowed,
  };
};

/**
 * Retrieves voice profiles with offset-based pagination
 * @param options - Pagination, filtering, and sorting options
 * @returns Paginated result of voice profiles
 */
export const getVoiceProfilesWithOffsetPagination = async (
  options: OffsetPaginationOptions<Prisma.VoiceProfileWhereInput> &
    VoiceProfileQueryOptions = {}
): Promise<
  PaginatedResult<
    Prisma.VoiceProfileGetPayload<{
      include: { user: true; mediaFile: true };
    }>
  >
> => {
  const {
    page = 1,
    pageSize = 25,
    where = {},
    orderBy = { createdAt: "desc" },
    includeUser = true,
    includeMediaFile = true,
  } = options;

  const validPage = Math.max(1, page);
  const validPageSize = Math.min(100, Math.max(1, pageSize));

  const skip = (validPage - 1) * validPageSize;

  const [totalCount, data] = await Promise.all([
    db.voiceProfile.count({ where }),
    db.voiceProfile.findMany({
      skip,
      take: validPageSize,
      where,
      orderBy,
      include: {
        user: includeUser,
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

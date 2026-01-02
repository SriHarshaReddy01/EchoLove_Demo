import { clerk } from "@/lib/clients/clerk";
import { db } from "@/lib/clients/db";
import type { StorageFileType } from "@/lib/clients/r2";
import { deleteAllByPrefix } from "@/lib/clients/s3";
import { subscriptionPresets } from "@/lib/config/subscription-presets";
import { env } from "@/lib/env";
import { extractEmails } from "@/lib/utils";
import type { InviteUserInput } from "@/lib/validations/user";
import type { OffsetPaginationOptions, PaginatedResult } from "@/types";
import type { Invitation } from "@clerk/nextjs/server";
import {
  ContentProcessingStatus,
  type Subscription,
  SubscriptionStatus,
  SubscriptionTier,
  type User,
  UserRole,
} from "@prisma/client";

export type CreateUserInput = {
  id: string;
  avatar?: string | null;
  username?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  phoneNumber?: string;
  hasPrivacyConsent?: boolean;
  publicMetadata?: Record<string, unknown>;
};

export type UpdateUserInput = {
  email?: string | null;
  avatar?: string | null;
  firstName?: string | null;
  username?: string | null;
  lastName?: string | null;
  phoneNumber?: string;
};

export type ClerkUserData = {
  id: string;
  email_addresses: Array<{ email_address: string }>;
  username: string | null;
  first_name: string | null;
  last_name: string | null;
  profile_image_url: string | null;
  phone_numbers: Array<{ phone_number: string }>;
};

export const createUser = async (input: CreateUserInput): Promise<User> => {
  try {
    const subscriptionPreset =
      subscriptionPresets[
        (input.publicMetadata as { subscriptionTier: SubscriptionTier })
          ?.subscriptionTier ?? SubscriptionTier.FREE
      ];
    return await db.user.create({
      data: {
        id: input.id,
        email: input.email,
        firstName: input.firstName,
        username: input.username,
        lastName: input.lastName,
        avatar: input.avatar,
        phoneNumber: input.phoneNumber,
        subscription: {
          create: {
            tier: subscriptionPreset.tier,
            maxVoiceProfiles: subscriptionPreset.maxVoiceProfiles,
            maxGenerations: subscriptionPreset.maxGenerations,
            status: SubscriptionStatus.ACTIVE,
          },
        },
      },
    });
  } catch (error) {
    throw new Error(
      `User creation failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const updateUser = async (
  id: string,
  input: UpdateUserInput
): Promise<User> => {
  try {
    return await db.user.update({
      where: { id },
      data: {
        email: input.email,
        firstName: input.firstName,
        username: input.username,
        lastName: input.lastName,
        avatar: input.avatar,
        phoneNumber: input.phoneNumber,
      },
    });
  } catch (error) {
    throw new Error(
      `User update failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const deleteUser = async (userId: string) => {
  try {
    const subscription = await db.subscription.findUnique({
      where: { userId },
    });

    await Promise.all([
      subscription
        ? db.payment.deleteMany({ where: { subscriptionId: subscription.id } })
        : Promise.resolve(),
      db.subscription.deleteMany({ where: { userId } }),
      db.analytics.deleteMany({ where: { userId } }),
      db.generation.deleteMany({ where: { userId } }),
      db.voiceProfile.deleteMany({ where: { userId } }),
      db.user.delete({ where: { id: userId } }),
    ]);
  } catch (error) {
    throw new Error(
      `User deletion failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const getUser = async (id: string) =>
  await db.user.findFirst({
    where: { id },
  });

export const getUserByClerkId = async (id: string) =>
  await db.user.findFirst({
    where: { id },
    include: {
      voiceProfiles: true,
      generations: true,
      subscription: true,
    },
  });

export const getUserByEmail = async (email: string): Promise<User | null> =>
  db.user.findFirst({
    where: { email },
  });

export const formatUserForClient = (user: User) => ({
  id: user.id,
  email: user.email,
  name: `${user.firstName} ${user.lastName}`.trim(),
  avatar: user.avatar,
  meta: {
    createdAt: user.createdAt.toISOString(),
    lastUpdated: user.updatedAt.toISOString(),
  },
});

export const checkUserExists = async (id: string): Promise<boolean> => {
  const user = await db.user.findFirst({
    where: { id },
    select: { id: true },
  });
  return !!user;
};

export const createUserFromClerk = async (data: ClerkUserData): Promise<User> =>
  createUser({
    id: data.id,
    email: data.email_addresses[0].email_address,
    firstName: data.first_name ?? undefined,
    username: data.username ?? undefined,
    lastName: data.last_name ?? undefined,
    avatar: data.profile_image_url ?? undefined,
    phoneNumber: data.phone_numbers[0]?.phone_number,
  });

export const updateUserFromClerk = async (data: ClerkUserData): Promise<User> =>
  updateUser(data.id, {
    email: data.email_addresses[0].email_address,
    firstName: data.first_name ?? undefined,
    lastName: data.last_name ?? undefined,
    username: data.username ?? undefined,
    avatar: data.profile_image_url ?? undefined,
    phoneNumber: data.phone_numbers[0]?.phone_number,
  });

export const deleteUserFromClerk = async (clerkId: string) =>
  deleteUser(clerkId);

export const getUsersWithOffsetPagination = async (
  options: OffsetPaginationOptions<Partial<User>> = {}
): Promise<PaginatedResult<User & { subscription: Subscription | null }>> => {
  const {
    page = 1,
    pageSize = 10,
    where = {},
    orderBy = { createdAt: "desc" },
  } = options;

  const validPage = Math.max(1, page);
  const validPageSize = Math.min(100, Math.max(1, pageSize));
  const skip = (validPage - 1) * validPageSize;

  const [totalCount, data] = await Promise.all([
    db.user.count({ where }),
    db.user.findMany({
      skip,
      take: validPageSize,
      where,
      orderBy,
      include: {
        subscription: true,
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

export const inviteUsers = async (payload: InviteUserInput): Promise<void> => {
  const emails = extractEmails(payload.emailAddresses);
  const invitePromises: Promise<Invitation>[] = [];
  for (const emailAddress of emails) {
    invitePromises.push(
      clerk.invitations.createInvitation({
        emailAddress,
        redirectUrl: `${env.NEXT_PUBLIC_WEB_URL}/sign-up`,
        publicMetadata: {
          subscriptionTier: payload.subscriptionTier,
        },
        ignoreExisting: true,
      })
    );
  }

  await Promise.all(invitePromises);
};

export const getUserInvitations = async () =>
  await clerk.invitations.getInvitationList({
    limit: 100,
    status: "pending",
  });

export const updateUserSubscriptionTier = async (
  userId: string,
  tier: SubscriptionTier
): Promise<Subscription> => {
  const preset = subscriptionPresets[tier];
  if (!preset) throw new Error(`Invalid subscription tier: ${tier}`);

  const subscription = await db.subscription.findUnique({
    where: { userId },
  });
  if (!subscription) throw new Error("Subscription not found for user");

  return db.subscription.update({
    where: { userId },
    data: {
      tier,
      maxVoiceProfiles: preset.maxVoiceProfiles,
      maxGenerations: preset.maxGenerations,
    },
  });
};

export const updateSubscriptionStatus = async (
  userId: string,
  status: SubscriptionStatus
): Promise<Subscription> => {
  const subscription = await db.subscription.findUnique({
    where: { userId },
  });
  if (!subscription) throw new Error("Subscription not found for user");

  return db.subscription.update({
    where: { userId },
    data: { status },
  });
};

export const updateUserRole = async (
  userId: string,
  role: UserRole
): Promise<User> => {
  try {
    const user = await db.user.findFirst({
      where: { id: userId },
    });
    if (!user) throw new Error("User not found");

    return await db.user.update({
      where: { id: userId },
      data: { role },
    });
  } catch (error) {
    throw new Error(
      `User role update failed: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

export const getUserRole = async (userId: string): Promise<UserRole> => {
  const user = await db.user.findFirst({ where: { id: userId } });
  return user?.role ?? UserRole.BASIC_MEMBER;
};

export type SubscriptionDetails = {
  tier: SubscriptionTier;
  tierName: string;
  status: SubscriptionStatus;
  maxGenerations: number;
  maxVoiceProfiles: number;
  usedGenerations?: number;
  usedVoiceProfiles?: number;
};

/**
 * Retrieves subscription details for a given user.
 *
 * When options.includeUsage is true, only the count of failed generations is fetched
 * (along with the total count of voice profiles) to compute usage.
 *
 * @param userId - The unique identifier of the user.
 * @param options - Optional flags for including computed usage metrics.
 * @returns A promise resolving to the user’s subscription details.
 * @throws Error if the user or subscription record is missing or invalid.
 */
export const fetchUserSubscriptionDetails = async (
  userId: string,
  options?: { includeUsage?: boolean }
): Promise<SubscriptionDetails> => {
  const subscriptionRecordPromise = db.user.findUnique({
    where: { id: userId },
    select: {
      subscription: true,
    },
  });

  let completedGenerationsCountPromise: Promise<number> | undefined;
  let totalVoiceProfilesCountPromise: Promise<number> | undefined;

  if (options?.includeUsage) {
    completedGenerationsCountPromise = db.generation.count({
      where: {
        userId,
        status: ContentProcessingStatus.COMPLETED,
      },
    });

    totalVoiceProfilesCountPromise = db.voiceProfile.count({
      where: { userId },
    });
  }

  // Execute queries concurrently for performance.
  const [
    userRecord,
    completedGenerationsCount = 0,
    totalVoiceProfilesCount = 0,
  ] = await Promise.all([
    subscriptionRecordPromise,
    completedGenerationsCountPromise ?? Promise.resolve(0),
    totalVoiceProfilesCountPromise ?? Promise.resolve(0),
  ]);

  if (!userRecord || !userRecord.subscription) {
    throw new Error(
      `User (${userId}) not found or missing subscription. Ensure the user has an active subscription.`
    );
  }

  const subscriptionRecord = userRecord.subscription;
  const subscriptionPreset = subscriptionPresets[subscriptionRecord.tier];
  if (!subscriptionPreset) {
    throw new Error(
      `Unknown subscription tier: ${subscriptionRecord.tier}. Please verify the subscription configuration.`
    );
  }

  return {
    tier: subscriptionRecord.tier,
    tierName: subscriptionPreset.name,
    status: subscriptionRecord.status,
    maxGenerations: subscriptionRecord.maxGenerations,
    maxVoiceProfiles: subscriptionRecord.maxVoiceProfiles,
    usedGenerations: options?.includeUsage
      ? completedGenerationsCount
      : undefined,
    usedVoiceProfiles: options?.includeUsage
      ? totalVoiceProfilesCount
      : undefined,
  };
};

/**
 * Deletes all files in a user's storage folder
 *
 * @param userId - The user's ID
 * @param fileType - Optional specific file type to filter and delete
 * @returns Number of files deleted
 */
export const deleteUserStorage = async (
  userId: string,
  fileType?: StorageFileType
): Promise<number> => {
  try {
    if (!userId) {
      throw new Error("User ID is required to delete storage");
    }

    const prefix = fileType
      ? `users/${userId}/${fileType}/`
      : `users/${userId}/`;

    return await deleteAllByPrefix(prefix);
  } catch (error) {
    throw new Error(
      `Failed to delete user storage: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

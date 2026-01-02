import {
  fetchUserSubscriptionDetails,
  getUser,
} from "@/features/auth/server/service";
import { mediaService } from "@/features/media/server/service";
import {
  createForbiddenError,
  createInternalServerError,
  createNotFoundError,
  createUnauthorizedError,
  createValidationError,
} from "@/lib/errors";
import { joinParts } from "@/lib/utils";
import { paginationSchema } from "@/lib/validations/pagination";
import { voiceProfileFormSchema } from "@/lib/validations/voice-profile";
import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { SubscriptionStatus } from "@prisma/client";
import { Hono } from "hono";
import { z } from "zod";
import {
  createVoiceProfile,
  deleteVoiceProfile,
  getVoiceProfileById,
  getVoiceProfilesWithOffsetPagination,
  updateVoiceProfile,
} from "./service";
import { revalidatePath } from "next/cache";

const schema = {
  create: voiceProfileFormSchema
    .omit({ file: true })
    .extend({ fileId: z.string({ message: "Media file is required" }) }),

  update: voiceProfileFormSchema
    .omit({ file: true })
    .extend({ fileId: z.string().optional() })
    .partial(),

  idParam: z.object({
    id: z.string(),
  }),

  queryParams: paginationSchema,
};

/**
 * Deletes an orphan file if it exists.
 *
 * @param {string} fileId - The ID of the file to delete.
 */
const cleanupOrphanFile = async (fileId: string): Promise<void> => {
  try {
    await mediaService.deleteMediaFile(fileId);
  } catch (deleteError) {
    console.error("Failed to remove orphan file:", deleteError);
  }
};

export const voiceProfileRoutes = new Hono()
  .post("", zValidator("json", schema.create), async (c) => {
    const auth = getAuth(c);
    if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
    const currentUser = await getUser(auth.userId);

    const { fileId, ...data } = c.req.valid("json");
    try {
      if (!fileId) {
        return c.json(
          ...createValidationError(
            "File is required. Please upload a media file first."
          )
        );
      }

      const subscriptionDetails = await fetchUserSubscriptionDetails(
        auth.userId,
        { includeUsage: true }
      );

      if (
        subscriptionDetails.status !== SubscriptionStatus.ACTIVE &&
        subscriptionDetails.status !== SubscriptionStatus.TRIALING
      ) {
        await cleanupOrphanFile(fileId);
        return c.json(
          ...createForbiddenError(
            "Your subscription is inactive. Please renew your subscription to perform this action.",
            {
              subscriptionStatus: subscriptionDetails.status,
            },
            "SUBSCRIPTION_INACTIVE"
          )
        );
      }

      const usedVoiceProfiles = subscriptionDetails.usedVoiceProfiles || 0;
      if (usedVoiceProfiles >= subscriptionDetails.maxVoiceProfiles) {
        await cleanupOrphanFile(fileId);
        return c.json(
          ...createForbiddenError(
            `You have reached the maximum limit of ${subscriptionDetails.maxVoiceProfiles} voice profile(s)`,
            {
              voiceProfilesUsed: usedVoiceProfiles,
              maxVoiceProfiles: subscriptionDetails.maxVoiceProfiles,
              status: subscriptionDetails.status,
              tier: subscriptionDetails.tier,
              tierName: subscriptionDetails.tierName,
            },
            "VOICE_PROFILES_LIMIT_EXCEEDED"
          )
        );
      }

      const audioFile = await mediaService.getFile(fileId);

      if (!audioFile)
        return c.json(...createNotFoundError("MediaFile", fileId));

      const profile = await createVoiceProfile(
        {
          ...data,
          mediaFileId: fileId,
          userId: auth.userId,
          username:
            currentUser?.username ||
            joinParts([currentUser?.firstName, currentUser?.lastName]) ||
            (currentUser?.email ? currentUser.email.split("@")[0] : ""),
          email: currentUser?.email ?? "",
        },
        audioFile.file
      );

      audioFile.cleanup();

      return c.json({ id: profile.id, status: "created" }, 201);
    } catch (err) {
      console.error({
        message: "Voice profile creation failed",
        error: err instanceof Error ? err.message : String(err),
      });

      await cleanupOrphanFile(fileId);

      return c.json(
        ...createInternalServerError({
          message: "Failed to create voice profile",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  })

  .get("/:id", zValidator("param", schema.idParam), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const { id } = c.req.valid("param");
      const profile = await getVoiceProfileById(id, {
        includeUser: true,
        includeMediaFile: true,
      });

      if (!profile) return c.json(...createNotFoundError("Voice profile", id));

      if (profile.userId !== auth.userId)
        return c.json(
          ...createUnauthorizedError("Access denied to this voice profile")
        );

      return c.json(profile);
    } catch (err) {
      console.error({
        message: "Voice profile fetch failed",
        error: err instanceof Error ? err.message : String(err),
      });

      const [errRes, status] = createInternalServerError({
        message: "Failed to retrieve voice profile",
        error: err instanceof Error ? err.message : "Unknown error",
      });

      return c.json(errRes, status);
    }
  })

  .patch(
    "/:id",
    zValidator("param", schema.idParam),
    zValidator("json", schema.update),
    async (c) => {
      try {
        const auth = getAuth(c);
        if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

        const { id } = c.req.valid("param");
        const updates = c.req.valid("json");

        const profile = await getVoiceProfileById(id);

        if (!profile)
          return c.json(...createNotFoundError("Voice profile", id));

        if (profile.userId !== auth.userId)
          return c.json(
            ...createUnauthorizedError("Cannot update another user's profile")
          );

        let oldMediaFileId: string | undefined;

        if (
          updates.fileId &&
          profile.mediaFile &&
          profile.mediaFile?.id !== updates.fileId
        ) {
          if (!(await mediaService.fileExistsInDbAndStorage(updates.fileId))) {
            return c.json(...createNotFoundError("MediaFile", updates.fileId));
          }
          oldMediaFileId = profile.mediaFile.id;
        }

        const updated = await updateVoiceProfile({
          ...updates,
          updatedBy: auth.userId,
          userId: auth.userId,
          id,
        });

        if (oldMediaFileId) await mediaService.deleteFile(oldMediaFileId);

        return c.json({ id: updated.id, status: "updated" });
      } catch (err) {
        console.error({
          message: "Voice profile update failed",
          error: err instanceof Error ? err.message : String(err),
        });

        const [errRes, status] = createInternalServerError({
          message: "Failed to update voice profile",
          error: err instanceof Error ? err.message : "Unknown error",
        });

        return c.json(errRes, status);
      }
    }
  )

  .delete("/:id", zValidator("param", schema.idParam), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const { id } = c.req.valid("param");

      const profile = await getVoiceProfileById(id, {
        includeMediaFile: true,
        includeGenerations: {
          select: {
            id: true,
          },
        },
      });

      if (!profile) return c.json(...createNotFoundError("Voice profile", id));
      if (profile.userId !== auth.userId && !profile.isDefault)
        c.json(
          ...createUnauthorizedError("Cannot delete another user's profile")
        );

      if (profile.generations.length > 0)
        return c.json(
          ...createValidationError(
            "Cannot delete voice profile that is in use by blog posts",
            { audioCount: profile.generations.length }
          )
        );

      if (!profile.mediaFile?.id)
        throw new Error(
          `Media file not found for profile with ID: ${profile.id}`
        );

      await Promise.all([
        mediaService.deleteFile(profile.mediaFile.id),
        deleteVoiceProfile(id),
      ]);

      return c.json({ status: "deleted" }, 200);
    } catch (err) {
      console.error({
        message: "Voice profile deletion failed",
        error: err instanceof Error ? err.message : String(err),
      });

      const [errRes, status] = createInternalServerError({
        message: "Failed to delete voice profile",
        error: err instanceof Error ? err.message : "Unknown error",
      });

      return c.json(errRes, status);
    }
  })

  .get("", zValidator("query", schema.queryParams), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const { page, pageSize } = c.req.valid("query");

      const result = await getVoiceProfilesWithOffsetPagination({
        page,
        pageSize,
        where: {
          userId: auth.userId,
        },
      });

      return c.json(result);
    } catch (err) {
      console.error({
        message: "Voice profile listing failed",
        error: err instanceof Error ? err.message : String(err),
      });

      const [errRes, status] = createInternalServerError({
        message: "Failed to list voice profiles",
        error: err instanceof Error ? err.message : "Unknown error",
      });

      return c.json(errRes, status);
    }
  });

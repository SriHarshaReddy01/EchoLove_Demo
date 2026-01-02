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
} from "@/lib/errors";
import { metaTagsSchema } from "@/lib/validations/link";
import {
  blog2voiceTask
} from "@/trigger/article-voice-synthesis";
import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { ContentProcessingStatus, SubscriptionStatus } from "@prisma/client";
import { SUPPORTED_LANGUAGES } from "b2v-engine/config/constants";
import type { Language } from "b2v-engine/types";
import { Hono } from "hono";
import { z } from "zod";
import {
  createGeneration,
  deleteGeneration,
  getGenerationById,
  getGenerationStatus,
} from "./service";

const schema = {
  generate: z.object({
    url: z.string().url("Please provide a valid URL"),
    voiceProfileId: z.string(),
    language: z.enum(
      SUPPORTED_LANGUAGES as [Language, Language, ...Language[]]
    ),
    metatags: metaTagsSchema,
  }),

  getAudio: z.object({
    id: z.string(),
  }),

  idParam: z.object({
    id: z.string(),
  }),
};

export const generationsRoute = new Hono()
  .post("/new", zValidator("json", schema.generate), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
      const currentUser = await getUser(auth.userId);

      if (!currentUser)
        throw new Error(`Unable to find user with Clerk ID ${auth.userId}`);

      const subscriptionDetails = await fetchUserSubscriptionDetails(
        currentUser.id,
        { includeUsage: true }
      );

      if (
        subscriptionDetails.status !== SubscriptionStatus.ACTIVE &&
        subscriptionDetails.status !== SubscriptionStatus.TRIALING
      ) {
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

      const usedGenerations = subscriptionDetails.usedGenerations || 0;
      if (usedGenerations >= subscriptionDetails.maxGenerations) {
        return c.json(
          ...createForbiddenError(
            `You have reached the maximum limit of ${subscriptionDetails.maxGenerations} generation(s)`,
            {
              generationsUsed: usedGenerations,
              maxGenerations: subscriptionDetails.maxGenerations,
              status: subscriptionDetails.status,
              tier: subscriptionDetails.tier,
              tierName: subscriptionDetails.tierName,
            },
            "GENERATIONS_LIMIT_EXCEEDED"
          )
        );
      }

      const { url, voiceProfileId, language, metatags } = c.req.valid("json");

      const generation = await createGeneration({
        url,
        language: language ?? "en-US",
        userId: auth.userId,
        voiceProfileId,
        og: metatags,
      });

      await blog2voiceTask.trigger({
        generationId: generation.id,
      });

      return c.json({ success: true, generationId: generation.id }, 200);
    } catch (err) {
      console.error({
        message: "Blog to voice generation failed",
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });

      return c.json(
        ...createInternalServerError({
          message: "Failed to process blog post. Please try again later.",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  })
  .post("/:idOrRunId/retry", async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const idOrRunId = c.req.param("idOrRunId");

      const generation = await getGenerationById(idOrRunId, {
        includeRelations: false,
      });

      if (!generation)
        return c.json(...createNotFoundError("Generation", idOrRunId));

      if (generation.userId !== auth.userId) {
        return c.json(
          ...createUnauthorizedError(
            "You don't have permission to access this audio generation"
          )
        );
      }

      if (generation.status !== ContentProcessingStatus.FAILED) {
        return c.json(
          ...createForbiddenError("Only failed generations can be retried")
        );
      }

      const currentUser = await getUser(auth.userId);
      if (!currentUser)
        throw new Error(`Unable to find user with Clerk ID ${auth.userId}`);

      const subscriptionDetails = await fetchUserSubscriptionDetails(
        currentUser.id,
        { includeUsage: true }
      );

      if (
        subscriptionDetails.status !== SubscriptionStatus.ACTIVE &&
        subscriptionDetails.status !== SubscriptionStatus.TRIALING
      ) {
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

      const usedGenerations = subscriptionDetails.usedGenerations || 0;
      if (usedGenerations >= subscriptionDetails.maxGenerations) {
        return c.json(
          ...createForbiddenError(
            `You have reached the maximum limit of ${subscriptionDetails.maxGenerations} generation(s)`,
            {
              generationsUsed: usedGenerations,
              maxGenerations: subscriptionDetails.maxGenerations,
              status: subscriptionDetails.status,
              tier: subscriptionDetails.tier,
              tierName: subscriptionDetails.tierName,
            },
            "GENERATIONS_LIMIT_EXCEEDED"
          )
        );
      }

      const newGeneration = await createGeneration({
        url: generation.originalUrl,
        language: generation.language as Language,
        userId: auth.userId,
        voiceProfileId: generation.voiceProfileId,
        og: {
          title: generation.ogTitle || "",
          description: generation.ogDescription || "",
          image: generation.ogImageUrl,
          author: generation.ogAuthor,
          publishedDate: generation.ogPublishedDate,
        },
      });

      await blog2voiceTask.trigger({
        generationId: newGeneration.id,
      });
      return c.json({ success: true, generationId: newGeneration.id }, 200);
    } catch (err) {
      console.error({
        message: "Blog to voice generation retry failed",
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });
      return c.json(
        ...createInternalServerError({
          message: "Failed to retry audio generation. Please try again later.",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  })
  .get("/:idOrRunId", async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const idOrRunId = c.req.param("idOrRunId");

      const generation = await getGenerationById(idOrRunId);
      if (!generation)
        return c.json(...createNotFoundError("Generation", idOrRunId));

      if (generation.userId !== auth.userId)
        return c.json(
          ...createUnauthorizedError(
            "You don't have permission to access this audio generation"
          )
        );

      return c.json(generation, 200);
    } catch (err) {
      console.error({
        message: "Failed to fetch audio generation",
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });

      return c.json(
        ...createInternalServerError({
          message: "We couldn't retrieve this audio generation at the moment",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  })

  .get("/:idOrRunId/status", async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const idOrRunId = c.req.param("idOrRunId");

      const generation = await getGenerationStatus(idOrRunId);
      if (!generation)
        return c.json(...createNotFoundError("Generation", idOrRunId));

      const isOwner = generation.userId === auth.userId;

      if (!isOwner)
        return c.json(
          ...createUnauthorizedError(
            "You don't have permission to access this audio generation"
          )
        );

      return c.json(
        {
          id: generation.id,
          status: generation.status,
          errorDetails: generation.errorDetails,
          isComplete: generation.status === ContentProcessingStatus.COMPLETED,
          hasError: generation.status === ContentProcessingStatus.FAILED,
          mediaFileId: generation.mediaFileId,
        },
        200
      );
    } catch (err) {
      console.error({
        message: "Failed to check audio generation status",
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });

      return c.json(
        ...createInternalServerError({
          message: "We couldn't check this generation's status at the moment",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  })

  .delete("/:id", zValidator("param", schema.idParam), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const { id } = c.req.valid("param");

      const generation = await getGenerationById(id);
      if (!generation) return c.json(...createNotFoundError("Generation", id));

      if (generation.userId !== auth.userId) {
        return c.json(
          ...createUnauthorizedError(
            "You don't have permission to delete this audio generation"
          )
        );
      }

      const mediaDeletePromise = generation.mediaFileId
        ? mediaService.deleteFile(generation.mediaFileId)
        : Promise.resolve();

      await Promise.all([deleteGeneration(id), mediaDeletePromise]);

      return c.json({ status: "deleted" }, 200);
    } catch (err) {
      console.error({
        message: "Generation deletion failed",
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });

      return c.json(
        ...createInternalServerError({
          message: "Failed to delete audio generation. Please try again later.",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  });

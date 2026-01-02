import { STORAGE_FILE_TYPES } from "@/lib/clients/r2";
import {
  createInternalServerError,
  createNotFoundError,
  createUnauthorizedError,
} from "@/lib/errors";
import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { Hono } from "hono";
import { z } from "zod";
import { mediaService } from "./service";

const schema = {
  upload: z.object({
    filename: z.string().min(1, "Filename must not be empty"),
    contentType: z.string().min(1, "Content type must not be empty"),
    fileType: z.enum(STORAGE_FILE_TYPES, {
      errorMap: () => ({ message: "Invalid file type specified" }),
    }),
    fileSize: z.number().positive().optional(),
    metadata: z.record(z.unknown()).optional(),
  }),

  view: z.object({
    fileId: z.string(),
    expiresIn: z.number().positive().optional(),
  }),
};

export const mediaRoute = new Hono()
  .post(
    "/presigned-upload-url",
    zValidator("json", schema.upload),
    async (c) => {
      try {
        console.info("CHECKPOINT 1");
        const auth = getAuth(c);
        if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
        const payload = c.req.valid("json");

        console.info("CHECKPOINT 2");

        const url = await mediaService.generatePresignedUploadUrl({
          ...payload,
          userId: auth.userId,
        });

        console.info("CHECKPOINT 3");

        return c.json(url, 200);
      } catch (err) {
        console.info("CHECKPOINT 4");
        console.error({
          message: "Upload URL generation failed",
          error: err instanceof Error ? err.message : String(err),
          stack: err instanceof Error ? err.stack : undefined,
        });

        const [errPayload, status] = createInternalServerError({
          message: "Failed to generate upload URL. Please try again later.",
          error: err instanceof Error ? err.message : "Unknown error",
        });

        return c.json(errPayload, status);
      }
    }
  )
  .post("/presigned-view-url", zValidator("json", schema.view), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const { fileId, expiresIn } = c.req.valid("json");
      const media = await mediaService.getMediaFile(fileId);

      if (!media) return c.json(...createNotFoundError("Media", fileId));

      if (media.createdBy !== auth.userId)
        return c.json(
          ...createUnauthorizedError("Access denied. View only your uploads.")
        );

      const viewUrl = await mediaService.generatePresignedViewUrl(
        media.key,
        expiresIn
      );

      return c.json({ presignedUrl: viewUrl }, 200);
    } catch (err) {
      console.error({
        message: "View URL generation failed",
        error: err instanceof Error ? err.message : String(err),
        stack: err instanceof Error ? err.stack : undefined,
      });

      const [errPayload, status] = createInternalServerError({
        message: "Failed to generate view URL. Please try again later.",
        error: err instanceof Error ? err.message : "Unknown error",
      });

      return c.json(errPayload, status);
    }
  });

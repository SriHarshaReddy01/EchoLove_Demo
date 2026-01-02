import { clerkMiddleware } from "@hono/clerk-auth";
import { Hono } from "hono";
import { handle } from "hono/vercel";

import { userRoutes } from "@/features/auth/server/routes";
import { generationsRoute } from "@/features/generations/server/routes";
import { mediaRoute } from "@/features/media/server/routes";
import { voiceProfileRoutes } from "@/features/voice-profiles/server/routes";
import { env } from "@/lib/env";
import { createInternalServerError } from "@/lib/errors";
import { extractMetaTags } from "@/lib/utils/metatags";
import { getUrlQuerySchema } from "@/lib/validations/link";
import { zValidator } from "@hono/zod-validator";

const app = new Hono().basePath("/api");

app.use(
  "*",
  clerkMiddleware({
    secretKey: env.CLERK_SECRET_KEY,
    publishableKey: env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
  })
);

// eslint-disable-next-line @typescript-eslint/no-unused-vars
const routes = app
  .route("/voice-profiles", voiceProfileRoutes)
  .route("/media", mediaRoute)
  .route("/generations", generationsRoute)
  .route("/users", userRoutes)
  .get("/metatags", zValidator("query", getUrlQuerySchema), async (c) => {
    try {
      const query = c.req.valid("query");
      const data = await extractMetaTags(query.url);
      return c.json(data);
    } catch (err) {
      console.error({
        message: "Metadata retrieval failed",
        error: err instanceof Error ? err.message : String(err),
      });
      return c.json(
        ...createInternalServerError({
          message: "Failed to fetch metadata",
          error: err instanceof Error ? err.message : "Unknown error",
        })
      );
    }
  });

type AppType = typeof routes;

const GET = handle(app);
const POST = handle(app);
const PUT = handle(app);
const PATCH = handle(app);
const DELETE = handle(app);

export { DELETE, GET, PATCH, POST, PUT };
export type { AppType };

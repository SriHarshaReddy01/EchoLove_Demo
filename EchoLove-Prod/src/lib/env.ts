import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";
import { appName } from "./config";

const server = {
  DATABASE_URL: z
    .string()
    .url()
    .refine(
      (str) => str.startsWith("mongodb://") || str.startsWith("mongodb+srv://"),
      "Provide a valid MongoDB connection string"
    ),
  CLERK_SECRET_KEY: z.string().min(1).startsWith("sk_"),
  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  SPEECHIFY_API_KEY: z.string(),

  OPENAI_API_KEY: z.string().startsWith("sk-proj-", {
    message:
      "OPENAI_API_KEY must be a valid OpenAI API key starting with 'sk-proj-'",
  }),
  FIRECRAWL_API_KEY: z.string().startsWith("fc-", {
    message:
      "FIRECRAWL_API_KEY must be a valid FireCrawl API key starting with 'fc-'",
  }),
  ZYPHRA_API_KEY: z.string().startsWith("zsk-", {
    message:
      "ZYPHRA_API_KEY must be a valid Zyphra API key starting with 'zsk-'",
  }),

  CLERK_WEBHOOK_SECRET: z.string().min(1).startsWith("whsec_").optional(),
  CLOUDFLARE_ACCESS_KEY_ID: z.string(),
  CLOUDFLARE_SECRET_ACCESS_KEY: z.string(),
  CLOUDFLARE_R2_BUCKET: z.string(),
  CLOUDFLARE_ACCOUNT_ID: z.string(),

  TRIGGER_PROJECT_ID: z.string().startsWith("proj_"),
  TRIGGER_SECRET_KEY: z.string().startsWith("tr_"),
};

const client = {
  NEXT_PUBLIC_WEB_URL: z.string().url(),
  NEXT_PUBLIC_APP_NAME: z.string().default("EchoLove").optional(),
  NEXT_PUBLIC_CLERK_SIGN_IN_URL: z.string().min(1).startsWith("/"),
  NEXT_PUBLIC_CLERK_SIGN_UP_URL: z.string().min(1).startsWith("/"),
  NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY: z.string().min(1).startsWith("pk_"),
  NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL: z.string().min(1).startsWith("/"),
  NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL: z
    .string()
    .min(1)
    .startsWith("/"),
};

const env = createEnv({
  client,
  server,
  runtimeEnv: {
    CLERK_WEBHOOK_SECRET: process.env.CLERK_WEBHOOK_SECRET,
    DATABASE_URL: process.env.DATABASE_URL,
    TRIGGER_PROJECT_ID: process.env.TRIGGER_PROJECT_ID,
    TRIGGER_SECRET_KEY: process.env.TRIGGER_SECRET_KEY,
    NODE_ENV: process.env.NODE_ENV,
    CLERK_SECRET_KEY: process.env.CLERK_SECRET_KEY,
    OPENAI_API_KEY: process.env.OPENAI_API_KEY,
    SPEECHIFY_API_KEY: process.env.SPEECHIFY_API_KEY,
    FIRECRAWL_API_KEY: process.env.FIRECRAWL_API_KEY,
    ZYPHRA_API_KEY: process.env.ZYPHRA_API_KEY,
    CLOUDFLARE_ACCESS_KEY_ID: process.env.CLOUDFLARE_ACCESS_KEY_ID,
    CLOUDFLARE_SECRET_ACCESS_KEY: process.env.CLOUDFLARE_SECRET_ACCESS_KEY,
    CLOUDFLARE_R2_BUCKET: process.env.CLOUDFLARE_R2_BUCKET,
    CLOUDFLARE_ACCOUNT_ID: process.env.CLOUDFLARE_ACCOUNT_ID,
    NEXT_PUBLIC_WEB_URL: process.env.NEXT_PUBLIC_WEB_URL,
    NEXT_PUBLIC_APP_NAME: process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_CLERK_SIGN_IN_URL: process.env.NEXT_PUBLIC_CLERK_SIGN_IN_URL,
    NEXT_PUBLIC_CLERK_SIGN_UP_URL: process.env.NEXT_PUBLIC_CLERK_SIGN_UP_URL,
    NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY:
      process.env.NEXT_PUBLIC_CLERK_PUBLISHABLE_KEY,
    NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL:
      process.env.NEXT_PUBLIC_CLERK_AFTER_SIGN_IN_URL,
    NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL:
      process.env.NEXT_PUBLIC_CLERK_SIGN_UP_FORCE_REDIRECT_URL,
  },
});

export { env };

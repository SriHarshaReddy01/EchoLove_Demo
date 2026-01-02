import { getUrlFromString, isValidUrl } from "@/lib/utils";
import { z } from "zod";

export const parseUrlSchema = z
  .string()
  .min(1, { message: "Input a URL to get started" })
  .transform((v) => getUrlFromString(v))
  .refine((v) => isValidUrl(v), { message: "Invalid URL" });

export const getUrlQuerySchema = z.object({
  url: parseUrlSchema,
});

export const metaTagsSchema = z.object({
  title: z.string(),
  description: z.string(),
  image: z.string().nullable(),
  author: z.string().nullable(),
  publishedDate: z
    .union([
      z
        .string()
        .refine((val) => !Number.isNaN(new Date(val).getTime()), {
          message: "Invalid date string",
        }),
      z.date(),
    ])
    .nullable(),
});

export type Metatags = z.infer<typeof metaTagsSchema>;

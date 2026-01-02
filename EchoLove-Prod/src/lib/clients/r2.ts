import { S3Client } from "@aws-sdk/client-s3";
import { env } from "../env";

export const STORAGE_FILE_TYPES = [
  "voice-sample",
  "voice-profile",
  "generated-audio",
  "blog-attachment",
] as const;

export type StorageFileType = (typeof STORAGE_FILE_TYPES)[number];

export type StoragePathOptions = {
  userId?: string;
  fileType: StorageFileType;
  isDefault?: boolean;
  filename: string;
};

const PATH_REGEX = /\/?$/;

/**
 * Generates a structured storage path for R2 bucket objects
 * @param options Configuration for path generation
 * @returns Full object key including path and filename
 */
export const buildStoragePath = ({
  userId,
  fileType,
  isDefault = false,
  filename,
}: StoragePathOptions): string => {
  const basePath = (() => {
    switch (true) {
      case isDefault:
        return `system/defaults/${fileType}`;
      case !!userId:
        return `users/${userId}/${fileType}`;
      default:
        return `misc/${fileType}`;
    }
  })();

  return `${basePath.replace(PATH_REGEX, "/")}${filename}`;
};

export const client = new S3Client({
  region: "auto",
  credentials: {
    accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
  },
  endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
});

export const bucketName = env.CLOUDFLARE_R2_BUCKET;

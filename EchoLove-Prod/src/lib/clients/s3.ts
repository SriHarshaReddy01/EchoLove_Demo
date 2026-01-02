import {
  DeleteObjectsCommand,
  ListObjectsV2Command,
  S3Client,
} from "@aws-sdk/client-s3";
import { env } from "../env";

// Create S3 client using AWS SDK
export const client = new S3Client({
  region: "auto",
  credentials: {
    accessKeyId: env.CLOUDFLARE_ACCESS_KEY_ID,
    secretAccessKey: env.CLOUDFLARE_SECRET_ACCESS_KEY,
  },
  endpoint: `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`,
});

/**
 * Lists all objects with the given prefix from the R2 bucket
 * @param prefix Path prefix to list objects for
 * @param maxKeys Maximum number of keys to return
 * @returns Array of object keys
 */
export const listObjects = async (
  prefix: string,
  maxKeys = 1000
): Promise<string[]> => {
  try {
    const command = new ListObjectsV2Command({
      Bucket: env.CLOUDFLARE_R2_BUCKET,
      Prefix: prefix,
      MaxKeys: maxKeys,
    });

    const response = await client.send(command);

    // Filter out directory markers and ensure non-null keys
    const keys = (response.Contents || [])
      .map((item) => item.Key)
      .filter((key): key is string => !!key && !key.endsWith("/"));

    return keys;
  } catch (error) {
    throw new Error(
      `Failed to list objects: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

/**
 * Deletes multiple objects from the R2 bucket
 * @param keys Array of keys to delete
 * @returns The result of the delete operation
 */
export const deleteObjects = async (keys: string[]): Promise<void> => {
  if (!keys.length) return;

  try {
    // S3 API requires objects to be in this format for deletion
    const objects = keys.map((Key) => ({ Key }));

    const command = new DeleteObjectsCommand({
      Bucket: env.CLOUDFLARE_R2_BUCKET,
      Delete: { Objects: objects },
    });

    await client.send(command);
  } catch (error) {
    throw new Error(
      `Failed to delete objects: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

/**
 * Lists and deletes all objects with the given prefix
 * @param prefix Path prefix to delete all objects from
 * @returns Number of objects deleted
 */
export const deleteAllByPrefix = async (prefix: string): Promise<number> => {
  try {
    const keys = await listObjects(prefix);
    if (keys.length === 0) return 0;
    await deleteObjects(keys);
    return keys.length;
  } catch (error) {
    throw new Error(
      `Failed to delete objects by prefix: ${
        error instanceof Error ? error.message : String(error)
      }`
    );
  }
};

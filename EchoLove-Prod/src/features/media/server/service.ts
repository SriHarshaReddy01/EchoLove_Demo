import { randomUUID } from "node:crypto";
import fs from "node:fs";
import { extname } from "node:path";
import { db } from "@/lib/clients/db";
import {
  type StoragePathOptions,
  buildStoragePath,
  client as r2Client,
} from "@/lib/clients/r2";
import { env } from "@/lib/env";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  PutObjectCommand,
} from "@aws-sdk/client-s3";
import { getSignedUrl } from "@aws-sdk/s3-request-presigner";
import type { MediaFile } from "@prisma/client";
import { v4 as uuidv4 } from "uuid";

/**
 * Options for file uploads
 */
export type FileUploadOptions = {
  contentType: string;
  fileSize?: number;
  acl?: "private" | "public-read";
  metadata?: Record<string, string>;
};

/**
 * Response from file upload operation
 */
export type FileUploadResult = {
  id: string;
  fileUrl: string;
  objectKey: string;
  fileSize: number;
  contentType: string;
  etag?: string;
  mediaFileId: string;
};

/**
 * Manages file operations with Cloudflare R2 and database persistence
 */
export class MediaService {
  private readonly publicEndpoint: string;
  private readonly bucketName: string;

  /**
   * Creates a new MediaService instance
   */
  constructor() {
    this.publicEndpoint = `https://${env.CLOUDFLARE_ACCOUNT_ID}.r2.cloudflarestorage.com`;
    this.bucketName = env.CLOUDFLARE_R2_BUCKET;
  }

  /**
   * Generates a unique filename with UUID to prevent collisions
   * @param originalFilename Original filename or extension
   * @returns Unique filename with original extension preserved
   */
  generateUniqueFilename(originalFilename: string): string {
    const extension = extname(originalFilename) || "";
    const baseName = extension
      ? originalFilename.slice(0, -extension.length)
      : originalFilename;
    const sanitizedName = baseName.replace(/[^a-zA-Z0-9]/g, "-").toLowerCase();
    const uuid = randomUUID().slice(0, 8);

    return `${sanitizedName}-${uuid}${extension}`;
  }

  /**
   * Retrieves a file from R2 storage and its associated database record
   * @param identifier File ID or key to retrieve
   * @returns MediaFile record and file object
   */
  async getFile(identifier: string): Promise<{
    mediaFile: MediaFile;
    file: Buffer;
    cleanup: () => void;
  }> {
    const mediaFile: MediaFile | null = await db.mediaFile.findUnique({
      where: { id: identifier },
    });

    if (!mediaFile) {
      throw new Error(`Media file with ID ${identifier} not found`);
    }

    try {
      await r2Client.send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: mediaFile.key,
        })
      );

      const getObjectResponse = await r2Client.send(
        new GetObjectCommand({
          Bucket: this.bucketName,
          Key: mediaFile.key,
        })
      );

      if (!getObjectResponse.Body) {
        throw new Error(`File body is empty: ${mediaFile.key}`);
      }

      const chunks: Uint8Array<ArrayBufferLike>[] = [];
      for await (const chunk of getObjectResponse.Body as AsyncIterable<Uint8Array>) {
        chunks.push(chunk);
      }
      const buffer = Buffer.concat(chunks);

      const tempPath = `/tmp/${mediaFile.fileName || "download"}-${Date.now()}`;
      await fs.promises.writeFile(tempPath, buffer);

      const cleanup = () => {
        try {
          fs.promises.unlink(tempPath).catch((error) => {
            console.error(`Failed to clean up temp file ${tempPath}:`, error);
          });
        } catch (error) {
          console.error(`Failed to clean up temp file ${tempPath}:`, error);
        }
      };

      return {
        mediaFile,
        file: buffer,
        cleanup,
      };
    } catch (error) {
      console.error(
        `Error accessing file in R2 storage: ${mediaFile.key}`,
        error
      );
      throw new Error(
        `Failed to retrieve file from storage: ${(error as Error).message}`
      );
    }
  }

  /**
   * Checks if a user has permission to access a specific file
   */
  async hasFileAccess(
    userId: string,
    fileIdentifier: string,
    isMediaFileId = false
  ): Promise<MediaFile | false> {
    try {
      const mediaFile = await (isMediaFileId
        ? this.getMediaFile(fileIdentifier)
        : this.getMediaFileByKey(fileIdentifier));
      if (!mediaFile) return false;
      if (mediaFile.createdBy !== userId) return false;
      return mediaFile;
    } catch (error) {
      console.error("Error checking file access:", error);
      return false;
    }
  }

  /**
   * Uploads a file to R2 storage and creates a database record
   */
  async uploadFile(
    data: Buffer | string | Uint8Array | Blob,
    options: StoragePathOptions & FileUploadOptions
  ): Promise<FileUploadResult> {
    const {
      userId,
      fileType,
      isDefault,
      filename,
      contentType,
      metadata = {},
    } = options;

    const objectKey = buildStoragePath({
      userId,
      fileType,
      isDefault,
      filename,
    });

    // Convert data to Buffer if it's not already
    let buffer: Buffer;
    if (typeof data === "string") {
      buffer = Buffer.from(data);
    } else if (data instanceof Uint8Array) {
      buffer = Buffer.from(data);
    } else if (data instanceof Blob) {
      buffer = Buffer.from(await data.arrayBuffer());
    } else {
      buffer = data;
    }

    const fileSize = buffer.length;

    // Upload with appropriate content type and metadata
    const uploadParams = {
      Bucket: this.bucketName,
      Key: objectKey,
      Body: buffer,
      ContentType: contentType,
      Metadata: Object.entries(metadata).reduce(
        (acc, [key, value]) => {
          acc[key] = String(value);
          return acc;
        },
        {} as Record<string, string>
      ),
    };

    const uploadResult = await r2Client.send(
      new PutObjectCommand(uploadParams)
    );

    // Create database record
    const mediaFile = await this.createMediaFileRecord({
      fileName: filename,
      fileSize: fileSize,
      bucket: this.bucketName,
      key: objectKey,
      contentType: contentType,
      etag: uploadResult.ETag,
      userId,
      metadata: {
        userId: userId || "system",
        fileType,
        isDefault: isDefault || false,
        ...metadata,
      },
    });

    return {
      id: mediaFile.id,
      fileUrl: `${this.publicEndpoint}/${objectKey}`,
      objectKey,
      fileSize: fileSize,
      contentType: contentType,
      etag: uploadResult.ETag,
      mediaFileId: mediaFile.id,
    };
  }

  /**
   * Creates a MediaFile record in the database
   */
  private async createMediaFileRecord(data: {
    fileName: string;
    fileSize?: number;
    bucket: string;
    key: string;
    contentType: string;
    etag?: string;
    userId?: string;
    metadata?: Record<string, string | number | boolean>;
  }): Promise<MediaFile> {
    return await db.mediaFile.create({
      data: {
        fileName: data.fileName,
        fileSize: data.fileSize,
        bucket: data.bucket,
        key: data.key,
        contentType: data.contentType,
        etag: data.etag,
        createdBy: data.userId,
        metadata: data.metadata || {},
      },
    });
  }

  /**
   * Checks if a file exists in both the database and R2 storage.
   */
  async fileExistsInDbAndStorage(identifier: string): Promise<boolean> {
    const mediaFile = await db.mediaFile.findUnique({
      where: { id: identifier },
    });
    if (!mediaFile) return false;

    try {
      await r2Client.send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: mediaFile.key,
        })
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Generates a presigned URL for direct browser uploads
   */
  async generatePresignedUploadUrl(
    options: StoragePathOptions & {
      expiresIn?: number;
      acl?: "private" | "public-read";
      fileSize?: number;
      contentType: string;
      metadata?: Record<string, unknown>;
    }
  ): Promise<{
    presignedUrl: string;
    fileId: string;
    filename: string;
  }> {
    const {
      userId,
      fileType,
      isDefault,
      fileSize,
      filename,
      expiresIn = 3600,
      contentType,
      metadata = {},
    } = options;

    const uniqueFilename = this.appendUniqueSuffix(filename);

    const objectKey = buildStoragePath({
      userId,
      fileType,
      isDefault,
      filename: uniqueFilename,
    });

    const createdFile = await this.createMediaFileRecord({
      fileName: filename,
      fileSize: fileSize,
      bucket: this.bucketName,
      key: objectKey,
      contentType,
      userId,
      metadata: {
        userId: userId || "system",
        fileType,
        isDefault: isDefault || false,
        ...metadata,
      },
    });

    const command = new PutObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
      ContentType: contentType,
    });

    const presignedUrl = await getSignedUrl(r2Client, command, {
      expiresIn,
    });

    return {
      presignedUrl,
      fileId: createdFile.id,
      filename: uniqueFilename,
    };
  }

  /**
   * Generates a presigned URL for file download/viewing
   */
  async generatePresignedViewUrl(
    objectKey: string,
    expiresIn = 3600
  ): Promise<string> {
    const command = new GetObjectCommand({
      Bucket: this.bucketName,
      Key: objectKey,
    });

    return await getSignedUrl(r2Client, command, {
      expiresIn,
    });
  }

  /**
   * Deletes a file from R2 storage and removes the database record
   */
  async deleteMediaFile(mediaFileId: string): Promise<void> {
    // Get the MediaFile record
    const mediaFile = await db.mediaFile.findUnique({
      where: { id: mediaFileId },
    });

    if (!mediaFile) {
      throw new Error(`MediaFile with ID ${mediaFileId} not found`);
    }

    // Delete from R2
    await r2Client.send(
      new DeleteObjectCommand({
        Bucket: this.bucketName,
        Key: mediaFile.key,
      })
    );

    // Delete from database
    await db.mediaFile.delete({
      where: { id: mediaFileId },
    });
  }

  /**
   * Deletes a file from R2 storage by object key and removes any associated database records
   */
  async deleteFile(fileId: string): Promise<void> {
    const mediaFile = await db.mediaFile.findUnique({
      where: { id: fileId },
    });

    if (!mediaFile) {
      console.error(`Media file not found for id: ${fileId}`);
      return;
    }

    const deleteOperations = [
      r2Client
        .send(
          new DeleteObjectCommand({
            Bucket: this.bucketName,
            Key: mediaFile.key,
          })
        )
        .catch((err) => {
          console.error(
            `Failed to delete file from R2 for key ${mediaFile.key}:`,
            err
          );
          throw err;
        }),
      db.mediaFile
        .delete({
          where: { id: mediaFile.id },
        })
        .catch((err) => {
          console.error(
            `Failed to delete media file record from DB with id ${mediaFile.id}:`,
            err
          );
          throw err;
        }),
    ];

    await Promise.all(deleteOperations);
  }

  /**
   * Checks if a file exists in R2 storage
   */
  async fileExists(objectKey: string): Promise<boolean> {
    try {
      await r2Client.send(
        new HeadObjectCommand({
          Bucket: this.bucketName,
          Key: objectKey,
        })
      );
      return true;
    } catch (_) {
      return false;
    }
  }

  /**
   * Appends a unique suffix to the provided filename.
   *
   * If the filename has an extension, the unique suffix will be inserted before the extension.
   * Otherwise, it will be appended to the filename.
   *
   * @param {string} filename - The original filename.
   * @returns {string} - The filename appended with a unique UUID.
   */
  appendUniqueSuffix(filename: string, delimiter = "-"): string {
    if (typeof filename !== "string" || filename.trim().length === 0) {
      throw new Error(
        "Invalid filename provided. A non-empty string is required."
      );
    }

    const uniqueSuffix = uuidv4();
    const lastDotIndex = filename.lastIndexOf(".");

    if (lastDotIndex > 0 && lastDotIndex < filename.length - 1) {
      const baseName = filename.substring(0, lastDotIndex);
      const extension = filename.substring(lastDotIndex);
      return `${baseName}${delimiter}${uniqueSuffix}${extension}`;
    }

    return `${filename}${delimiter}${uniqueSuffix}`;
  }

  /**
   * Gets a MediaFile record by ID
   * @param mediaFileId The database ID of the MediaFile
   * @returns MediaFile record or null if not found
   */
  async getMediaFile(mediaFileId: string): Promise<MediaFile | null> {
    return await db.mediaFile.findUnique({
      where: { id: mediaFileId },
    });
  }

  /**
   * Gets a MediaFile record by object key
   * @param objectKey The object key to look up
   * @returns MediaFile record or null if not found
   */
  async getMediaFileByKey(objectKey: string): Promise<MediaFile | null> {
    return await db.mediaFile.findFirst({
      where: { key: objectKey },
    });
  }

  /**
   * Associates a MediaFile with a VoiceProfile
   * @param mediaFileId MediaFile ID
   * @param voiceProfileId VoiceProfile ID
   */
  async associateWithVoiceProfile(
    mediaFileId: string,
    voiceProfileId: string
  ): Promise<void> {
    await db.voiceProfile.update({
      where: { id: voiceProfileId },
      data: {
        mediaFileId,
      },
    });
  }

  /**
   * Associates a MediaFile with a Generation
   * @param mediaFileId MediaFile ID
   * @param generationId Generation ID
   */
  async associateWithGeneration(
    mediaFileId: string,
    generationId: string
  ): Promise<void> {
    await db.generation.update({
      where: { id: generationId },
      data: {
        mediaFileId,
      },
    });
  }

  /**
   * Creates a user-scoped media manager
   * @param userId User identifier
   * @returns User media manager instance
   */
  forUser(userId: string): UserMediaManager {
    return new UserMediaManager(this, userId);
  }
}

/**
 * Manages media operations for a specific user
 */
export class UserMediaManager {
  private readonly mediaService: MediaService;
  private readonly userId: string;

  /**
   * Creates a new UserMediaManager
   * @param mediaService Parent media service
   * @param userId User identifier
   */
  constructor(mediaService: MediaService, userId: string) {
    this.mediaService = mediaService;
    this.userId = userId;
  }

  /**
   * Upload a file for this specific user
   * @param data File data
   * @param options Upload options
   * @returns Upload result
   */
  async uploadFile(
    data: Buffer,
    options: Omit<StoragePathOptions & FileUploadOptions, "userId">
  ): Promise<FileUploadResult> {
    return await this.mediaService.uploadFile(data, {
      ...options,
      userId: this.userId,
    });
  }

  /**
   * Generate a presigned upload URL for this user
   * @param options Presign options
   * @returns Presigned URL and object key
   */
  async generatePresignedUploadUrl(
    options: Omit<
      StoragePathOptions & {
        expiresIn?: number;
        acl?: "private" | "public-read";
        fileSize?: number;
        contentType: string;
        metadata?: Record<string, unknown>;
      },
      "userId"
    >
  ) {
    return await this.mediaService.generatePresignedUploadUrl({
      ...options,
      userId: this.userId,
    });
  }

  /**
   * Generate a unique filename for this user
   * @param originalFilename Original filename
   * @returns Unique filename
   */
  generateUniqueFilename(originalFilename: string): string {
    return this.mediaService.generateUniqueFilename(originalFilename);
  }
}

// Create and export singleton instance
export const mediaService = new MediaService();

// Export factory function for backward compatibility
export const createUserFileManager = (userId: string): UserMediaManager => {
  return mediaService.forUser(userId);
};

export const {
  generateUniqueFilename,
  uploadFile,
  generatePresignedUploadUrl,
  generatePresignedViewUrl,
  deleteFile,
  fileExists,
} = mediaService;

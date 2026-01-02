import type React from "react";
import { ContentSkeleton } from "./content-skeleton";

type GenerationSkeletonProps = {
  variant?: "progress" | "header";
};

export const GenerationSkeleton: React.FC<GenerationSkeletonProps> = ({
  variant = "header",
}) => {
  return (
    <div className="space-y-6">
      {/* Status/Progress or Header Skeleton */}
      {variant === "progress" ? (
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <div className="mb-2 h-6 w-64 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-2 w-full rounded-full bg-neutral-100 dark:bg-neutral-800">
              <div className="h-2 w-[40%] rounded-full bg-neutral-300 dark:bg-neutral-700" />
            </div>
          </div>
          <span className="-mb-1.5 mt-auto ml-2 font-medium text-neutral-400 text-sm dark:text-neutral-600">
            40%
          </span>
        </div>
      ) : (
        <div className="space-y-4">
          {/* Title Skeleton */}
          <div className="h-7 w-3/4 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />

          {/* Description Skeleton */}
          <div className="space-y-2">
            <div className="h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-4 w-5/6 rounded bg-neutral-200 dark:bg-neutral-800" />
          </div>

          {/* Tags Skeleton */}
          <div className="flex flex-wrap gap-2 pt-1">
            <div className="h-5 w-16 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-5 w-20 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-5 w-14 animate-pulse rounded-full bg-neutral-200 dark:bg-neutral-800" />
          </div>
        </div>
      )}

      {/* Audio Player Skeleton - Added to match the actual AudioPlayer component */}
      {variant === "header" && (
        <div className="mt-6">
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 animate-pulse items-center justify-center rounded-full bg-neutral-200 dark:bg-neutral-800">
              <div className="ml-0.5 h-5 w-5 rounded-full bg-neutral-300 dark:bg-neutral-700" />
            </div>
            <div className="flex-1">
              <div className="mb-1 h-4 w-32 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-24 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
            </div>
            <div className="flex items-center gap-1">
              <div className="h-4 w-20 animate-pulse rounded bg-neutral-200 dark:bg-neutral-800" />
            </div>
          </div>
        </div>
      )}

      {/* Content and Metadata Skeleton */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <ContentSkeleton label="Processing content..." loading />
        <div className="h-[355px] w-full overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900">
          <div className="animate-pulse space-y-4">
            <div className="-mx-1 -mt-1 h-40 rounded-md bg-neutral-200 dark:bg-neutral-800" />
            <div className="h-6 w-3/4 rounded bg-neutral-200 dark:bg-neutral-800" />
            <div className="space-y-2">
              <div className="h-4 w-full rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-4 w-5/6 rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-4 w-4/6 rounded bg-neutral-200 dark:bg-neutral-800" />
            </div>
            <div className="flex justify-between pt-2">
              <div className="h-3 w-20 rounded bg-neutral-200 dark:bg-neutral-800" />
              <div className="h-3 w-24 rounded bg-neutral-200 dark:bg-neutral-800" />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

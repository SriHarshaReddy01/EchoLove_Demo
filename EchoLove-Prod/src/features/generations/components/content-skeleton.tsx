import { Skeleton } from "@/components/ui/skeleton";
import { LoaderIcon } from "lucide-react";

interface ContentSkeletonProps {
  label: string;
  loading?: boolean;
}

export const ContentSkeleton = ({
  label,
  loading = false,
}: ContentSkeletonProps) => (
  <div className="max-h-[355px] overflow-hidden">
    <div className="mb-2 flex items-center gap-2">
      {!loading && (
        <LoaderIcon className="h-3 w-3 animate-spin text-neutral-500 dark:text-neutral-400" />
      )}
      {loading ? (
        <Skeleton className="h-3.5 w-1/3" />
      ) : (
        <h3 className="font-medium text-neutral-700 text-sm dark:text-neutral-300 ">
          {label}
        </h3>
      )}
    </div>
    <div className="h-[327px] w-full overflow-hidden rounded-md border border-neutral-200 bg-neutral-50 p-3 dark:border-neutral-800 dark:bg-neutral-900">
      <div className="animate-pulse space-y-2">
        {[...new Array(20)].map((_, i) => (
          <div
            key={i}
            className="h-4 rounded bg-neutral-200 dark:bg-neutral-800"
            style={{ width: `${Math.random() * 40 + 60}%` }}
          />
        ))}
      </div>
    </div>
  </div>
);

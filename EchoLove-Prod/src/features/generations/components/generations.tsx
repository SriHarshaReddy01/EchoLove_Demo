"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { Pagination } from "@/components/ui/pagination";
import { useDeleteGeneration } from "@/features/generations/api/hooks";
import { SUPPORTED_LANGUAGE_OPTIONS } from "@/lib/utils/constants";
import type { PaginatedResult } from "@/types";
import type { ContentProcessingStatus, Prisma } from "@prisma/client";
import { formatDistanceToNow } from "date-fns";
import { Clock, ExternalLink, Headphones, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { use, useCallback, useMemo, useState } from "react";
import { toast } from "sonner";

type Generation = Prisma.GenerationGetPayload<{
  include: { user: true; voiceProfile: true; mediaFile: true };
}>;

interface GenerationsProps {
  generationsPromise: Promise<PaginatedResult<Generation>>;
}

const statusColors: Record<ContentProcessingStatus, string> = {
  PENDING:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300",
  SCRAPING: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  PREPROCESSING:
    "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  GENERATING_SCRIPT:
    "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  SYNTHESIZING:
    "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300",
  UPLOADING: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300",
  COMPLETED:
    "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300",
  FAILED: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300",
};

const statusLabels: Record<ContentProcessingStatus, string> = {
  PENDING: "Pending",
  SCRAPING: "Scraping Content",
  PREPROCESSING: "Preprocessing",
  GENERATING_SCRIPT: "Generating Script",
  SYNTHESIZING: "Synthesizing Audio",
  UPLOADING: "Uploading",
  COMPLETED: "Completed",
  FAILED: "Failed",
};

export const Generations = ({ generationsPromise }: GenerationsProps) => {
  const generations = use(generationsPromise);

  if (!generations || generations.data.length === 0) {
    return (
      <EmptyState
        title="No audio generations yet"
        description="Start by creating your first audio generation from a blog post."
        action={
          <Button size="sm" asChild>
            <Link href="/dashboard">Create Generation</Link>
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
        {generations.data.map((generation) => (
          <GenerationCard key={generation.id} generation={generation} />
        ))}
      </div>
      <div className="mt-auto">
        <Pagination totalItems={generations.pagination.totalCount} />
      </div>
    </>
  );
};

const GenerationCard = ({ generation }: { generation: Generation }) => {
  const router = useRouter();
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const { mutateAsync: deleteGeneration, isPending: isDeleting } =
    useDeleteGeneration();

  const languageInfo = useMemo(() => {
    if (!generation.language) return null;
    return SUPPORTED_LANGUAGE_OPTIONS.find(
      (lang) => lang.code === generation.language
    );
  }, [generation.language]);

  const handleCardClick = useCallback(
    () => router.push(`/generations/${generation.id}`),
    [generation.id, router]
  );

  const handleDelete = useCallback(async () => {
    try {
      const response = await deleteGeneration(generation.id);

      if (!response.ok) {
        const errorResponse = await response.json();
        toast.error(
          errorResponse.message || "Failed to delete audio generation"
        );
        return;
      }

      setIsDeleteDialogOpen(false);
      router.refresh();
      toast.success("Audio generation deleted successfully");
    } catch (error) {
      console.error("Failed to delete audio generation:", error);
      toast.error("Failed to delete audio generation");
      setIsDeleteDialogOpen(false);
    }
  }, [deleteGeneration, generation.id, router]);

  return (
    <Card
      className="group flex h-full cursor-pointer flex-col overflow-hidden border-border transition-all hover:border-primary/20 hover:shadow-md"
      onClick={handleCardClick}
    >
      <div className="relative h-40 w-full overflow-hidden bg-muted">
        {generation.ogImageUrl ? (
          <Image
            src={generation.ogImageUrl}
            alt={generation.title || "Blog post image"}
            fill
            className={`object-cover ${
              generation.status === "COMPLETED"
                ? "transition-transform duration-300 group-hover:scale-105"
                : ""
            }`}
          />
        ) : (
          <div className="flex h-full items-center justify-center bg-gradient-to-br from-muted to-muted/50 dark:from-muted/80 dark:to-muted">
            <Headphones className="h-10 w-10 text-muted-foreground/50" />
          </div>
        )}
        <div className="absolute top-2 right-2">
          <Badge
            className={`${
              statusColors[generation.status]
            } px-1.5 py-0.5 font-normal text-xs shadow-sm`}
          >
            {statusLabels[generation.status]}
          </Badge>
        </div>
      </div>

      <CardHeader className="p-3 pb-1">
        <div className="flex items-start justify-between gap-2">
          <div className="flex items-center text-muted-foreground text-xs">
            <Clock className="mr-1 h-3 w-3" />
            {formatDistanceToNow(new Date(generation.createdAt), {
              addSuffix: true,
            })}
          </div>
        </div>
        <CardTitle className="mt-1.5 line-clamp-1 font-medium text-sm transition-colors group-hover:text-primary">
          {generation.title || "Untitled Generation"}
        </CardTitle>
        <CardDescription className="mt-0.5 line-clamp-1 text-xs">
          {generation.description ||
            generation.ogDescription ||
            "No description available"}
        </CardDescription>
      </CardHeader>

      <CardContent className="flex-grow px-3 py-1">
        <div className="space-y-1.5 text-xs">
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center rounded-full bg-muted/60 px-2.5 py-1 text-foreground/90 shadow-sm backdrop-blur-sm">
              <span className="mr-1 font-medium">Voice:</span>
              <span className="max-w-[120px] truncate font-semibold">
                {generation.voiceProfile.name}
              </span>
            </div>

            {languageInfo && (
              <div className="flex items-center rounded-full bg-muted/60 px-2.5 py-1 text-foreground/90 shadow-sm backdrop-blur-sm">
                <span className="mr-1.5">{languageInfo.emoji}</span>
                <span className="max-w-[100px] truncate font-medium">
                  {languageInfo.label}
                  {languageInfo.status !== "Available" && (
                    <span className="ml-1 font-semibold text-blue-600 dark:text-blue-400">
                      ({languageInfo.status})
                    </span>
                  )}
                </span>
              </div>
            )}

            {generation.duration && (
              <div className="flex items-center rounded-full bg-muted/60 px-2.5 py-1 text-foreground/90 shadow-sm backdrop-blur-sm">
                <Clock className="mr-1 h-3 w-3 text-muted-foreground/70" />
                <span className="font-medium">
                  {Math.floor(generation.duration / 60)}:
                  {(generation.duration % 60).toString().padStart(2, "0")}
                </span>
              </div>
            )}
          </div>
        </div>
      </CardContent>

      <CardFooter className="flex justify-between gap-2 p-3 pt-1">
        <div className="flex gap-1.5">
          <Button
            variant="outline"
            size="sm"
            className="h-7 gap-1 rounded-full px-2 text-xs"
            asChild
          >
            <Link
              href={generation.originalUrl}
              target="_blank"
              rel="noopener noreferrer"
              onClick={(e) => e.stopPropagation()}
            >
              <ExternalLink className="size-2.5" />
              Source
            </Link>
          </Button>
        </div>
        <Button
          variant="outline"
          size="sm"
          className="delete-button"
          onClick={(e) => {
            e.stopPropagation();
            setIsDeleteDialogOpen(true);
          }}
        >
          <Trash2 className="size-2.5" />
        </Button>
      </CardFooter>

      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="max-w-[400px] rounded-2xl p-4">
          <AlertDialogHeader className="space-y-2">
            <AlertDialogTitle className="font-semibold text-lg">
              Delete Audio Generation
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground text-sm">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {generation.title || "this audio generation"}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 flex gap-1">
            <AlertDialogCancel
              className="h-9 px-3 font-medium text-sm"
              onClick={(e) => e.stopPropagation()}
            >
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={(e) => {
                e.stopPropagation();
                handleDelete();
              }}
              className="h-9 bg-red-600 px-3 font-medium text-sm text-white hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

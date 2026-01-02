"use client";

import { Button } from "@/components/ui/button";
import { organization } from "@/lib/config";
import { cn } from "@/lib/utils";
import { SUPPORTED_LANGUAGE_OPTIONS } from "@/lib/utils/constants";
import type {
  ContentProcessingStatus,
  Generation as GenerationType,
} from "@prisma/client";
import { format } from "date-fns";
import { AnimatePresence, animate, motion } from "framer-motion";
import {
  CircleAlert,
  CircleCheck,
  Download,
  ExternalLink,
  LoaderIcon,
  Pause,
  Play,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { toast } from "sonner";
import { useGeneratePresignedViewUrl } from "../../media/api/hooks";
import { useGeneration, useRetryBlogAudio } from "../api/hooks";
import { ContentSkeleton } from "./content-skeleton";
import { GenerationSkeleton } from "./generation-skeleton";

interface GenerationProps {
  generationId: string;
}

const statusProgress: Record<ContentProcessingStatus, number> = {
  PENDING: 5,
  SCRAPING: 20,
  PREPROCESSING: 40,
  GENERATING_SCRIPT: 60,
  SYNTHESIZING: 80,
  UPLOADING: 90,
  COMPLETED: 100,
  FAILED: 100,
};

const statusMessages: Record<ContentProcessingStatus, string> = {
  PENDING: "Waiting for generation to start...",
  SCRAPING: "Scraping blog content...",
  PREPROCESSING: "Preprocessing content...",
  GENERATING_SCRIPT: "Generating narration script...",
  SYNTHESIZING: "Synthesizing audio...",
  UPLOADING: "Uploading generated file...",
  COMPLETED: "Audio generation complete!",
  FAILED: "Audio generation failed.",
};

interface ProgressBarProps {
  progress: number;
}

const ProgressBar = ({ progress }: ProgressBarProps) => (
  <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-neutral-100 dark:bg-neutral-800">
    <motion.div
      initial={{ width: 0 }}
      animate={{ width: `${progress}%` }}
      transition={{
        duration: 0.6,
        ease: [0.4, 0, 0.2, 1],
        delay: 0.1,
      }}
      className="h-2 rounded-full bg-blue-600 dark:bg-blue-500"
    />
  </div>
);

const StatusMessage = ({ message }: { message?: string }) =>
  message ? (
    <motion.p
      initial={{ opacity: 0, y: -5 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      key={message}
      className="font-medium text-neutral-800 dark:text-neutral-200"
    >
      {message}
    </motion.p>
  ) : null;

const ContentDisplay = ({
  content,
  label,
  autoScroll = false,
}: {
  content: string;
  label: string;
  autoScroll?: boolean;
}) => {
  const contentRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (contentRef.current) {
      contentRef.current.scrollTop = 0;

      if (autoScroll) {
        const scrollContainer = contentRef.current;
        const scrollHeight =
          scrollContainer.scrollHeight - scrollContainer.clientHeight;

        const controls = animate(0, scrollHeight, {
          duration: scrollHeight * 0.015,
          ease: "linear",
          onUpdate: (value) => {
            if (scrollContainer) {
              scrollContainer.scrollTop = value;
            }
          },
        });

        return () => controls.stop();
      }
    }
  }, [autoScroll]);

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.98 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.4 }}
      className="max-h-[355px]"
    >
      <div className="mb-2 flex items-center justify-between">
        <div className="flex items-center gap-2">
          {autoScroll ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 2,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            >
              <LoaderIcon className="h-3 w-3 text-neutral-500 dark:text-neutral-400" />
            </motion.div>
          ) : (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ type: "spring", stiffness: 500, damping: 15 }}
            >
              <CircleCheck className="h-3 w-3 text-neutral-500 dark:text-neutral-400" />
            </motion.div>
          )}
          <h3 className="font-medium text-neutral-700 text-sm dark:text-neutral-300">
            {label}
          </h3>
        </div>
        <motion.button
          type="button"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center gap-1 text-neutral-500 text-xs hover:text-neutral-700 dark:text-neutral-400 dark:hover:text-neutral-200"
          onClick={() => navigator.clipboard.writeText(content)}
          aria-label={`Copy ${label}`}
        >
          <Download className="h-3 w-3" />
          Copy
        </motion.button>
      </div>
      <motion.div
        initial={{ y: 10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.3 }}
        ref={contentRef}
        className="scrollbar-none relative h-[327px] w-full overflow-auto whitespace-pre-wrap rounded-md border border-neutral-200 bg-neutral-50 p-3 text-neutral-800 text-sm dark:border-neutral-800 dark:bg-neutral-900 dark:text-neutral-200"
      >
        {autoScroll && (
          <div className="-top-3 -left-3 -right-3 pointer-events-none sticky h-1/2 bg-gradient-to-b from-neutral-50/90 via-neutral-50/75 to-transparent dark:from-neutral-900/90 dark:via-neutral-900/75" />
        )}
        <p
          className={cn(
            "whitespace-pre-wrap text-neutral-800 text-sm dark:text-neutral-200",
            autoScroll && "-mt-[29%]"
          )}
        >
          {content}
        </p>
        <div className="-bottom-3 -left-3 -right-3 pointer-events-none sticky h-1/2 bg-gradient-to-t from-neutral-50/90 via-neutral-50/75 to-transparent dark:from-neutral-900/90 dark:via-neutral-900/75" />
      </motion.div>
    </motion.div>
  );
};

const AudioPlayer = ({
  mediaFileId,
  title,
}: {
  mediaFileId: string;
  title?: string | null;
}) => {
  const [isPlaying, setIsPlaying] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const audioRef = useRef<HTMLAudioElement>(null);
  const generatePresignedUrl = useGeneratePresignedViewUrl();

  const handleCanPlayThrough = useCallback(() => setIsReady(true), []);
  const handleLoadedData = useCallback(() => setIsReady(true), []);
  const handleEnded = useCallback(() => setIsPlaying(false), []);
  const handleError = useCallback((e: Event) => {
    console.error("Audio error:", (e.target as HTMLAudioElement).error);
    setIsPlaying(false);
    toast.error("Error playing audio");
  }, []);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.addEventListener("canplaythrough", handleCanPlayThrough);
    audio.addEventListener("loadeddata", handleLoadedData);
    audio.addEventListener("ended", handleEnded);
    audio.addEventListener("error", handleError);

    return () => {
      audio.removeEventListener("canplaythrough", handleCanPlayThrough);
      audio.removeEventListener("loadeddata", handleLoadedData);
      audio.removeEventListener("ended", handleEnded);
      audio.removeEventListener("error", handleError);
    };
  }, [handleCanPlayThrough, handleEnded, handleLoadedData, handleError]);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    if (isPlaying) {
      if (!isReady && audioUrl) setIsReady(true);
      const playPromise = audio.play();
      if (playPromise !== undefined) {
        playPromise.catch((error) => {
          console.error("Playback error:", error);
          setIsPlaying(false);

          if (error.name === "NotAllowedError") {
            toast.error(
              "Browser requires user interaction to play audio. Please try again."
            );
          }
        });
      }
    } else {
      audio.pause();
    }
  }, [isPlaying, isReady, audioUrl]);

  const handlePlayPause = async () => {
    if (!audioUrl) {
      try {
        setIsLoading(true);

        const response = await generatePresignedUrl.mutateAsync({
          fileId: mediaFileId,
        });

        if (!response.ok) {
          const errorText = await response.text();
          console.error("Error fetching presigned URL:", errorText);
          toast.error("Something went wrong, please try again.");
          return;
        }

        const responseBody = await response.json();

        if (!responseBody.presignedUrl) {
          toast.error("Invalid response from server");
          return;
        }

        setAudioUrl(responseBody.presignedUrl);

        setIsReady(false);

        if (audioRef.current) audioRef.current.load();

        setIsPlaying(true);
      } catch (error) {
        console.error("Failed to load audio:", error);
        toast.error("Failed to load audio");
      } finally {
        setIsLoading(false);
      }
      return;
    }

    setIsPlaying(!isPlaying);
  };

  const downloadFilename = useMemo(() => {
    return `audio-${
      title?.toLowerCase().split(" ").join("-") || "generation"
    }.mp3`;
  }, [title]);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: "easeOut" }}
      className="mt-6"
    >
      {audioUrl && (
        <audio
          ref={audioRef}
          src={audioUrl}
          preload="auto"
          className="hidden"
          controls
          controlsList="nodownload"
        >
          <track kind="captions" />
        </audio>
      )}
      <div className="flex items-center gap-4">
        <motion.button
          type="button"
          onClick={handlePlayPause}
          disabled={isLoading}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          animate={isPlaying ? { scale: [1, 1.05, 1] } : { scale: 1 }}
          transition={{
            scale: {
              duration: 0.3,
              repeat: isPlaying ? Number.POSITIVE_INFINITY : 0,
              repeatDelay: 1.5,
            },
            backgroundColor: { duration: 0.2 },
          }}
          aria-label={
            isLoading
              ? "Loading audio"
              : isPlaying
              ? "Pause audio"
              : "Play audio"
          }
          className={`flex h-12 w-12 items-center justify-center rounded-full ${
            isLoading
              ? "bg-neutral-400 dark:bg-neutral-600"
              : "bg-blue-600 hover:bg-blue-700 dark:bg-blue-500 dark:hover:bg-blue-600"
          } text-white transition-colors`}
        >
          {isLoading ? (
            <motion.div
              animate={{ rotate: 360 }}
              transition={{
                duration: 1.5,
                repeat: Number.POSITIVE_INFINITY,
                ease: "linear",
              }}
            >
              <LoaderIcon className="h-5 w-5" />
            </motion.div>
          ) : isPlaying ? (
            <Pause className="h-5 w-5" />
          ) : (
            <Play className="ml-0.5 h-5 w-5" />
          )}
        </motion.button>
        <div className="flex-1">
          <motion.div
            initial={{ opacity: 0, x: -5 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.3 }}
            className="font-medium text-neutral-800 text-sm dark:text-neutral-200"
          >
            Listen to your audio
          </motion.div>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3, delay: 0.1 }}
            className="text-neutral-500 text-xs dark:text-neutral-400"
          >
            {isLoading
              ? "Loading audio..."
              : `Click to ${isPlaying ? "pause" : "play"}`}
          </motion.div>
        </div>
        {audioUrl && (
          <motion.a
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3, delay: 0.2 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            href={audioUrl}
            download={downloadFilename}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-blue-600 text-sm hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            aria-label="Download audio"
          >
            <Download className="h-4 w-4" />
            Download
          </motion.a>
        )}
      </div>
    </motion.div>
  );
};

const ContentMetadata = ({ data }: { data: Partial<GenerationType> }) => {
  if (!data.ogTitle && !data.ogDescription && !data.ogImageUrl) return null;
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="h-[355px] w-full overflow-auto rounded-lg border border-neutral-200 bg-neutral-50 p-4 dark:border-neutral-800 dark:bg-neutral-900"
    >
      {data.ogImageUrl && (
        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5 }}
          className="-mt-1 -mx-1 relative mb-3 h-40 w-full"
        >
          <Image
            src={data.ogImageUrl}
            alt={data.ogTitle || "OG Image Preview"}
            fill
            className="rounded-md object-cover"
          />
        </motion.div>
      )}
      {data.ogTitle && (
        <motion.h3
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.1 }}
          className="mb-2 font-semibold text-lg text-neutral-900 dark:text-neutral-50"
        >
          {data.ogTitle}
        </motion.h3>
      )}
      {data.ogDescription && (
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.2 }}
          className="mb-3 line-clamp-3 text-neutral-700 text-sm dark:text-neutral-300"
        >
          {data.ogDescription}
        </motion.p>
      )}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3, delay: 0.3 }}
        className="flex items-center justify-between text-neutral-500 text-xs dark:text-neutral-400"
      >
        {data.ogAuthor && <span>By {data.ogAuthor}</span>}
        {data.ogPublishedDate && (
          <span>{format(new Date(data.ogPublishedDate), "MMM d, yyyy")}</span>
        )}
      </motion.div>
      {data.originalUrl && (
        <motion.div
          initial={{ opacity: 0, y: 5 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.3, delay: 0.4 }}
        >
          <Link
            href={data.originalUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="items-`center mt-3 flex gap-1 text-blue-600 text-xs hover:text-blue-800 dark:text-blue-400 dark:hover:text-blue-300"
            aria-label="View original content"
          >
            <ExternalLink className="size-3" />
            View original content
          </Link>
        </motion.div>
      )}
    </motion.div>
  );
};

export const Generation = ({ generationId }: GenerationProps) => {
  const router = useRouter();
  const [isRetrying, setIsRetrying] = useState<boolean>(false);
  const { data, isPending, refetch, error } = useGeneration(generationId);
  const { mutateAsync, isPending: isRetryPending } = useRetryBlogAudio();

  useEffect(() => {
    if (data?.status === "COMPLETED") router.refresh();
  }, [data?.status, router]);

  const languageInfo = useMemo(() => {
    if (!data?.language) return null;
    return SUPPORTED_LANGUAGE_OPTIONS.find(
      (lang) => lang.code === data.language
    );
  }, [data?.language]);

  const progress = data ? statusProgress[data.status] ?? 0 : 0;
  const message =
    data?.status &&
    (data.status === "FAILED"
      ? "Generation failed"
      : statusMessages[data.status] ?? "");

  const getContentComponent = useCallback(
    (data: Partial<GenerationType>) => {
      if (!data.status) return null;

      switch (data.status) {
        case "PREPROCESSING":
        case "SYNTHESIZING":
        case "GENERATING_SCRIPT":
          return data.extractedText ? (
            <ContentDisplay
              content={data.extractedText}
              label="Extracted Content"
              autoScroll
            />
          ) : null;

        case "UPLOADING":
        case "COMPLETED":
          return data.script ? (
            <ContentDisplay content={data.script} label="Generated Script" />
          ) : null;

        case "FAILED": {
          return (
            <div className="flex h-[355px] w-full flex-col items-center justify-center rounded-lg border border-neutral-200 bg-neutral-50 p-6 dark:border-neutral-800 dark:bg-neutral-900">
              <div className="flex max-w-md flex-col items-center text-center">
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-red-50 dark:bg-red-900/20">
                  <CircleAlert className="h-6 w-6 text-red-600 dark:text-red-500" />
                </div>
                <h3 className="mb-2 font-medium text-lg text-neutral-900 dark:text-neutral-50">
                  Audio generation failed
                </h3>
                <p className="mb-6 text-neutral-600 text-sm dark:text-neutral-400">
                  We encountered an issue while generating your audio. You can
                  try again without using any additional credits.
                </p>
                <Button
                  variant="outline"
                  size="sm"
                  className="border-red-200 px-4 font-medium text-red-600 hover:border-red-300 hover:bg-red-50 hover:text-red-700 dark:border-red-800/50 dark:text-red-500 dark:hover:border-red-700 dark:hover:bg-red-900/20 dark:hover:text-red-400"
                  disabled={isRetryPending}
                  onClick={async () => {
                    try {
                      setIsRetrying(true);
                      const response = await mutateAsync({
                        idOrRunId: generationId,
                      });
                      if (!response.ok) {
                        const errorPayload = await response.json();
                        toast.error(
                          errorPayload.message ||
                            "Something went wrong. Please try again."
                        );
                        return;
                      }

                      const generationPayload = await response.json();

                      toast.success(
                        "Retrying audio version! Redirecting in a moment..."
                      );
                      await new Promise((resolve) => setTimeout(resolve, 3000));

                      router.push(
                        `/generations/${generationPayload.generationId}`
                      );
                    } catch (error) {
                      toast.error(
                        "Oops! We couldn't process your request. Please try again."
                      );
                      console.error(error);
                    } finally {
                      setIsRetrying(false);
                    }
                  }}
                >
                  {isRetrying ? (
                    <span className="flex items-center justify-center gap-2">
                      <LoaderIcon className="h-4 w-4 animate-spin" />
                      Retrying...
                    </span>
                  ) : (
                    <>
                      <CircleAlert className="mr-0 h-3.5 w-3.5" />
                      Retry generation
                    </>
                  )}
                </Button>
              </div>
            </div>
          );
        }

        default:
          return (
            <ContentSkeleton
              label={statusMessages[data.status] || "Processing..."}
            />
          );
      }
    },
    [generationId, isRetrying, isRetryPending, mutateAsync, router]
  );

  const contentComponent = useMemo(() => {
    if (!data) return null;
    return getContentComponent(data as unknown as GenerationType);
  }, [data, getContentComponent]);

  if (!generationId) {
    return (
      <div className="py-12 text-center">
        <p className="text-neutral-500 dark:text-neutral-400">
          Start an audio generation request to see status updates.
        </p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex flex-col items-start justify-between gap-4 rounded-lg border border-red-200 border-dashed bg-red-50 p-4 text-red-700 sm:flex-row sm:items-center dark:border-red-800 dark:bg-red-900/20 dark:text-red-400">
        <div className="flex-1 space-y-2">
          <div className="flex items-center gap-2">
            <CircleAlert className="h-4 w-4 shrink-0" />
            <p className="font-medium">
              {error instanceof Error ? error.message : "An error occurred"}
            </p>
          </div>
          <p className="text-red-700 text-sm dark:text-red-300">
            Something went weong, please try again
            <a
              href={`mailto:${organization.support.email}`}
              className="ml-1 underline transition-colors hover:text-red-500 dark:hover:text-red-400"
            >
              contact our support team
            </a>
            .
          </p>
        </div>
        <Button
          onClick={() => refetch()}
          size="sm"
          variant="destructive"
          className="shrink-0"
        >
          Retry
        </Button>
      </div>
    );
  }

  if (isPending || !data) {
    const skeletonVariant = generationId?.startsWith("run-")
      ? "progress"
      : "header";
    return <GenerationSkeleton variant={skeletonVariant} />;
  }

  return (
    <div className="space-y-6">
      {/* Status and Progress */}
      <div className="flex items-center justify-between">
        {data.status !== "COMPLETED" ? (
          <>
            <div className="flex-1">
              <StatusMessage message={message} />
              <ProgressBar progress={progress} />
            </div>
            <span className="-mb-1.5 mt-auto ml-2 font-medium text-neutral-700 text-sm dark:text-neutral-300">
              {progress}%
            </span>
          </>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <h2 className="font-semibold text-neutral-900 text-xl tracking-tight dark:text-neutral-50">
                {data.title}
              </h2>
              {languageInfo && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center gap-1 rounded-full bg-neutral-100 px-2 py-0.5 dark:bg-neutral-800"
                >
                  <span className="mr-0.5">{languageInfo.emoji}</span>
                  <span className="font-medium text-neutral-700 text-xs dark:text-neutral-300">
                    {languageInfo.label}
                    {languageInfo.status !== "Available" && (
                      <span className="ml-1 text-blue-600 dark:text-blue-400">
                        ({languageInfo.status})
                      </span>
                    )}
                  </span>
                </motion.div>
              )}
            </div>

            <p className="text-neutral-600 text-sm leading-relaxed dark:text-neutral-300">
              {data.description}
            </p>

            <div className="flex flex-wrap gap-2">
              {data.tags?.map((tag, index) => (
                <motion.span
                  key={tag}
                  initial={{ opacity: 0, scale: 0.8, y: 10 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  transition={{
                    duration: 0.3,
                    delay: 0.1 + index * 0.05,
                    type: "spring",
                    stiffness: 200,
                    damping: 12,
                  }}
                  whileHover={{ scale: 1.05 }}
                  className="inline-flex items-center rounded-full bg-neutral-100 px-2.5 py-0.5 font-medium text-neutral-700 text-xs transition-colors duration-200 hover:bg-neutral-200 dark:bg-neutral-800 dark:text-neutral-300 dark:hover:bg-neutral-700"
                >
                  {tag}
                </motion.span>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Audio Player */}
      {data.status === "COMPLETED" && data.mediaFileId && (
        <AnimatePresence>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
          >
            <AudioPlayer mediaFileId={data.mediaFileId} title={data.title} />
          </motion.div>
        </AnimatePresence>
      )}

      {/* Content and Metadata */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        <div>{contentComponent}</div>
        {(data.ogTitle || data.ogDescription || data.ogImageUrl) && (
          <ContentMetadata data={data as unknown as GenerationType} />
        )}
      </div>
    </div>
  );
};

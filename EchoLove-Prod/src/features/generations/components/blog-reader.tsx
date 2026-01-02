"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import Image from "next/image";
import { useCallback, useState, useRef, useEffect } from "react";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { motion, AnimatePresence } from "framer-motion";

import { RainbowButton } from "@/components/magicui/rainbow-button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { client } from "@/lib/clients/rpc";
import { cn } from "@/lib/utils";
import { SUPPORTED_LANGUAGE_OPTIONS } from "@/lib/utils/constants";
import { type Metatags, parseUrlSchema } from "@/lib/validations/link";
import type { VoiceProfile } from "@prisma/client";
import { SUPPORTED_LANGUAGES } from "b2v-engine/config/constants";
import type { Language } from "b2v-engine/types";
import { Eye, Globe, Info, LoaderIcon, Mic2, Music } from "lucide-react";
import { useTheme } from "next-themes";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { useGenerateBlogAudio } from "../api/hooks";
import { NoVoiceProfilesView } from "./no-voice-profile-view";

const formValidationSchema = z.object({
  url: parseUrlSchema,
  language: z.enum(SUPPORTED_LANGUAGES as [Language, Language, ...Language[]]),
  voiceProfileId: z.string(),
});

type ReaderFormData = z.infer<typeof formValidationSchema>;

// Motion variants for animations
const fadeIn = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { duration: 0.4, ease: "easeOut" },
  },
};

const scaleIn = {
  hidden: { scale: 0.96, opacity: 0 },
  visible: {
    scale: 1,
    opacity: 1,
    transition: { duration: 0.3, ease: [0.23, 1, 0.32, 1] },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.08,
      delayChildren: 0.1,
    },
  },
};

interface PreviewContainerProps {
  metadata: Metatags | null;
  loading: boolean;
}

const PreviewContainer = ({ metadata, loading }: PreviewContainerProps) => {
  const containerBaseClasses = cn(
    "relative flex w-full items-center justify-center rounded-xl border border-neutral-200 bg-white text-neutral-600 dark:border-neutral-800 dark:bg-neutral-950 dark:text-neutral-400",
    "transition-colors duration-200 ease-in-out"
  );

  const imageContainerClasses = cn(
    containerBaseClasses,
    "bg-grid-small-black/[0.03] dark:bg-grid-small-white/[0.03]",
    "backdrop-blur-[2px]"
  );

  return (
    <motion.div
      className="size-full space-y-4"
      initial="hidden"
      animate="visible"
      variants={fadeIn}
    >
      <motion.div
        className={cn(
          "relative h-[220px] w-full overflow-hidden",
          imageContainerClasses
        )}
        variants={scaleIn}
        transition={{ duration: 0.2 }}
      >
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="loading"
              className="flex h-full w-full items-center justify-center"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              <LoaderIcon className="h-5 w-5 animate-spin text-neutral-400" />
            </motion.div>
          ) : metadata?.image ? (
            <motion.div
              key="image"
              className="size-full"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              <Image
                src={metadata.image}
                alt={metadata.title || "OG Image Preview"}
                fill
                className="size-full rounded-xl border border-neutral-200 object-cover transition-all duration-300 dark:border-neutral-800"
              />
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              className="flex h-full w-full items-center justify-center text-neutral-400 text-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            >
              Enter a link to generate a preview
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
      <div className="space-y-2">
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="title-loading"
              className="h-5 w-1/2 animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          ) : (
            <motion.h2
              key="title"
              className="font-medium text-base text-neutral-800 dark:text-neutral-200"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
            >
              {metadata?.title || "Title not available"}
            </motion.h2>
          )}
        </AnimatePresence>
        <AnimatePresence mode="wait">
          {loading ? (
            <motion.div
              key="desc-loading"
              className="h-8 w-full animate-pulse rounded-lg bg-neutral-200 dark:bg-neutral-800"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
            />
          ) : (
            <motion.p
              key="desc"
              className="text-neutral-600 text-sm dark:text-neutral-400"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3, delay: 0.1 }}
            >
              {metadata?.description || "Description not available"}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

type BlogReaderProps = {
  voiceProfiles: VoiceProfile[];
};

export const BlogReader = ({ voiceProfiles }: BlogReaderProps) => {
  const router = useRouter();
  const debounceTimerRef = useRef<NodeJS.Timeout | null>(null);

  const [openGraphMetadata, setOpenGraphMetadata] = useState<Metatags | null>(
    null
  );
  const [isMetadataLoading, setMetadataLoading] = useState<boolean>(false);
  const readerForm = useForm<ReaderFormData>({
    resolver: zodResolver(formValidationSchema),
    defaultValues: {
      url: "",
      language: "en-US",
      voiceProfileId: voiceProfiles.find(
        (voiceProfile) => voiceProfile.isDefault
      )?.id,
    },
  });
  const { mutateAsync } = useGenerateBlogAudio();

  const { getValues } = readerForm;

  const fetchMetadataAndSubmit = useCallback(
    async (_shouldSubmit = false) => {
      const url = getValues("url");
      if (!url) return;
      setMetadataLoading(true);
      try {
        const response = await client.api.metatags.$get({
          query: { url },
        });
        if (!response.ok) throw new Error("Failed to fetch metadata");
        const data = await response.json();
        const formattedData = {
          ...data,
          publishedDate: data.publishedDate
            ? new Date(data.publishedDate)
            : null,
        };
        setOpenGraphMetadata(formattedData);

        // Remove auto-submission logic
        // We'll only enable the button instead
      } catch (error) {
        console.error("Error fetching metadata:", error);
        setOpenGraphMetadata(null);
      } finally {
        setMetadataLoading(false);
      }
    },
    [getValues]
  );

  const fetchOpenGraphMetadata = useCallback(() => {
    fetchMetadataAndSubmit(false);
  }, [fetchMetadataAndSubmit]);

  const onFormSubmit = async (values: ReaderFormData) => {
    if (!openGraphMetadata) {
      toast.error("Unable to fetch metadata, please contact support.");
      throw new Error("Metadata is required.");
    }

    try {
      const response = await mutateAsync({
        ...values,
        metatags: openGraphMetadata,
      });

      if (!response.ok) {
        const errorPayload = await response.json();
        toast.error(
          errorPayload.message || "Something went wrong. Please try again."
        );
        return;
      }

      const generationPayload = await response.json();

      toast.success("Creating audio version! Redirecting in a moment...");

      router.push(`/generations/${generationPayload.generationId}`);
    } catch (error) {
      toast.error("Oops! We couldn't process your request. Please try again.");
      console.error(error);
    }
  };

  const handleUrlInputChange = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const newUrl = e.target.value;

      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
      }

      if (newUrl?.includes(".") && newUrl.length > 8) {
        debounceTimerRef.current = setTimeout(() => {
          // Only fetch metadata, do not submit
          fetchMetadataAndSubmit(false);
        }, 800);
      }
    },
    [fetchMetadataAndSubmit]
  );

  useEffect(() => {
    return () => {
      if (debounceTimerRef.current) {
        clearTimeout(debounceTimerRef.current);
        debounceTimerRef.current = null;
      }
    };
  }, []);

  if (!voiceProfiles.length) return <NoVoiceProfilesView />;

  return (
    <motion.div
      className="flex w-full flex-col"
      initial="hidden"
      animate="visible"
      variants={staggerContainer}
    >
      <motion.div
        className="grid w-full grid-cols-1 gap-6 lg:grid-cols-5"
        variants={fadeIn}
      >
        <motion.div
          className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 shadow-sm lg:col-span-2 dark:border-neutral-800 dark:bg-neutral-900"
          variants={scaleIn}
          transition={{ duration: 0.3 }}
        >
          <Form {...readerForm}>
            <form
              onSubmit={readerForm.handleSubmit(onFormSubmit)}
              className="space-y-5"
            >
              <FormField
                control={readerForm.control}
                name="url"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="font-medium text-neutral-700 text-sm dark:text-neutral-300">
                      Blog URL
                    </FormLabel>
                    <FormControl>
                      <Input
                        placeholder="https://medium.com"
                        {...field}
                        onChange={(e) => {
                          field.onChange(e);
                          handleUrlInputChange(e);
                        }}
                        onBlur={() => {
                          field.onBlur();

                          const url = field.value;
                          if (url && url.trim() !== "") {
                            fetchOpenGraphMetadata();
                          }
                        }}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            // Only fetch metadata without auto-submitting
                            fetchOpenGraphMetadata();
                          }
                        }}
                        className="h-10 rounded-lg border-neutral-300 bg-white text-sm shadow-sm transition-all duration-200 focus-visible:border-neutral-400 focus-visible:ring-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:focus-visible:border-neutral-600 dark:focus-visible:ring-neutral-700"
                      />
                    </FormControl>
                    <FormMessage className="text-[11px]" />
                  </FormItem>
                )}
              />
              <div className="grid grid-cols-1 gap-5">
                <FormField
                  control={readerForm.control}
                  name="language"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium text-neutral-700 text-sm dark:text-neutral-300">
                        Language
                      </FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="h-10 rounded-lg border-neutral-300 bg-white text-sm shadow-sm transition-all duration-200 focus:border-neutral-400 focus:ring-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-600 dark:focus:ring-neutral-700">
                            <SelectValue placeholder="Select a language" />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-neutral-200 bg-white shadow-md dark:border-neutral-800 dark:bg-neutral-950">
                            {SUPPORTED_LANGUAGE_OPTIONS.map((langOption) => (
                              <SelectItem
                                key={langOption.code}
                                value={langOption.code}
                                className="text-neutral-700 text-sm transition-colors duration-150 dark:text-neutral-300"
                                disabled={langOption.status === "Coming Soon"}
                              >
                                <div className="flex w-full items-center justify-between gap-2">
                                  <span className="flex items-center gap-2">
                                    <span>{langOption.emoji}</span>
                                    <span>{langOption.label}</span>
                                  </span>
                                  <span
                                    className={cn(
                                      "rounded-full px-1.5 py-0.5 font-medium text-[10px] transition-colors duration-150",
                                      {
                                        "bg-emerald-100 text-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-300":
                                          langOption.status === "Available",
                                        "bg-amber-100 text-amber-800 dark:bg-amber-900/30 dark:text-amber-300":
                                          langOption.status === "Beta",
                                        "bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-300":
                                          langOption.status === "Coming Soon",
                                      }
                                    )}
                                  >
                                    {langOption.status}
                                  </span>
                                </div>
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
                <FormField
                  control={readerForm.control}
                  name="voiceProfileId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel className="font-medium text-neutral-700 text-sm dark:text-neutral-300">
                        Voice Profile
                      </FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          value={field.value}
                        >
                          <SelectTrigger className="h-10 rounded-lg border-neutral-300 bg-white text-sm shadow-sm transition-all duration-200 focus:border-neutral-400 focus:ring-neutral-400 dark:border-neutral-800 dark:bg-neutral-950 dark:focus:border-neutral-600 dark:focus:ring-neutral-700">
                            <SelectValue placeholder="Select a voice profile" />
                          </SelectTrigger>
                          <SelectContent className="rounded-lg border-neutral-200 bg-white shadow-md dark:border-neutral-800 dark:bg-neutral-950">
                            {voiceProfiles.map((voiceProfile) => (
                              <SelectItem
                                key={voiceProfile.id}
                                value={voiceProfile.id}
                                className="text-neutral-700 text-sm transition-colors duration-150 dark:text-neutral-300"
                              >
                                {voiceProfile.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
                      <FormMessage className="text-[11px]" />
                    </FormItem>
                  )}
                />
              </div>
              <motion.div
                whileTap={{ scale: 0.98 }}
                transition={{ duration: 0.1 }}
              >
                <RainbowButton
                  type="submit"
                  className="mt-4 h-11 w-full rounded-lg py-2 font-medium text-sm shadow-sm transition-all duration-300 disabled:cursor-not-allowed disabled:opacity-60"
                  disabled={
                    readerForm.formState.isSubmitting || isMetadataLoading
                  }
                >
                  <AnimatePresence mode="wait">
                    {readerForm.formState.isSubmitting ? (
                      isMetadataLoading ? (
                        <motion.span
                          key="fetching"
                          className="flex items-center justify-center gap-2"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <Globe className="h-4 w-4 animate-pulse" />
                          Fetching Article...
                        </motion.span>
                      ) : (
                        <motion.span
                          key="processing"
                          className="flex items-center justify-center gap-2"
                          initial={{ opacity: 0 }}
                          animate={{ opacity: 1 }}
                          exit={{ opacity: 0 }}
                          transition={{ duration: 0.2 }}
                        >
                          <LoaderIcon className="h-4 w-4 animate-spin" />
                          Processing...
                        </motion.span>
                      )
                    ) : openGraphMetadata ? (
                      <motion.span
                        key="generate"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        Generate Audio
                      </motion.span>
                    ) : (
                      <motion.span
                        key="start"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.2 }}
                      >
                        Paste a Blog URL to Start
                      </motion.span>
                    )}
                  </AnimatePresence>
                </RainbowButton>
              </motion.div>
            </form>
          </Form>

          <div className="mt-5 border-neutral-200 border-t pt-5 dark:border-neutral-800">
            <motion.div
              className="flex items-center gap-2 text-neutral-600 text-sm dark:text-neutral-400"
              initial={{ opacity: 0, y: 5 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2, duration: 0.3 }}
            >
              <Info className="h-4 w-4" />
              <span>Enter any blog URL to convert it to audio</span>
            </motion.div>
          </div>
        </motion.div>

        <motion.div
          className="rounded-xl border border-neutral-200 bg-neutral-50 p-6 shadow-sm lg:col-span-3 dark:border-neutral-800 dark:bg-neutral-900"
          variants={scaleIn}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
          <motion.h2
            className="mb-5 flex items-center gap-2 font-medium text-neutral-800 text-sm dark:text-white"
            initial={{ opacity: 0, y: -5 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            <Eye className="h-4 w-4" />
            Article Preview
          </motion.h2>
          <PreviewContainer
            metadata={openGraphMetadata}
            loading={isMetadataLoading}
          />
        </motion.div>
      </motion.div>

      <motion.div
        className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3"
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        transition={{ delay: 0.3 }}
      >
        {[
          {
            icon: <Music className="h-4 w-4" />,
            title: "High-Quality Audio",
            description:
              "Natural-sounding voices with proper intonation and clarity.",
          },
          {
            icon: <Globe className="h-4 w-4" />,
            title: "Multiple Languages",
            description:
              "Support for 6 languages with more being added regularly.",
          },
          {
            icon: <Mic2 className="h-4 w-4" />,
            title: "Custom Voices",
            description:
              "Choose from various voice profiles for personalized listening.",
          },
        ].map((feature, index) => (
          <motion.div
            key={index}
            className="flex items-start gap-3"
            variants={fadeIn}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.1 * index }}
          >
            <motion.div
              className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-lg bg-neutral-100 text-neutral-700 shadow-sm transition-colors duration-200 dark:bg-neutral-800 dark:text-neutral-300"
              whileHover={{ scale: 1.05 }}
              transition={{ duration: 0.2 }}
            >
              {feature.icon}
            </motion.div>
            <div>
              <h3 className="mb-1 font-medium text-neutral-800 text-sm tracking-tight dark:text-white">
                {feature.title}
              </h3>
              <p className="text-neutral-600 text-sm leading-relaxed dark:text-neutral-400">
                {feature.description}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </motion.div>
  );
};

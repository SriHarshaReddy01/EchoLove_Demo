"use client";

import { Button } from "@/components/ui/button";
import {
  Dropzone,
  DropzoneContent,
  DropzoneEmptyState,
} from "@/components/ui/dropzone";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useGeneratePresignedUploadUrl } from "@/features/media/api/hooks";
import { cleanData } from "@/lib/utils";
import {
  type VoiceProfileFormData,
  voiceProfileFormSchema,
} from "@/lib/validations/voice-profile";
import { zodResolver } from "@hookform/resolvers/zod";
import { ArrowRight } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { FormProvider, useForm } from "react-hook-form";
import { toast } from "sonner";
import { useCreateVoiceProfile } from "../api/hooks";

export const CreateVoiceProfileForm = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const redirect = searchParams.get("redirect");
  const { mutateAsync } = useCreateVoiceProfile();
  const { mutateAsync: createPresignedUploadUrl } =
    useGeneratePresignedUploadUrl();
  const voiceProfileForm = useForm<VoiceProfileFormData>({
    resolver: zodResolver(voiceProfileFormSchema),
    defaultValues: {
      name: "",
      description: "",
      isDefault: false,
    },
  });

  const uploadAudioFile = async (
    file: File,
    metadata?: Record<string, string>
  ): Promise<string> => {
    try {
      const data = await createPresignedUploadUrl({
        filename: file.name,
        fileType: "voice-profile",
        contentType: file.type,
        metadata,
      });

      if (!data.ok) {
        const response = await data.json();
        throw new Error(response.message);
      }

      const { presignedUrl, fileId } = await data.json();

      const uploadResponse = await fetch(presignedUrl, {
        method: "PUT",
        body: file,
        headers: {
          "Content-Type": file.type,
        },
      });

      if (!uploadResponse.ok) {
        throw new Error(`Upload failed with status: ${uploadResponse.status}`);
      }

      return fileId;
    } catch (error) {
      console.error("Error uploading audio file:", error);
      throw new Error("Failed to upload audio file. Please try again.");
    }
  };

  const { control, handleSubmit, watch, setValue, formState } =
    voiceProfileForm;
  const isFormSubmitting = formState.isSubmitting;
  const fileValue = watch("file");

  const handleFormSubmit = async (formData: VoiceProfileFormData) => {
    try {
      const { file, ...data } = formData;

      const fileId = await uploadAudioFile(file);
      const response = await mutateAsync({ ...cleanData(data), fileId });

      if (!response.ok) {
        const errorPayload = await response.json();
        toast.error(errorPayload.message);
        return;
      }
      toast.success(`Voice profile "${formData.name}" created successfully`);
      console.info(`Redirecting to ${redirect || "/voices"}`);
      router.push(redirect || "/voices");
      router.refresh();
    } catch (error) {
      console.error("Error submitting voice profile form:", error);
      toast.error("Failed to create voice profile. Please try again.");
    }
  };

  return (
    <FormProvider {...voiceProfileForm}>
      <Form {...voiceProfileForm}>
        <form
          onSubmit={handleSubmit(handleFormSubmit)}
          className="space-y-6"
          aria-label="Create voice profile form"
        >
          <div className="flex flex-col gap-6 lg:flex-row">
            <div className="w-full space-y-4">
              <FormField
                control={control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="profileName">Profile Name</FormLabel>
                    <FormControl>
                      <Input
                        id="profileName"
                        placeholder="e.g., Deep Narrator Voice"
                        {...field}
                        aria-required="true"
                      />
                    </FormControl>
                    <FormDescription className="text-sm">
                      A descriptive name for your voice profile
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="description"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel htmlFor="profileDescription">
                      Description
                    </FormLabel>
                    <FormControl>
                      <Textarea
                        id="profileDescription"
                        placeholder="e.g., Deep male voice with slight British accent, perfect for documentary narration"
                        {...field}
                        value={field.value || ""}
                        rows={3}
                        className="min-h-[80px] resize-y"
                      />
                    </FormControl>
                    <FormDescription className="text-sm">
                      Provide details about the voice characteristics or use
                      cases
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={control}
                name="isDefault"
                render={({ field }) => (
                  <FormItem className="flex flex-row justify-between space-x-3 space-y-0 rounded-md border bg-neutral-50 p-4 dark:bg-neutral-950">
                    <div className="space-y-1 leading-none">
                      <FormLabel
                        htmlFor="defaultProfileCheckbox"
                        className="cursor-pointer"
                      >
                        Set as default voice profile
                      </FormLabel>
                      <FormDescription className="text-sm">
                        This profile will be selected by default for new audio
                        generation
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch
                        id="defaultProfileSwitch"
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="w-full">
              <FormField
                control={control}
                name="file"
                render={() => (
                  <FormItem className="h-full">
                    <FormLabel>Voice Sample</FormLabel>
                    <FormControl className="h-full">
                      <Dropzone
                        accept={{
                          "audio/mpeg": [".mp3"],
                          "audio/wav": [".wav"],
                          "audio/ogg": [".ogg"],
                          "video/mp4": [".mp4"],
                          "video/webm": [".webm"],
                        }}
                        maxSize={10 * 1024 * 1024}
                        maxFiles={1}
                        onDrop={(acceptedFiles) => {
                          const file = acceptedFiles[0];
                          if (file) {
                            // Validate if the file type is actually an audio or video
                            const isAudioOrVideo = /^(audio|video)\//.test(file.type);
                            if (!isAudioOrVideo) {
                              toast.error("Only audio or video files are allowed");
                              return;
                            }
                          }
                          setValue("file", acceptedFiles.at(0) || null, {
                            shouldValidate: true,
                          });
                        }}
                        src={fileValue ? [fileValue] : undefined}
                        className="h-[200px] rounded-xl md:h-[250px] lg:h-full"
                      >
                        <DropzoneContent />
                        <DropzoneEmptyState />
                      </Dropzone>
                    </FormControl>
                    <FormDescription className="mt-2 text-sm">
                      Upload a clear voice sample file (MP3, WAV, OGG, MP4, or
                      WebM, max 10MB).
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <div className="flex justify-center sm:justify-start">
            <Tooltip>
              <TooltipTrigger className="w-full sm:w-auto" asChild>
                <Button
                  type="submit"
                  size="sm"
                  disabled={isFormSubmitting}
                  className="px-6 py-2"
                  icon={ArrowRight}
                  iconPlacement="right"
                >
                  {isFormSubmitting ? "Creating..." : "Create Voice Profile"}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Create a new voice profile with your settings</p>
              </TooltipContent>
            </Tooltip>
          </div>
        </form>
      </Form>
    </FormProvider>
  );
};

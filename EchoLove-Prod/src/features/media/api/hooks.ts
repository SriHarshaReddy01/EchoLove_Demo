import { client } from "@/lib/clients/rpc";
import { useMutation } from "@tanstack/react-query";
import type { InferRequestType } from "hono";

export const useGeneratePresignedUploadUrl = () =>
  useMutation({
    mutationFn: async (
      params: InferRequestType<
        (typeof client.api)["media"]["presigned-upload-url"]["$post"]
      >["json"]
    ) => await client.api.media["presigned-upload-url"].$post({ json: params }),
  });

export const useGeneratePresignedViewUrl = () =>
  useMutation({
    mutationKey: ["generate-presigned-url"],
    mutationFn: async (
      params: InferRequestType<
        (typeof client.api)["media"]["presigned-view-url"]["$post"]
      >["json"]
    ) => await client.api.media["presigned-view-url"].$post({ json: params }),
  });

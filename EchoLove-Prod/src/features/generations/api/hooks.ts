import { client } from "@/lib/clients/rpc";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { InferRequestType } from "hono";

/**
 * Hook to generate blog audio.
 * Uses a clear variable name for the audio generation request payload.
 */
export const useGenerateBlogAudio = () =>
  useMutation({
    mutationFn: async (
      audioGenerationRequestPayload: InferRequestType<
        (typeof client.api)["generations"]["new"]["$post"]
      >["json"]
    ) =>
      await client.api.generations.new.$post({
        json: audioGenerationRequestPayload,
      }),
  });

/**
 * Hook to retry blog audio generation.
 * Expects a payload with the generation ID or run ID as its parameter.
 */
export const useRetryBlogAudio = () =>
  useMutation({
    mutationFn: async (
      retryAudioGenerationRequestPayload: InferRequestType<
        (typeof client.api)["generations"][":idOrRunId"]["retry"]["$post"]
      >["param"]
    ) =>
      await client.api.generations[":idOrRunId"].retry.$post({
        param: retryAudioGenerationRequestPayload,
      }),
  });

/**
 * Hook to delete a blog audio generation.
 * Expects a generation ID as its parameter.
 */
export const useDeleteGeneration = () =>
  useMutation({
    mutationFn: async (generationId: string) =>
      await client.api.generations[":id"].$delete({
        param: { id: generationId },
      }),
  });

/**
 * Hook for polling of blog-to-voice generation request.
 * Uses a descriptive parameter name for the unique generation identifier.
 *
 * @param audioGenerationRequestId - The unique generation identifier. Polling is disabled if this is null.
 * @returns A React Query result with the generation  along with additional metadata.
 */
export const useGeneration = (audioGenerationRequestId: string | null) =>
  useQuery({
    queryKey: ["generation", audioGenerationRequestId],
    queryFn: async () => {
      if (!audioGenerationRequestId) {
        throw new Error(
          "'audioGenerationRequestId' is required to fetch generation"
        );
      }

      const generationResponse = await client.api.generations[
        ":idOrRunId"
      ].$get({
        param: { idOrRunId: audioGenerationRequestId },
      });

      if (!generationResponse.ok) {
        // The API returned an error
        const errorData = await generationResponse.json();
        throw new Error(`${generationResponse.status}: ${errorData.message}`);
      }

      return await generationResponse.json();
    },
    enabled: Boolean(audioGenerationRequestId),

    retry: (_, error: unknown) => {
      if (
        error instanceof Error &&
        error.message.includes("404") &&
        audioGenerationRequestId?.startsWith("run_")
      ) {
        return true;
      }
      return false;
    },

    refetchInterval: ({ state }) => {
      if (state.error) return false;
      if (!state.data) return 3000;

      if ("isComplete" in state.data && state.data.isComplete) return false;
      if ("hasError" in state.data && state.data.hasError) return false;
      if (
        "status" in state.data &&
        (state.data.status === "FAILED" || state.data.status === "COMPLETED")
      )
        return false;

      // Otherwise keep polling
      return 3000;
    },
  });

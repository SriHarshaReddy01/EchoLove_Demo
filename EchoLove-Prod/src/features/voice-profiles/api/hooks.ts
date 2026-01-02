import { client } from "@/lib/clients/rpc";
import type { Prisma } from "@prisma/client";
import { useMutation, useQuery } from "@tanstack/react-query";
import type { InferRequestType } from "hono";

export type VoiceProfile = Prisma.VoiceProfileGetPayload<{
  include: { user: true; mediaFile: true };
}>;

export const useCreateVoiceProfile = () =>
  useMutation({
    mutationFn: async (
      payload: InferRequestType<
        (typeof client.api)["voice-profiles"]["$post"]
      >["json"]
    ) => await client.api["voice-profiles"].$post({ json: payload }),
  });

export const useGetVoiceProfile = (id: string) =>
  useQuery({
    queryKey: ["voice-profile", id],
    queryFn: async () =>
      (
        await client.api["voice-profiles"][":id"].$get({ param: { id } })
      ).json(),
  });

export const useUpdateVoiceProfile = () =>
  useMutation({
    mutationFn: async ({
      id,
      ...payload
    }: InferRequestType<
      (typeof client.api)["voice-profiles"][":id"]["$patch"]
    >["json"] & { id: string }) =>
      await client.api["voice-profiles"][":id"].$patch({
        param: { id },
        json: payload,
      }),
  });

export const useDeleteVoiceProfile = () =>
  useMutation({
    mutationFn: async (id: string) =>
      (
        await client.api["voice-profiles"][":id"].$delete({ param: { id } })
      ),
  });

export const useListVoiceProfiles = (
  params: InferRequestType<
    (typeof client.api)["voice-profiles"]["$get"]
  >["query"]
) =>
  useQuery({
    queryKey: ["voice-profiles", params],
    queryFn: async () =>
      (
        await client.api["voice-profiles"].$get({
          query: {
            page: String(params.page),
            pageSize: String(params.pageSize),
          },
        })
      ).json(),
  });

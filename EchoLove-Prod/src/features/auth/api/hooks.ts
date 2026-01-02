import { client } from "@/lib/clients/rpc";
import type { InviteUserInput } from "@/lib/validations/user";
import type {
  SubscriptionStatus,
  SubscriptionTier,
  UserRole,
} from "@prisma/client";
import { useMutation } from "@tanstack/react-query";

export const useCreateInvitation = () =>
  useMutation({
    mutationFn: async (invitations: InviteUserInput) =>
      await client.api.users.invitations.$post({ json: invitations }),
  });

export const useUpdateSubscriptionTier = () =>
  useMutation({
    mutationFn: async (data: {
      userId: string;
      subscriptionTier: SubscriptionTier;
    }) =>
      await client.api.users[":userId"].subscription.tier.$put({
        param: { userId: data.userId },
        json: { subscriptionTier: data.subscriptionTier },
      }),
  });

export const useUpdateSubscriptionStatus = () =>
  useMutation({
    mutationFn: async (data: {
      userId: string;
      subscriptionStatus: SubscriptionStatus;
    }) =>
      await client.api.users[":userId"].subscription.status.$put({
        param: { userId: data.userId },
        json: { subscriptionStatus: data.subscriptionStatus },
      }),
  });

export const useUpdateUserRole = () =>
  useMutation({
    mutationFn: async (data: { userId: string; role: UserRole }) =>
      await client.api.users[":userId"].role.$put({
        param: { userId: data.userId },
        json: { role: data.role },
      }),
  });

export const useRevokeInvitation = () =>
  useMutation({
    mutationFn: async (invitationId: string) =>
      await client.api.users.invitations[":invitationId"].$delete({
        param: { invitationId },
      }),
  });

export const useDeleteUser = () =>
  useMutation({
    mutationFn: async (userId: string) =>
      await client.api.users[":userId"].$delete({
        param: { userId },
      }),
  });

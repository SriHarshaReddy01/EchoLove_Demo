import { clerk } from "@/lib/clients/clerk";
import {
  createInternalServerError,
  createUnauthorizedError,
} from "@/lib/errors";
import { inviteUserSchema } from "@/lib/validations/user";
import type { ClerkAPIError } from "@clerk/types";
import { getAuth } from "@hono/clerk-auth";
import { zValidator } from "@hono/zod-validator";
import { SubscriptionStatus, SubscriptionTier, UserRole } from "@prisma/client";
import { Hono } from "hono";
import { z } from "zod";
import {
  deleteUser,
  deleteUserStorage,
  getUser,
  inviteUsers,
  updateSubscriptionStatus,
  updateUserRole,
  updateUserSubscriptionTier,
} from "./service";

interface ClerkAPIResponseError extends Error {
  clerkError: true;
  status: number;
  message: string;
  clerkTraceId?: string;
  errors: ClerkAPIError[];
  toString: () => string;
}

const updateSubscriptionTierSchema = z.object({
  subscriptionTier: z.nativeEnum(SubscriptionTier),
});

const updateSubscriptionStatusSchema = z.object({
  subscriptionStatus: z.nativeEnum(SubscriptionStatus),
});

const updateUserRoleSchema = z.object({
  role: z.nativeEnum(UserRole),
});

export const userRoutes = new Hono()
  .post("/invitations", zValidator("json", inviteUserSchema), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
      const payload = c.req.valid("json");
      const currentUser = await getUser(auth.userId);
      if (currentUser?.role !== UserRole.ADMIN)
        return c.json(...createUnauthorizedError());
      await inviteUsers(payload);
      return c.json(
        { message: "Successfuly invited the specified users." },
        200
      );
    } catch (error) {
      switch (true) {
        case (error as ClerkAPIResponseError).clerkError:
          return c.json(
            ...createInternalServerError({
              message: (error as ClerkAPIResponseError).message,
            })
          );
        default:
          return c.json(
            ...createInternalServerError({
              message:
                `Something unexpected happened, please try again later: \n${
                  (error as Error).message
                }.` as const,
            })
          );
      }
    }
  })
  .delete("/invitations/:invitationId", async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      const currentUser = await getUser(auth.userId);
      if (currentUser?.role !== UserRole.ADMIN)
        return c.json(...createUnauthorizedError());

      const invitationId = c.req.param("invitationId");
      await clerk.invitations.revokeInvitation(invitationId);

      return c.json(
        { success: true, message: "Invitation revoked successfully." },
        200
      );
    } catch (error) {
      switch (true) {
        case (error as ClerkAPIResponseError).clerkError:
          return c.json(
            ...createInternalServerError({
              message: (error as ClerkAPIResponseError).message,
            })
          );
        default:
          return c.json(
            ...createInternalServerError({
              message: error instanceof Error ? error.message : String(error),
            })
          );
      }
    }
  })
  .put(
    "/:userId/subscription/tier",
    zValidator("json", updateSubscriptionTierSchema),
    async (c) => {
      try {
        const auth = getAuth(c);
        if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
        const currentUser = await getUser(auth.userId);
        if (currentUser?.role !== UserRole.ADMIN)
          return c.json(...createUnauthorizedError());

        const targetUserId = c.req.param("userId");
        const payload = c.req.valid("json");

        const updatedSubscription = await updateUserSubscriptionTier(
          targetUserId,
          payload.subscriptionTier
        );
        return c.json(
          {
            message: "Subscription tier updated successfully.",
            data: updatedSubscription,
          },
          200
        );
      } catch (error) {
        return c.json(
          ...createInternalServerError({
            message: error instanceof Error ? error.message : String(error),
          })
        );
      }
    }
  )
  .put(
    "/:userId/subscription/status",
    zValidator("json", updateSubscriptionStatusSchema),
    async (c) => {
      try {
        const auth = getAuth(c);
        if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
        const currentUser = await getUser(auth.userId);
        if (currentUser?.role !== UserRole.ADMIN)
          return c.json(...createUnauthorizedError());

        const targetUserId = c.req.param("userId");
        const payload = c.req.valid("json");

        const updatedSubscription = await updateSubscriptionStatus(
          targetUserId,
          payload.subscriptionStatus
        );
        return c.json(
          {
            message: "Subscription status updated successfully.",
            data: updatedSubscription,
          },
          200
        );
      } catch (error) {
        return c.json(
          ...createInternalServerError({
            message: error instanceof Error ? error.message : String(error),
          })
        );
      }
    }
  )
  .put("/:userId/role", zValidator("json", updateUserRoleSchema), async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());
      const currentUser = await getUser(auth.userId);
      if (currentUser?.role !== UserRole.ADMIN)
        return c.json(...createUnauthorizedError());

      const targetUserId = c.req.param("userId");
      const payload = c.req.valid("json");

      const updatedUser = await updateUserRole(targetUserId, payload.role);
      return c.json(
        {
          message: "User role updated successfully.",
          data: updatedUser,
        },
        200
      );
    } catch (error) {
      return c.json(
        ...createInternalServerError({
          message: error instanceof Error ? error.message : String(error),
        })
      );
    }
  })
  .delete("/:userId", async (c) => {
    try {
      const auth = getAuth(c);
      if (!auth || !auth.userId) return c.json(...createUnauthorizedError());

      // Only allow admins to delete users
      const currentUser = await getUser(auth.userId);
      if (currentUser?.role !== UserRole.ADMIN)
        return c.json(...createUnauthorizedError());

      const targetUserId = c.req.param("userId");

      // Security check: Prevent admin from deleting themselves
      if (targetUserId === auth.userId) {
        return c.json(
          ...createInternalServerError({
            message: "You cannot delete your own admin account",
          })
        );
      }

      // First delete all user storage files
      await deleteUserStorage(targetUserId);

      // Then delete the user from the database
      await deleteUser(targetUserId);

      await clerk.users.deleteUser(targetUserId);

      return c.json(
        {
          success: true,
          message: "User and all associated data successfully deleted",
        },
        200
      );
    } catch (error) {
      return c.json(
        ...createInternalServerError({
          message: error instanceof Error ? error.message : String(error),
        })
      );
    }
  });

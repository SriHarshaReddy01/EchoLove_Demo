import {
  type CreateUserInput,
  createUser,
  deleteUser,
  updateUser,
} from "@/features/auth/server/service";
import { env } from "@/lib/env";
import type {
  DeletedObjectJSON,
  UserJSON,
  WebhookEvent,
} from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { Webhook } from "svix";

const normalizeUserData = (data: UserJSON): CreateUserInput => ({
  id: data.id,
  avatar: data.image_url,
  username: data.username,
  lastName: data.last_name,
  firstName: data.first_name,
  email: data.email_addresses.at(0)?.email_address,
  phoneNumber: data.phone_numbers.at(0)?.phone_number,
  hasPrivacyConsent: data.public_metadata?.hasPrivacyConsent as boolean,
  publicMetadata: data.public_metadata,
});

const handleUserCreated = async (data: UserJSON): Promise<Response> => {
  try {
    const userData = normalizeUserData(data);

    await createUser(userData);

    console.info("[Webhook] User created", {
      userId: userData.id,
      email: userData.email,
      timestamp: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 201,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[Webhook] Error handling user creation", {
      userId: data.id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

const handleUserUpdated = async (data: UserJSON): Promise<Response> => {
  try {
    const { id, ...payload } = normalizeUserData(data);

    await updateUser(id, payload);

    console.info("[Webhook] User updated", {
      userId: id,
      email: payload.email,
      timestamp: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[Webhook] Error handling user update", {
      userId: data.id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

const _handleUserDeleted = async (
  data: DeletedObjectJSON
): Promise<Response> => {
  try {
    const { id: userId } = data;

    if (!userId) {
      throw new Error("User ID not provided in deletion webhook");
    }

    await deleteUser(userId);

    console.info("[Webhook] User deleted", {
      userId,
      timestamp: new Date().toISOString(),
    });

    return new Response(JSON.stringify({ success: true }), {
      status: 200,
      headers: { "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("[Webhook] Error handling user deletion", {
      userId: data.id,
      error: error instanceof Error ? error.message : "Unknown error",
    });
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

export const POST = async (request: Request): Promise<Response> => {
  try {
    if (!env.CLERK_WEBHOOK_SECRET) {
      throw new Error("CLERK_WEBHOOK_SECRET is not configured");
    }

    const headerPayload = await headers();
    const svixId = headerPayload.get("svix-id");
    const svixTimestamp = headerPayload.get("svix-timestamp");
    const svixSignature = headerPayload.get("svix-signature");

    if (!svixId || !svixTimestamp || !svixSignature) {
      throw new Error("Missing required Svix headers");
    }

    const payload = (await request.json()) as object;
    const body = JSON.stringify(payload);

    const webhook = new Webhook(env.CLERK_WEBHOOK_SECRET);

    let event: WebhookEvent;
    try {
      event = webhook.verify(body, {
        "svix-id": svixId,
        "svix-timestamp": svixTimestamp,
        "svix-signature": svixSignature,
      }) as WebhookEvent;
    } catch (error) {
      console.error("[Webhook] Signature verification failed", {
        error: error instanceof Error ? error.message : "Unknown error",
        svixId,
      });
      return new Response(
        JSON.stringify({ success: false, error: "Invalid signature" }),
        {
          status: 401,
          headers: { "Content-Type": "application/json" },
        }
      );
    }

    const { id } = event.data;
    const eventType = event.type;

    console.info("[Webhook] Received event", {
      id,
      eventType,
      timestamp: new Date().toISOString(),
    });

    switch (eventType) {
      case "user.created":
        return await handleUserCreated(event.data);
      case "user.updated":
        return await handleUserUpdated(event.data);
      default:
        return new Response(
          JSON.stringify({ success: true, message: "Unhandled event type" }),
          {
            status: 200,
            headers: { "Content-Type": "application/json" },
          }
        );
    }
  } catch (error) {
    console.error("[Webhook] Unhandled error", {
      error: error instanceof Error ? error.message : "Unknown error",
      timestamp: new Date().toISOString(),
    });
    return new Response(
      JSON.stringify({ success: false, error: "Internal server error" }),
      {
        status: 500,
        headers: { "Content-Type": "application/json" },
      }
    );
  }
};

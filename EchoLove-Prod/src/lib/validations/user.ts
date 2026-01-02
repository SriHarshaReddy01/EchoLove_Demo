import { SubscriptionTier } from "@prisma/client";
import { z } from "zod";

const EMAIL_REGEX = /^[\w+-.%]+@[\w.-]+\.[A-Za-z]{2,4}$/;

const inviteUserSchema = z.object({
  emailAddresses: z
    .string({
      required_error:
        "Please provide a comma-separated list of valid email addresses.",
    })
    .refine(
      (data) => {
        const emails = data.split(",");
        return emails.every((email) => email.trim().match(EMAIL_REGEX));
      },
      {
        message:
          "Invalid email address format. Please provide a comma-separated list of valid email addresses.",
      }
    ),
  subscriptionTier: z.nativeEnum(SubscriptionTier),
});

type InviteUserInput = z.infer<typeof inviteUserSchema>;

export { inviteUserSchema };
export type { InviteUserInput };

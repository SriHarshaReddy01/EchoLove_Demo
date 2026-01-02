"use client";

import { Button } from "@/components/ui/button";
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
import { useCreateInvitation } from "@/features/auth/api/hooks";
import { subscriptionPresets } from "@/lib/config/subscription-presets";
import { type InviteUserInput, inviteUserSchema } from "@/lib/validations/user";
import { zodResolver } from "@hookform/resolvers/zod";
import { SubscriptionTier } from "@prisma/client";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { toast } from "sonner";

interface InvitationFormProps {
  handleSuccess?: () => void;
}

export const InvitationForm = ({ handleSuccess }: InvitationFormProps) => {
  const router = useRouter();
  const form = useForm<InviteUserInput>({
    resolver: zodResolver(inviteUserSchema),
    defaultValues: {
      emailAddresses: "",
      subscriptionTier: SubscriptionTier.FREE,
    },
  });

  const { handleSubmit, reset, control, formState } = form;
  const { mutateAsync, isPending } = useCreateInvitation();

  const onSubmit = async (data: InviteUserInput) => {
    try {
      const response = await mutateAsync(data);
      if (!response.ok) throw new Error("Failed to send invitation");
      toast.success("Invitation(s) sent successfully!");
      reset();
      router.refresh();
      handleSuccess?.();
    } catch (error) {
      toast.error("Error sending invitations. Please try again.");
      console.error("Error sending invitation", error);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <h2 className="font-semibold text-xl">Send Invitation</h2>

        <FormField
          control={control}
          name="emailAddresses"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Email Addresses</FormLabel>
              <FormControl>
                <Input
                  placeholder="Enter comma-separated email addresses"
                  {...field}
                />
              </FormControl>
              {formState.errors.emailAddresses && (
                <FormMessage>
                  {formState.errors.emailAddresses.message}
                </FormMessage>
              )}
            </FormItem>
          )}
        />

        <FormField
          control={control}
          name="subscriptionTier"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Subscription Tier</FormLabel>
              <FormControl>
                <Select value={field.value} onValueChange={field.onChange}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a tier" />
                  </SelectTrigger>
                  <SelectContent>
                    {Object.entries(subscriptionPresets).map(
                      ([tier, preset]) => (
                        <SelectItem key={tier} value={tier}>
                          {preset.name}
                        </SelectItem>
                      )
                    )}
                  </SelectContent>
                </Select>
              </FormControl>
              {formState.errors.subscriptionTier && (
                <FormMessage>
                  {formState.errors.subscriptionTier.message}
                </FormMessage>
              )}
            </FormItem>
          )}
        />

        <Button type="submit" disabled={isPending} className="w-full">
          {isPending ? "Sending..." : "Send Invitation"}
        </Button>
      </form>
    </Form>
  );
};

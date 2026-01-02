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
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useAuth } from "@clerk/nextjs";
import {
  type SubscriptionStatus,
  type SubscriptionTier,
  UserRole,
} from "@prisma/client";
import { Loader2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import {
  useUpdateSubscriptionStatus,
  useUpdateSubscriptionTier,
  useUpdateUserRole,
} from "../api/hooks";

interface SubscriptionUpdatePopoverProps {
  userId: string;
  currentRole: UserRole;
  currentTier?: SubscriptionTier;
  currentStatus?: SubscriptionStatus;
}

interface FormValues {
  role: UserRole;
  subscriptionTier: SubscriptionTier;
  subscriptionStatus: SubscriptionStatus;
}

const subscriptionTierOptions: { label: string; value: SubscriptionTier }[] = [
  { label: "Free", value: "FREE" },
  { label: "Basic", value: "BASIC" },
  { label: "Premium", value: "PREMIUM" },
  { label: "Enterprise", value: "ENTERPRISE" },
];

const subscriptionStatusOptions: {
  label: string;
  value: SubscriptionStatus;
}[] = [
  { label: "Active", value: "ACTIVE" },
  { label: "Past Due", value: "PAST_DUE" },
  { label: "Canceled", value: "CANCELED" },
  { label: "Expired", value: "EXPIRED" },
  { label: "Trialing", value: "TRIALING" },
];

const userRoleOptions: {
  label: string;
  value: UserRole;
}[] = [
  { label: "Admin", value: UserRole.ADMIN },
  { label: "Basic Member", value: UserRole.BASIC_MEMBER },
];

export const SubscriptionUpdatePopover = ({
  userId,
  currentRole,
  currentTier,
  currentStatus,
}: SubscriptionUpdatePopoverProps) => {
  const router = useRouter();
  const auth = useAuth();
  const [open, setOpen] = useState(false);
  const form = useForm<FormValues>({
    defaultValues: {
      role: currentRole,
      subscriptionTier: currentTier,
      subscriptionStatus: currentStatus,
    },
  });

  const updateTierMutation = useUpdateSubscriptionTier();
  const updateStatusMutation = useUpdateSubscriptionStatus();
  const updateUserRole = useUpdateUserRole();

  const loading =
    updateTierMutation.isPending ||
    updateStatusMutation.isPending ||
    updateUserRole.isPending;

  const onSubmit = async (values: FormValues) => {
    try {
      if (auth.userId !== userId && values.role !== currentRole) {
        const response = await updateUserRole.mutateAsync({
          userId,
          role: values.role,
        });
        if (!response.ok) throw new Error("Failed to update user role");
      }
      if (values.subscriptionTier !== currentTier) {
        const response = await updateTierMutation.mutateAsync({
          userId,
          subscriptionTier: values.subscriptionTier,
        });
        if (!response.ok) throw new Error("Failed to update subscription");
      }
      if (values.subscriptionStatus !== currentStatus) {
        const response = await updateStatusMutation.mutateAsync({
          userId,
          subscriptionStatus: values.subscriptionStatus,
        });
        if (!response.ok) throw new Error("Failed to update subscription");
      }
      setOpen(false);
      router.refresh();
    } catch (error) {
      toast("Failed to update subscription");
      console.error("Failed to update subscription", error);
    }
  };

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button variant="outline" size="sm">
          Update Subscription
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-56 p-4">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-2">
            <FormField
              control={form.control}
              name="subscriptionTier"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">Subscription Tier</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select Tier" />
                      </SelectTrigger>
                      <SelectContent>
                        {subscriptionTierOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="subscriptionStatus"
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">Subscription Status</FormLabel>
                  <FormControl>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {subscriptionStatusOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="role"
              disabled={auth.userId === userId}
              render={({ field }) => (
                <FormItem className="space-y-1">
                  <FormLabel className="text-sm">User Role</FormLabel>
                  <FormControl>
                    <Select
                      value={field.value}
                      onValueChange={field.onChange}
                      disabled={auth.userId === userId}
                    >
                      <SelectTrigger className="h-8">
                        <SelectValue placeholder="Select Status" />
                      </SelectTrigger>
                      <SelectContent>
                        {userRoleOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </FormControl>
                  <FormMessage className="text-xs" />
                </FormItem>
              )}
            />
            <Button
              type="submit"
              className="h-8 w-full text-sm"
              disabled={loading}
            >
              {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Changes
            </Button>
          </form>
        </Form>
      </PopoverContent>
    </Popover>
  );
};

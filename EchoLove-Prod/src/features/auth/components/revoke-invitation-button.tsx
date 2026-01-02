"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useRevokeInvitation } from "../api/hooks";

interface RevokeInvitationButtonProps {
  invitationId: string;
}

export const RevokeInvitationButton = ({
  invitationId,
}: RevokeInvitationButtonProps) => {
  const router = useRouter();
  const { mutate: revokeInvitation, isPending } = useRevokeInvitation();
  const handleRevoke = () => {
    revokeInvitation(invitationId);
    router.refresh();
  };
  return (
    <AlertDialog>
      <AlertDialogTrigger
        className={cn(
          buttonVariants({
            variant: "destructive",
            size: "icon",
          }),
          "size-7"
        )}
        disabled={isPending}
      >
        <Trash2 className="!size-3.5" />
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[400px] rounded-2xl p-4">
        <AlertDialogHeader className="space-y-2">
          <AlertDialogTitle className="font-semibold text-lg">
            Revoke Invitation
          </AlertDialogTitle>
          <AlertDialogDescription>
            Are you sure you want to revoke this invitation? This action cannot
            be undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-4 flex gap-2">
          <AlertDialogCancel className="h-9 px-3 font-medium text-sm">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleRevoke}
            disabled={isPending}
            className="h-9 bg-red-600 px-3 font-medium text-sm text-white hover:bg-red-700"
          >
            {isPending ? "Revoking..." : "Revoke"}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

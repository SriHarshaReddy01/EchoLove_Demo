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
import { AlertTriangle, CircleOff, Loader2, Trash2 } from "lucide-react";
import { useRouter } from "next/navigation";
import { useDeleteUser } from "../api/hooks";

interface DeleteUserButtonProps {
  userId: string;
}

export const DeleteUserButton = ({ userId }: DeleteUserButtonProps) => {
  const router = useRouter();
  const { mutate: revokeDeleteUser, isPending } = useDeleteUser();
  const handleDelete = () => {
    revokeDeleteUser(userId);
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
          "size-[31px]"
        )}
        disabled={isPending}
      >
        <Trash2 className="!size-3.5" />
      </AlertDialogTrigger>
      <AlertDialogContent className="max-w-[400px] rounded-2xl p-4">
        <AlertDialogHeader className="space-y-1.5">
          <AlertDialogTitle className="flex items-center gap-2 font-semibold text-lg">
            <Trash2 className="size-4 text-red-500" />
            Delete User Account
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            This will permanently delete:
            <div className="mt-2 grid grid-cols-2 gap-x-2 gap-y-1 text-xs">
              <div className="flex items-center gap-1">
                <CircleOff className="size-3 text-red-500" />
                <span>User profile</span>
              </div>
              <div className="flex items-center gap-1">
                <CircleOff className="size-3 text-red-500" />
                <span>Voice profiles</span>
              </div>
              <div className="flex items-center gap-1">
                <CircleOff className="size-3 text-red-500" />
                <span>Generated audio</span>
              </div>
              <div className="flex items-center gap-1">
                <CircleOff className="size-3 text-red-500" />
                <span>Subscription data</span>
              </div>
              <div className="flex items-center gap-1">
                <CircleOff className="size-3 text-red-500" />
                <span>Analytics history</span>
              </div>
              <div className="flex items-center gap-1">
                <CircleOff className="size-3 text-red-500" />
                <span>Cloud storage files</span>
              </div>
            </div>
            <div className="mt-2 flex items-center gap-1.5 font-medium text-red-500 text-xs">
              <AlertTriangle className="size-3.5" />
              This action cannot be undone.
            </div>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="mt-3 flex gap-2">
          <AlertDialogCancel className="h-8 px-3 font-medium text-xs">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={handleDelete}
            disabled={isPending}
            className="flex h-8 items-center gap-1.5 bg-red-600 px-3 font-medium text-white text-xs hover:bg-red-700"
          >
            {isPending ? (
              <>
                <Loader2 className="size-3 animate-spin" />
                Deleting...
              </>
            ) : (
              <>
                <Trash2 className="size-3" />
                Delete Permanently
              </>
            )}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

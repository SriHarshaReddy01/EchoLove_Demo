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
} from "@/components/ui/alert-dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { formatDistanceToNow } from "date-fns";
import {
  Check,
  Edit,
  MoreVertical,
  PauseCircle,
  PlayCircle,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { useCallback, useRef, useState } from "react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

import { cn } from "@/lib/utils";

import { useGeneratePresignedViewUrl } from "@/features/media/api/hooks";
import { useRouter } from "next/navigation";
import {
  type VoiceProfile,
  useDeleteVoiceProfile,
  useUpdateVoiceProfile,
} from "../api/hooks";
import { toast } from "sonner";

interface VoiceProfileCardProps {
  profile: VoiceProfile;
}

type VoiceProfileHeaderProps = {
  isEditing: boolean;
  profile: VoiceProfile;
  editedName: string;
  setEditedName: React.Dispatch<React.SetStateAction<string>>;
  editedDescription: string;
  setEditedDescription: React.Dispatch<React.SetStateAction<string>>;
};

const VoiceProfileHeader = ({
  isEditing,
  profile,
  editedName,
  setEditedName,
  editedDescription,
  setEditedDescription,
}: VoiceProfileHeaderProps) => {
  return (
    <CardHeader className="space-y-2.5 px-5.5 pt-5.5 pb-0 transition-all duration-200">
      {isEditing ? (
        <>
          {/* Title Row in Edit Mode */}
          <div className="flex items-center gap-2">
            <input
              className="truncate bg-transparent font-medium text-[15px] text-foreground tracking-tight outline-none"
              placeholder="Update Voice Label"
              value={editedName}
              onChange={(e) => setEditedName(e.target.value)}
              autoFocus
            />
          </div>
          {/* Description Row in Edit Mode */}
          <textarea
            className="line-clamp-2 max-h-5 resize-none bg-transparent text-[13px] text-muted-foreground/80 outline-none"
            value={editedDescription}
            onChange={(e) => setEditedDescription(e.target.value)}
          />
        </>
      ) : (
        <>
          {/* Title Row in View Mode */}
          <div className="flex items-center justify-between">
            <CardTitle className="truncate font-medium text-[15px] text-foreground">
              {profile.name}
            </CardTitle>
            {profile.isDefault && (
              <Badge
                variant="secondary"
                className="h-4.5 rounded-full border border-secondary/30 bg-secondary/30 px-2.5 py-0.5 font-normal text-xs"
              >
                Default
              </Badge>
            )}
          </div>
          {/* Description Row in View Mode */}
          <CardDescription className="line-clamp-2 text-[13px] text-muted-foreground/80">
            {profile.description}
          </CardDescription>
        </>
      )}
    </CardHeader>
  );
};

type VoiceProfileFooterProps = {
  isEditing: boolean;
  isUpdating: boolean;
  isDeleting: boolean;
  profile: VoiceProfile;
  handleSaveChanges: () => void;
  handleToggleEdit: () => void;
  handleMakeDefault: () => void;
  handleDelete: () => void;
};

const VoiceProfileFooter = ({
  isEditing,
  isUpdating,
  isDeleting,
  profile,
  handleSaveChanges,
  handleToggleEdit,
  handleMakeDefault,
  handleDelete,
}: VoiceProfileFooterProps) => {
  return (
    <CardFooter className="mt-auto flex flex-col gap-2 border-border/50 border-t px-5.5 py-3.5 text-muted-foreground/70 text-xs transition-all duration-200 sm:flex-row sm:items-center sm:justify-between">
      {/* Timestamp & Default Badge */}
      <div className="flex flex-wrap items-center gap-2">
        <span>
          Created{" "}
          {formatDistanceToNow(profile.createdAt, {
            addSuffix: true,
          })}
        </span>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2">
        {isEditing ? (
          <>
            <Button
              variant="outline"
              size="icon"
              onClick={handleToggleEdit}
              title="Cancel Editing"
            >
              <X size={14} />
            </Button>
            <Button
              variant="default"
              size="icon"
              onClick={handleSaveChanges}
              disabled={isUpdating}
              className="flex items-center gap-1"
            >
              <Check size={14} />
            </Button>
          </>
        ) : (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button
                variant="ghost"
                size="icon"
                className="-mr-2 flex items-center rounded-full text-neutral-500 transition-colors hover:bg-neutral-200 hover:text-neutral-700 hover:dark:bg-neutral-100"
                disabled={isUpdating || isDeleting}
                aria-label="Menu options"
              >
                <MoreVertical size={16} />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent
              align="end"
              className="w-40 rounded-lg py-1 shadow-lg"
            >
              <DropdownMenuItem
                onClick={handleToggleEdit}
                disabled={isUpdating || isDeleting}
                className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-neutral-100"
              >
                <Edit size={14} className="text-neutral-500" />
                <span>Edit</span>
              </DropdownMenuItem>
              {!profile.isDefault && (
                <DropdownMenuItem
                  onClick={handleMakeDefault}
                  disabled={isUpdating || isDeleting}
                  className="flex cursor-pointer items-center gap-2 px-3 py-2 text-sm hover:bg-neutral-100"
                >
                  <Star size={14} className="text-neutral-500" />
                  <span>Set as Default</span>
                </DropdownMenuItem>
              )}
              <DropdownMenuSeparator className="my-1 border-neutral-200" />
              <DropdownMenuItem
                onClick={handleDelete}
                disabled={isUpdating || isDeleting}
                className="hover:!text-red-600 flex cursor-pointer items-center gap-2 px-3 py-2 text-red-600 text-sm hover:bg-red-50"
              >
                <Trash2 size={14} className="text-red-600" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )}
      </div>
    </CardFooter>
  );
};

export const VoiceProfileCard = ({ profile }: VoiceProfileCardProps) => {
  const router = useRouter();
  const [isEditing, setIsEditing] = useState(false);
  const [editedName, setEditedName] = useState(profile.name);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [editedDescription, setEditedDescription] = useState(
    profile.description || ""
  );

  // State and reference for safe audio playback
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const audioElementRef = useRef<HTMLAudioElement | null>(null);

  const { mutateAsync: updateVoiceProfile, isPending: isUpdating } =
    useUpdateVoiceProfile();
  const { mutateAsync: deleteVoiceProfile, isPending: isDeleting } =
    useDeleteVoiceProfile();
  const { mutateAsync: getPresignedAudioUrl } = useGeneratePresignedViewUrl();

  const handleToggleEdit = useCallback(() => {
    if (isEditing) {
      setEditedName(profile.name);
      setEditedDescription(profile.description || "");
    }
    setIsEditing(!isEditing);
  }, [isEditing, profile.name, profile.description]);

  const handleSaveChanges = useCallback(async () => {
    try {
      await updateVoiceProfile({
        id: profile.id,
        name: editedName,
        description: editedDescription,
      });
      router.refresh();
      setIsEditing(false);
    } catch (updateError) {
      console.error("Failed to update profile:", updateError);
    }
  }, [updateVoiceProfile, profile.id, editedName, editedDescription, router]);

  // Function to toggle audio playback with play/pause functionality
  const handleToggleAudioPlayback = useCallback(async () => {
    // Pause the audio if it's already playing.
    if (isAudioPlaying && audioElementRef.current) {
      audioElementRef.current.pause();
      setIsAudioPlaying(false);
      return;
    }

    // Otherwise, fetch the audio and start playback safely.
    try {
      if (!profile.mediaFileId) {
        throw new Error("Media file not found for this voice profile.");
      }
      const requestData = { fileId: profile.mediaFileId };
      const presignedResponse = await getPresignedAudioUrl(requestData);
      if (!presignedResponse.ok) {
        const errorResponse = await presignedResponse.json();
        throw new Error(
          `Unable to generate presigned URL: ${errorResponse.message}`
        );
      }
      const responseData = await presignedResponse.json();

      // Create a new Audio element with the URL
      const newAudioElement = new Audio(responseData.presignedUrl);
      // Register an event listener to safely reset the state when audio ends.
      newAudioElement.addEventListener("ended", () => {
        setIsAudioPlaying(false);
      });
      // Start playback
      audioElementRef.current = newAudioElement;
      newAudioElement
        .play()
        .then(() => {
          setIsAudioPlaying(true);
        })
        .catch((playbackError) => {
          console.error("Playback error:", playbackError);
        });
    } catch (playError) {
      console.error("Failed to toggle audio playback:", playError);
    }
  }, [isAudioPlaying, getPresignedAudioUrl, profile.mediaFileId]);

  /**
   * Make this profile the default.
   */
  const handleMakeDefault = useCallback(async () => {
    try {
      await updateVoiceProfile({
        id: profile.id,
        isDefault: true,
      });
      router.refresh();
    } catch (defaultError) {
      console.error("Failed to make profile default:", defaultError);
    }
  }, [profile.id, router, updateVoiceProfile]);

  /**
   * Delete this profile.
   */
  const handleDelete = useCallback(async () => {
    try {
      const response = await deleteVoiceProfile(profile.id);

      if (!response.ok) {
        if (response.status === 400) {
          const errorResponse = await response.json();
          toast.error(errorResponse.message);
          return;
        }
        throw new Error("Failed to delete voice profile.");
      }

      setIsDeleteDialogOpen(false);
      router.refresh();
      toast.success("Voice profile deleted successfully.");
    } catch (error) {
      console.error("Failed to delete profile:", error);
      setIsDeleteDialogOpen(false);
    }
  }, [deleteVoiceProfile, profile.id, router]);

  return (
    <Card
      className={cn(
        "group flex h-full flex-col overflow-hidden border border-border/70",
        "hover:border-border dark:border-border/60 dark:hover:border-border/90",
        "bg-neutral-50 backdrop-blur-sm transition-all duration-200 hover:shadow-md dark:bg-neutral-950"
      )}
    >
      <VoiceProfileHeader
        isEditing={isEditing}
        profile={profile}
        editedName={editedName}
        setEditedName={setEditedName}
        editedDescription={editedDescription}
        setEditedDescription={setEditedDescription}
      />

      {/* Main Content: Interactive Audio Play/Pause Button */}
      <CardContent className="flex flex-grow items-center justify-center px-5.5 py-4.5">
        <Button
          variant="outline"
          onClick={handleToggleAudioPlayback}
          disabled={isEditing}
          className="w-full rounded-lg border-[1.5px] border-border/60 bg-background/50 py-5.5 transition-all hover:border-border hover:bg-background/80"
        >
          <div className="flex items-center gap-2.5 font-medium text-[13px]">
            {isAudioPlaying ? (
              <PauseCircle size={18} className="text-primary" />
            ) : (
              <PlayCircle size={18} className="text-primary" />
            )}
            <span>{isAudioPlaying ? "Pause Sample" : "Play Sample"}</span>
          </div>
        </Button>
      </CardContent>

      <VoiceProfileFooter
        isEditing={isEditing}
        isUpdating={isUpdating}
        isDeleting={isDeleting}
        profile={profile}
        handleSaveChanges={handleSaveChanges}
        handleToggleEdit={handleToggleEdit}
        handleMakeDefault={handleMakeDefault}
        handleDelete={() => setIsDeleteDialogOpen(true)}
      />
      <AlertDialog
        open={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
      >
        <AlertDialogContent className="max-w-[400px] rounded-2xl p-4">
          <AlertDialogHeader className="space-y-2">
            <AlertDialogTitle className="font-semibold text-lg">
              Delete Voice Profile
            </AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground text-sm">
              Are you sure you want to delete{" "}
              <span className="font-medium text-foreground">
                {profile.name}
              </span>
              ? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="mt-4 flex gap-1">
            <AlertDialogCancel className="h-9 px-3 font-medium text-sm">
              Cancel
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="h-9 bg-red-600 px-3 font-medium text-sm text-white hover:bg-red-700"
              disabled={isDeleting}
            >
              {isDeleting ? "Deleting..." : "Delete"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </Card>
  );
};

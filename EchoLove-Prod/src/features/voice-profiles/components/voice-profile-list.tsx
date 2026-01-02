import { buttonVariants } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import type { PaginatedResult } from "@/types";
import type { Prisma } from "@prisma/client";
import { PlusCircle } from "lucide-react";
import Link from "next/link";
import { use } from "react";
import { VoiceProfileCard } from "./voice-profile-card";

interface VoiceProfileListProps {
  voiceProfilesPromise: Promise<
    PaginatedResult<
      Prisma.VoiceProfileGetPayload<{
        include: { user: true; mediaFile: true };
      }>
    >
  >;
}

export const VoiceProfileList = ({
  voiceProfilesPromise,
}: VoiceProfileListProps) => {
  const { data: voiceProfiles } = use(voiceProfilesPromise);
  if (voiceProfiles.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-lg border border-gray-100 bg-gray-50 p-6 dark:border-neutral-800 dark:bg-neutral-900">
        <h3 className="mb-2 font-medium text-lg">No voice profiles yet</h3>
        <p className="mb-6 max-w-sm text-center text-gray-500 text-sm">
          Create your first voice profile to start generating audio from your
          blog posts.
        </p>
        <Link className={buttonVariants({ size: "sm" })} href="/voices/create">
          Create Your First Profile
        </Link>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
      {voiceProfiles.map((profile) => (
        <VoiceProfileCard key={profile.id} profile={profile} />
      ))}
      <Link href="/voices/create" className="block h-full">
        <Card className="group flex h-full cursor-pointer flex-col items-center justify-center border border-border/70 border-dashed bg-background/30 backdrop-blur-sm transition-all duration-200 hover:border-primary/60 hover:shadow-sm">
          <div className="flex flex-col items-center justify-center px-6 py-10 text-center">
            <PlusCircle
              size={36}
              className="mb-4 text-muted-foreground/60 transition-colors group-hover:text-primary"
            />
            <h3 className="mb-2 font-medium text-[15px] text-foreground">
              Create Voice Profile
            </h3>
            <p className="max-w-[200px] text-[13px] text-muted-foreground/80">
              Add a new voice profile to generate audio content
            </p>
          </div>
        </Card>
      </Link>
    </div>
  );
};

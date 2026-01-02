import { FlickeringGrid } from "@/components/magicui/flickering-grid";
import { RainbowButton } from "@/components/magicui/rainbow-button";
import { cn } from "@/lib/utils";
import { Info, Mic2 } from "lucide-react";
import { useTheme } from "next-themes";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface NoVoiceProfilesViewProps {
  className?: string;
}

export const NoVoiceProfilesView = ({
  className,
}: NoVoiceProfilesViewProps) => {
  const router = useRouter();
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const handleCreateProfile = () =>
    router.push("/voices/create?redirect=/dashboard");

  return (
    <div
      className={cn(
        "relative flex min-h-[500px] w-full flex-col items-center justify-center",
        className
      )}
    >
      {/* Background elements */}
      <div className="pointer-events-none absolute inset-0 z-20 h-full w-full bg-white [mask-image:radial-gradient(transparent,white)] dark:bg-neutral-950/80" />
      <FlickeringGrid
        squareSize={4}
        gridGap={6}
        flickerChance={0.2}
        maxOpacity={isDark ? 0.3 : 0.15}
        color={isDark ? "rgb(255, 255, 255)" : "rgb(0, 0, 0)"}
        className="absolute inset-0 size-full rounded-2xl"
      />

      {/* Content card */}
      <div className="relative z-20">
        <div className="max-w-md transform rounded-2xl border border-neutral-200 bg-white/90 p-8 text-center shadow-lg backdrop-blur-sm transition-all dark:border-neutral-800 dark:bg-neutral-900/90">
          <div className="mx-auto mb-6 flex h-16 w-16 items-center justify-center rounded-full bg-neutral-100 dark:bg-neutral-800">
            <Mic2 className="h-8 w-8 text-neutral-700 dark:text-neutral-300" />
          </div>

          <h2 className="mb-3 font-semibold text-neutral-800 text-xl dark:text-white">
            No Voice Profiles Found
          </h2>

          <p className="mb-6 text-neutral-600 text-sm dark:text-neutral-400">
            You need to create at least one voice profile before converting
            blogs to audio. Voice profiles determine how your audio content will
            sound.
          </p>

          <RainbowButton
            onClick={handleCreateProfile}
            className="h-10 w-full rounded-lg text-sm"
          >
            Create Voice Profile
          </RainbowButton>

          <div className="mt-6 flex items-center justify-center gap-2 text-neutral-500 text-xs dark:text-neutral-500">
            <Info className="h-3 w-3" />
            <span>
              You can manage your voice profiles in the{" "}
              <Link
                href="/voices"
                className="text-primary underline hover:text-primary/80"
              >
                Voice Profiles
              </Link>{" "}
              page.
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};

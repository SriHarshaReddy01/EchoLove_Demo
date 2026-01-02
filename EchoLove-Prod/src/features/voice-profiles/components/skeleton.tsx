import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

export const VoiceProfileCardSkeleton = () => (
  <Card
    className={cn(
      "group flex h-full flex-col overflow-hidden border border-border/70",
      "hover:border-border dark:border-border/60 dark:hover:border-border/90",
      "bg-neutral-50 backdrop-blur-sm transition-all duration-200 dark:bg-neutral-950"
    )}
  >
    <CardHeader className="h-[76px] space-y-2.5 px-5.5 pt-5.5 pb-0 transition-all duration-200">
      <div className="flex items-center justify-between">
        <Skeleton className="h-5 w-3/5" />
        {Math.random() > 0.7 && (
          <Skeleton className="h-4.5 w-16 rounded-full" />
        )}
      </div>
      <div className="space-y-1.5">
        <Skeleton className="h-3.5 w-full" />
      </div>
    </CardHeader>
    <CardContent className="flex h-[84px] flex-grow items-center justify-center px-5.5 py-4.5">
      <Skeleton className="h-[42px] w-full rounded-lg" />
    </CardContent>
    <CardFooter className="mt-auto flex min-h-[65px] flex-col gap-2 border-border/50 border-t px-5.5 py-3.5 transition-all duration-200 sm:flex-row sm:items-center sm:justify-between">
      <Skeleton className="h-3.5 w-32" />
      <Skeleton className="h-7 w-7 rounded-full" />
    </CardFooter>
  </Card>
);

export const VoiceProfileListSkeleton = () => (
  <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
    {new Array(6).fill(0).map((_, index) => (
      <VoiceProfileCardSkeleton key={index} />
    ))}
  </div>
);

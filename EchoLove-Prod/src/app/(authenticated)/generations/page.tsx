import { Header } from "@/components/nav/header";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
} from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { Skeleton } from "@/components/ui/skeleton";
import { Generations } from "@/features/generations/components/generations";
import { getGenerationsWithOffsetPagination } from "@/features/generations/server/service";
import { appName } from "@/lib/config";
import { generationsSearchParamsCache } from "@/lib/validations/search-params";
import { auth } from "@clerk/nextjs/server";
import { HistoryIcon } from "lucide-react";
import { notFound } from "next/navigation";
import type { Metadata } from "next/types";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Generations History",
  description: "View and manage your audio content generations history",
  openGraph: {
    title: "Generations History",
    description: "View and manage your audio content generations history",
    type: "website",
  },
};

interface GenerationsPageProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
  }>;
}

const GenerationsPage = async ({ searchParams }: GenerationsPageProps) => {
  const session = await auth();
  const userId = session?.userId;

  if (!userId) return notFound();

  const search = await searchParams;

  const parsedSearchParams = generationsSearchParamsCache.parse(search);

  const generationsPromise = getGenerationsWithOffsetPagination({
    page: parsedSearchParams.page,
    pageSize: parsedSearchParams.pageSize,
    where: { userId },
    includeUser: true,
    includeVoiceProfile: true,
    includeMediaFile: true,
  });

  return (
    <>
      <Header pages={[appName]} page="Voice Profiles" />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 pt-8">
        <div className="mb-2 flex items-center justify-between border-b pb-4">
          <SectionHeader
            title="Generations"
            description="Transform your blog posts into engaging audio content"
            icon={HistoryIcon}
          />
        </div>
        <Suspense fallback={<GenerationsSkeleton />}>
          <Generations generationsPromise={generationsPromise} />
        </Suspense>
      </div>
    </>
  );
};

const GenerationsSkeleton = () => (
  <div className="space-y-4">
    <div className="grid grid-cols-1 gap-3 md:grid-cols-2 lg:grid-cols-3">
      {Array.from({ length: 6 }).map((_, i) => (
        <Card
          key={i}
          className="flex h-full flex-col overflow-hidden border-border"
        >
          <div className="relative h-[168px] w-full overflow-hidden bg-muted">
            <Skeleton className="h-full w-full" />
            <div className="absolute top-2 right-2">
              <Skeleton className="h-5 w-24" />
            </div>
          </div>

          <CardHeader className="p-3 pb-1">
            <div className="flex items-start justify-between gap-2">
              <Skeleton className="h-3.5 w-24" />
            </div>
            <Skeleton className="mt-1.5 h-4 w-full" />
            <Skeleton className="mt-0.5 h-3.5 w-full" />
          </CardHeader>

          <CardContent className="flex-grow px-3 py-1">
            <div className="space-y-1.5 text-xs">
              <div className="flex flex-wrap items-center gap-2">
                <Skeleton className="h-5 w-28 rounded-sm" />
                <Skeleton className="h-5 w-16 rounded-sm" />
              </div>
            </div>
          </CardContent>

          <CardFooter className="flex justify-between gap-2 p-3 pt-1">
            <Skeleton className="h-7 w-20 rounded-full" />
          </CardFooter>
        </Card>
      ))}
    </div>

    <div className="mt-2 flex items-center justify-between border-border border-t pt-3">
      <Skeleton className="h-4 w-48" />
      <div className="flex items-center space-x-2">
        <Skeleton className="h-8 w-[110px] rounded-md" />
        <div className="flex items-center space-x-1 rounded-md bg-muted/30 p-0.5">
          <Skeleton className="h-7 w-7 rounded-sm" />
          <Skeleton className="h-4 w-12" />
          <Skeleton className="h-7 w-7 rounded-sm" />
        </div>
      </div>
    </div>
  </div>
);

export default GenerationsPage;

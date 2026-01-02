import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";
import { buttonVariants } from "@/components/ui/button";
import { VoiceProfileListSkeleton } from "@/features/voice-profiles/components/skeleton";
import { VoiceProfileList } from "@/features/voice-profiles/components/voice-profile-list";
import { getVoiceProfilesWithOffsetPagination } from "@/features/voice-profiles/server/service";
import { appName } from "@/lib/config";
import { voicesSearchParamsCache } from "@/lib/validations/search-params";
import { auth } from "@clerk/nextjs/server";
import { ArrowRightIcon, AudioLines } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { Metadata } from "next/types";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Voice Profiles",
  description:
    "Manage your custom voice profiles for text-to-speech conversion.",
  openGraph: {
    title: "Voice Profiles",
    description:
      "Manage your custom voice profiles for text-to-speech conversion.",
    type: "website",
  },
};

interface VoicesPageProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
  }>;
}

const VoicesPage = async ({ searchParams }: VoicesPageProps) => {
  const session = await auth();
  const userId = session?.userId;

  if (!userId) return notFound();

  const search = await searchParams;
  const parsedSearchParams = voicesSearchParamsCache.parse(search);
  const voiceProfiles = getVoiceProfilesWithOffsetPagination({
    where: { userId },
    page: parsedSearchParams.page,
    pageSize: parsedSearchParams.pageSize,
  });
  return (
    <>
      <Header pages={[appName]} page="Voice Profiles" />
      <PageContainer>
        <PageHeader
          title="Voice Profiles"
          description="Manage your custom voice profiles for text-to-speech conversion."
          icon={AudioLines}
        >
          <Link
            className={buttonVariants({
              size: "sm",
              variant: "default",
              className: "gap-1",
            })}
            href="/voices/create"
          >
            Create Profile
            <ArrowRightIcon className="h-4 w-4" />
          </Link>
        </PageHeader>
        <Suspense fallback={<VoiceProfileListSkeleton />}>
          <VoiceProfileList voiceProfilesPromise={voiceProfiles} />
        </Suspense>
      </PageContainer>
    </>
  );
};

export default VoicesPage;

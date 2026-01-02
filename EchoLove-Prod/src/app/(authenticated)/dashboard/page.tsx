import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";
import { BlogReader } from "@/features/generations/components/blog-reader";
import { getVoiceProfilesWithOffsetPagination } from "@/features/voice-profiles/server/service";
import { appName } from "@/lib/config";
import { auth } from "@clerk/nextjs/server";
import { Podcast } from "lucide-react";
import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Blog to Audio Converter",
  description:
    "Transform any blog post into listenable audio content in your preferred language and voice",
  openGraph: {
    title: "Blog to Audio Converter",
    description:
      "Transform any blog post into listenable audio content in your preferred language and voice",
    type: "website",
  },
};

const ReaderPage = async () => {
  const session = await auth();
  const voiceProfiles = await getVoiceProfilesWithOffsetPagination({
    where: { userId: session?.userId },
  });
  return (
    <>
      <Header pages={[appName]} page="Blog Reader" />
      <PageContainer>
        <PageHeader
          title="Blog to Audio Converter"
          description="Transform any blog post into listenable audio content in your
          preferred language and voice."
          icon={Podcast}
        />
        <BlogReader voiceProfiles={voiceProfiles.data} />
      </PageContainer>
    </>
  );
};

export default ReaderPage;

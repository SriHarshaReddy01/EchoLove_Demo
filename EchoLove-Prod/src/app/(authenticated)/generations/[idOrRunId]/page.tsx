import { Header } from "@/components/nav/header";
import { SectionHeader } from "@/components/ui/section-header";
import { Generation } from "@/features/generations/components/generation";
import { appName } from "@/lib/config";
import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Generation Details",
  description:
    "View your generated audio content, manage metadata, and access download options",
  openGraph: {
    title: "Generation Details",
    description:
      "View your generated audio content, manage metadata, and access download options",
    type: "website",
  },
};

interface Props {
  params: Promise<{
    idOrRunId: string;
  }>;
}

const GenerationPage = async ({ params }: Props) => {
  const idOrRunId = (await params).idOrRunId;
  return (
    <>
      <Header pages={[appName]} page="Voice Profiles" />
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 pt-8">
        <div className="mb-2 flex items-center justify-between border-b pb-4">
          <SectionHeader
            title="Generation Details"
            description="View your generated audio content, manage metadata, and access download options"
            backButtonHref="/generations"
            showBackButton
          />
        </div>
        <Generation generationId={idOrRunId} />
      </div>
    </>
  );
};

export default GenerationPage;

import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";
import { CreateVoiceProfileForm } from "@/features/voice-profiles/components/create-profile-form";
import { appName } from "@/lib/config";
import { AudioLines } from "lucide-react";
import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Create Voice Profile",
  description:
    "Create a custom voice profile by uploading a voice sample and configuring settings.",
  openGraph: {
    title: "Create Voice Profile",
    description:
      "Create a custom voice profile by uploading a voice sample and configuring settings.",
    type: "website",
  },
};

const CreateVoicePage = () => (
  <>
    <Header pages={[appName]} page="Voice Profiles" />
    <PageContainer className="mx-auto w-full max-w-6xl">
      <PageHeader
        title="Create Voice Profile"
        description="Create a custom voice profile by uploading a voice sample and configuring settings."
        icon={AudioLines}
        backButtonHref="/voices"
        showBackButton
      />
      <CreateVoiceProfileForm />
    </PageContainer>
  </>
);

export default CreateVoicePage;

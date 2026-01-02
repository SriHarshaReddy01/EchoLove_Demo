import { PageContainer } from "@/components/layout/page-container";
import { Header } from "@/components/nav/header";
import ProfileInfo from "@/features/auth/components/profile-info";
import UserSession from "@/features/auth/components/user-session";
import { appName } from "@/lib/config";
import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Account Settings",
  description:
    "Manage your account settings, profile information, and active sessions",
  openGraph: {
    title: "Account Settings",
    description:
      "Manage your account settings, profile information, and active sessions",
    type: "website",
  },
};

const Settings = () => (
  <>
    <Header pages={[appName]} page="Settings" />
    <PageContainer>
      <ProfileInfo />
      <UserSession />
    </PageContainer>
  </>
);
export default Settings;

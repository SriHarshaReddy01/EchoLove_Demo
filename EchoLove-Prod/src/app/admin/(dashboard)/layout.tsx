import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";

import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Analytics Dashboard",
  description:
    "Detailed analytics about generations, processing times, and more.",
  openGraph: {
    title: "Analytics Dashboard",
    description:
      "Detailed analytics about generations, processing times, and more.",
    type: "website",
  },
};

const AnalyticsPageLayout = async ({ children }: React.PropsWithChildren) => (
  <>
    <Header pages={["Admin", "Analytics"]} page="Analytics" />
    <PageContainer>
      <PageHeader
        title="Analytics Dashboard"
        description="Detailed analytics and insights about the platform's generation performance."
      />
      {children}
    </PageContainer>
  </>
);

export default AnalyticsPageLayout;

import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { subscriptionPresets } from "@/lib/config/subscription-presets";
import type { Metadata } from "next/types";

export const metadata: Metadata = {
  title: "Subscription Plans",
  description: "Manage subscription tiers and their feature limits",
  openGraph: {
    title: "Subscription Plans",
    description: "Manage subscription tiers and their feature limits",
    type: "website",
  },
};

const ConfigPage = () => (
  <>
    <Header pages={["Settings"]} page="Subscription Plans" />
    <PageContainer>
      <PageHeader
        title="Subscription Plans"
        description="Configure and manage subscription tiers, features, and usage limits."
      />
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {Object.values(subscriptionPresets).map((preset) => (
          <Card key={preset.tier} className="relative overflow-hidden">
            <div
              className="-mr-8 -mt-8 absolute top-0 right-0 h-16 w-16 rotate-45 transform opacity-70"
              style={{ backgroundColor: preset.color.background.hex }}
            />
            <CardHeader className="pb-2">
              <Badge variant="outline" className="h-5 w-fit">
                {preset.tier}
              </Badge>
              <div className="flex items-center gap-2">
                <h3 className="pt-1 font-semibold text-base leading-none">
                  {preset.name}
                </h3>
              </div>
              <p className="mt-1 line-clamp-2 text-muted-foreground text-xs">
                {preset.description}
              </p>
            </CardHeader>
            <CardContent className="pt-0">
              <dl className="space-y-1">
                <div className="flex justify-between text-sm">
                  <dt className="text-muted-foreground">Voice Profiles</dt>
                  <dd className="font-medium">{preset.maxVoiceProfiles}</dd>
                </div>
                <div className="flex justify-between text-sm">
                  <dt className="text-muted-foreground">Generations</dt>
                  <dd className="font-medium">{preset.maxGenerations}</dd>
                </div>
              </dl>
            </CardContent>
          </Card>
        ))}
      </div>
    </PageContainer>
  </>
);

export default ConfigPage;

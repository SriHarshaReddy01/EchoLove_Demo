import { GenerationsTrendChart } from "@/features/analytics/components/generations-trend-chart";
import { LanguageDistributionChart } from "@/features/analytics/components/language-chart";
import { ProcessingTimeDistributionChart } from "@/features/analytics/components/processing-time-chart";
import { StatsCardGrid } from "@/features/analytics/components/stats-cards";
import { GenerationStatusChart } from "@/features/analytics/components/status-pie-chart";
import { SynthesisTimeByProviderChart } from "@/features/analytics/components/synthesis-time-chart";

import {
  getAverageProcessingDuration,
  getAverageSynthesisTimeByProvider,
  getGenerationsByStatus,
  getGenerationsTrendByMonth,
  getLanguageDistribution,
  getProcessingDurationDistribution,
  getTotalGenerationsCount,
} from "@/features/analytics/server/service";
import { ContentProcessingStatus } from "@prisma/client";
import type { Metadata } from "next/types";

export const dynamic = "force-dynamic";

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

const AnalyticsPage = async () => {
  // Fetch all data in parallel for performance
  const [
    totalGenerationsCount,
    averageProcessingDuration,
    generationsByStatus,
    generationsTrend,
    processingDistribution,
    languageDistribution,
    synthesisTimeByProvider,
  ] = await Promise.all([
    getTotalGenerationsCount(),
    getAverageProcessingDuration(),
    getGenerationsByStatus(),
    getGenerationsTrendByMonth(),
    getProcessingDurationDistribution(),
    getLanguageDistribution(),
    getAverageSynthesisTimeByProvider(),
  ]);

  // Count completed generations for stats card
  const completedGenerations =
    generationsByStatus[ContentProcessingStatus.COMPLETED] || 0;

  return (
    <>
      <StatsCardGrid
        totalGenerations={totalGenerationsCount}
        avgProcessingTime={averageProcessingDuration}
        completedGenerations={completedGenerations}
      />
      {/* Synthesis Time Chart */}
      <div className="col-span-4">
        <SynthesisTimeByProviderChart data={synthesisTimeByProvider} />
      </div>
      {/* Stats Cards */}
      <div className="col-span-4 flex flex-col items-center justify-center gap-4 xl:flex-row">
        <GenerationsTrendChart data={generationsTrend} />
        <LanguageDistributionChart data={languageDistribution} />
      </div>
      {/* Status and Processing Time Charts */}
      <div className="col-span-4 flex flex-col items-center justify-center gap-4 xl:flex-row">
        <GenerationStatusChart data={generationsByStatus} />
        <ProcessingTimeDistributionChart data={processingDistribution} />
      </div>
    </>
  );
};

export default AnalyticsPage;

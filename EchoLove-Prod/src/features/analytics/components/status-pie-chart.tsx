"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartLegend,
  ChartLegendContent,
} from "@/components/ui/chart";
import type { ContentProcessingStatus } from "@prisma/client";
import { Pie, PieChart } from "recharts";

const chartConfig = {
  value: {
    label: "Generations",
    color: undefined,
  },
  PENDING: {
    label: "Pending",
    color: "hsl(42 96% 56%)", // Amber-400
  },
  SCRAPING: {
    label: "Scraping",
    color: "hsl(217 91% 60%)", // Blue-500
  },
  PREPROCESSING: {
    label: "Preprocessing",
    color: "hsl(258 90% 66%)", // Violet-500
  },
  GENERATING_SCRIPT: {
    label: "Generating Script",
    color: "hsl(328 86% 64%)", // Pink-500
  },
  SYNTHESIZING: {
    label: "Synthesizing",
    color: "hsl(162 47% 50%)", // Emerald-500
  },
  UPLOADING: {
    label: "Uploading",
    color: "hsl(238 84% 67%)", // Indigo-500
  },
  COMPLETED: {
    label: "Completed",
    color: "hsl(142 71% 45%)", // Green-500
  },
  FAILED: {
    label: "Failed",
    color: "hsl(0 84% 60%)", // Red-500
  },
} satisfies ChartConfig;

interface GenerationStatusChartProps {
  data: Record<ContentProcessingStatus, number>;
}

export const GenerationStatusChart = ({ data }: GenerationStatusChartProps) => {
  const chartData = Object.entries(data).map(([status, count]) => ({
    status,
    value: count,
    fill: chartConfig[status as keyof typeof chartConfig].color,
  }));

  return (
    <Card className="col-span-2 size-full">
      <CardHeader>
        <CardTitle>Generation Status</CardTitle>
        <CardDescription>
          Distribution of generations by current status
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer
          config={chartConfig}
          className="mx-auto aspect-square size-[300px]"
        >
          <PieChart>
            <Pie data={chartData} dataKey="value" />
            <ChartLegend
              content={<ChartLegendContent nameKey="status" />}
              className="-translate-y-2 flex-wrap gap-2 [&>*]:basis-1/4 [&>*]:justify-center"
            />
          </PieChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

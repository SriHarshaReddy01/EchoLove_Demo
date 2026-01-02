"use client";

import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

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
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";

interface ProcessingTimeDistributionChartProps {
  data: { range: string; count: number }[];
}

const chartConfig = {
  count: {
    label: "Generations",
    color: "hsl(var(--chart-1))",
  },
} satisfies ChartConfig;

export const ProcessingTimeDistributionChart = ({
  data,
}: ProcessingTimeDistributionChartProps) => {
  return (
    <Card className="col-span-2 size-full">
      <CardHeader>
        <CardTitle>Processing Time Distribution</CardTitle>
        <CardDescription>
          Distribution of generation processing times
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="size-[300px]">
          <BarChart data={data} accessibilityLayer>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="range"
              tickLine={false}
              axisLine={false}
              tickMargin={10}
            />
            <YAxis tickLine={false} axisLine={false} tickMargin={10} />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
            />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              radius={[4, 4, 0, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
};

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
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

interface LanguageDistributionChartProps {
  data: Array<{ language: string; count: number }>;
}

export function LanguageDistributionChart({
  data,
}: LanguageDistributionChartProps) {
  const sortedData = [...data].sort((a, b) => b.count - a.count);
  const displayData = sortedData.slice(0, 10);

  const chartConfig = {
    count: {
      label: "Generations",
      color: "hsl(var(--chart-1))",
    },
  } satisfies ChartConfig;

  return (
    <Card className="size-full">
      <CardHeader>
        <CardTitle>Language Distribution</CardTitle>
        <CardDescription>
          Distribution of generations by language
          {displayData.length < data.length ? " (top 10 shown)" : ""}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <ChartContainer config={chartConfig} className="size-[300px]">
          <BarChart
            layout="vertical"
            data={displayData}
            margin={{ top: 0, right: 0, left: 0, bottom: 0 }}
            accessibilityLayer
          >
            <CartesianGrid strokeDasharray="3 3" horizontal />
            <XAxis
              type="number"
              axisLine={false}
              tickLine={false}
              tickMargin={10}
            />
            <YAxis
              dataKey="language"
              type="category"
              scale="band"
              tick={{ fontSize: 13 }}
              axisLine={false}
              tickLine={false}
            />
            <ChartTooltip
              cursor={false}
              content={<ChartTooltipContent indicator="dashed" />}
              formatter={(value) => [`${value} generations`, "Count"]}
            />
            <Bar
              dataKey="count"
              fill="var(--color-count)"
              radius={[0, 4, 4, 0]}
            />
          </BarChart>
        </ChartContainer>
      </CardContent>
    </Card>
  );
}

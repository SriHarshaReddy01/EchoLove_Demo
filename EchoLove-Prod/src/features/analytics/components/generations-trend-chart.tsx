"use client";

import { TrendingUp } from "lucide-react";
import { Bar, BarChart, CartesianGrid, XAxis, YAxis } from "recharts";

import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  type ChartConfig,
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import { cn } from "@/lib/utils";

interface GenerationsTrendChartProps {
  data: { month: string; count: number }[];
  trend?: { percentage: number; increasing: boolean };
}

export const GenerationsTrendChart = ({
  data,
  trend = { percentage: 0, increasing: true },
}: GenerationsTrendChartProps) => {
  const chartConfig = {
    count: {
      label: "Generations",
      color: "hsl(var(--chart-1))",
    },
  } satisfies ChartConfig;

  return (
    <Card className="flex size-full flex-col">
      <CardHeader>
        <CardTitle>Generation Trend</CardTitle>
        <CardDescription>
          Number of generations created over the last 6 months
        </CardDescription>
      </CardHeader>
      <CardContent className="flex-1 pb-0">
        <ChartContainer config={chartConfig} className="size-[300px]">
          <BarChart data={data} accessibilityLayer>
            <CartesianGrid vertical={false} strokeDasharray="3 3" />
            <XAxis
              dataKey="month"
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
              tickFormatter={(value) => value.slice(0, 3)}
            />
            <YAxis
              fontSize={12}
              tickLine={false}
              axisLine={false}
              tickMargin={10}
            />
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
      <CardFooter className="flex-col items-start gap-2 pt-6 text-sm">
        {trend.percentage > 0 && (
          <div className="flex gap-2 font-medium leading-none">
            {trend.increasing ? "Trending up" : "Trending down"} by{" "}
            {trend.percentage.toFixed(1)}% this month{" "}
            <TrendingUp
              className={cn("h-4 w-4", !trend.increasing && "rotate-180")}
            />
          </div>
        )}
        <div className="text-muted-foreground leading-none">
          Showing total generations for the last 6 months
        </div>
      </CardFooter>
    </Card>
  );
};

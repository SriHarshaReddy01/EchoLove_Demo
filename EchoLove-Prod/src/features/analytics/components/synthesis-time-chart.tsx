"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import type { SynthesisTimeByProvider } from "@/features/analytics/server/service";

interface SynthesisTimeByProviderChartProps {
  data: SynthesisTimeByProvider[];
}

export const SynthesisTimeByProviderChart = ({
  data,
}: SynthesisTimeByProviderChartProps) => {
  return (
    <Card className="col-span-2 overflow-hidden rounded-xl shadow-sm">
      <CardHeader className="space-y-1.5 px-6 py-5">
        <CardTitle className="font-semibold text-xl tracking-tight">
          Average Synthesis Time by Provider
        </CardTitle>
        <CardDescription className="font-normal text-muted-foreground text-sm">
          Average time taken to synthesize audio by each voice provider
        </CardDescription>
      </CardHeader>
      <CardContent className="p-6 pt-2">
        {!data || data.length === 0 ? (
          <div className="flex h-40 items-center justify-center text-center text-muted-foreground text-sm">
            No synthesis data available
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
            {data.map((item) => (
              <Card
                key={item.provider}
                className="overflow-hidden rounded-lg border border-border/40 shadow-sm transition-all duration-200 hover:shadow-md"
              >
                <CardContent className="p-5">
                  <div className="flex flex-col items-center justify-center space-y-3 text-center">
                    <div className="font-medium text-base text-muted-foreground capitalize tracking-tight">
                      {item.provider}
                    </div>
                    <div className="font-semibold text-3xl tracking-tight">
                      {(item.averageTime / 1000).toFixed(2)}
                      <span className="ml-1 text-xl">s</span>
                    </div>
                    <div className="font-normal text-muted-foreground/80 text-xs">
                      Based on {item.count.toLocaleString()} generations
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
};

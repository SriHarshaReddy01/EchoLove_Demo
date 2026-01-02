import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { CheckCircle, Clock, FileAudio } from "lucide-react";

interface StatsCardProps {
  title: string;
  value: string | number;
  description?: string;
  icon: React.ReactNode;
}

export const StatsCard = ({
  title,
  value,
  description,
  icon,
}: StatsCardProps) => (
  <Card>
    <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
      <CardTitle className="font-medium text-sm">{title}</CardTitle>
      <div className="h-5 w-5 text-muted-foreground">{icon}</div>
    </CardHeader>
    <CardContent>
      <div className="font-bold text-2xl">{value}</div>
      {description && (
        <p className="text-muted-foreground text-xs">{description}</p>
      )}
    </CardContent>
  </Card>
);

interface StatsCardGridProps {
  totalGenerations: number;
  avgProcessingTime: number;
  completedGenerations: number;
}

export const StatsCardGrid = ({
  totalGenerations,
  avgProcessingTime,
  completedGenerations,
}: StatsCardGridProps) => {
  const formatTime = (ms: number): string => {
    if (ms < 1000) return `${ms}ms`;
    const seconds = Math.floor(ms / 1000);
    if (seconds < 60) return `${seconds}s`;
    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = seconds % 60;
    return `${minutes}m ${remainingSeconds}s`;
  };

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      <StatsCard
        title="Total Generations"
        value={totalGenerations}
        description="All-time generations created"
        icon={<FileAudio className="h-5 w-5" />}
      />
      <StatsCard
        title="Average Processing Time"
        value={formatTime(avgProcessingTime)}
        description="Average time to generate audio"
        icon={<Clock className="h-5 w-5" />}
      />
      <StatsCard
        title="Completed Generations"
        value={completedGenerations}
        description="Successfully completed generations"
        icon={<CheckCircle className="h-5 w-5" />}
      />
    </div>
  );
};

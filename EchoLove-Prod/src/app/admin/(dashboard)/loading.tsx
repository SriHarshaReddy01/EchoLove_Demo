import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

const AdminAnalyticsLoadingPage = () => (
  <>
    {/* Stats Card Grid Skeleton */}
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {[...new Array(3)].map((_, i) => (
        <Card key={i} className="space-y-4">
          <CardHeader className="space-y-2 pb-2">
            <Skeleton className="h-5 w-1/2" />
            <Skeleton className="h-4 w-3/4" />
          </CardHeader>
          <CardContent>
            <div className="flex items-center gap-2">
              <Skeleton className="h-4 w-4" /> {/* Icon */}
              <Skeleton className="h-7 w-24" /> {/* Value */}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>

    {/* Trend and Language Charts Skeleton */}
    <div className="col-span-4 flex flex-col items-center justify-center gap-4 xl:flex-row">
      {/* Generations Trend Chart Skeleton */}
      <Card className="flex size-full flex-col">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-32" />
          <Skeleton className="h-4 w-64" />
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <Skeleton className="h-[250px] w-full" />
        </CardContent>
      </Card>

      {/* Language Distribution Chart Skeleton */}
      <Card className="size-full">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-40" />
          <Skeleton className="h-4 w-56" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[290px] w-full" />
        </CardContent>
      </Card>
    </div>

    {/* Status and Processing Charts Skeleton */}
    <div className="col-span-4 flex flex-col items-center justify-center gap-4 xl:flex-row">
      {/* Status Pie Chart Skeleton */}
      <Card className="size-full">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-36" />
          <Skeleton className="h-4 w-60" />
        </CardHeader>
        <CardContent className="flex-1 pb-0">
          <Skeleton className="mx-auto aspect-square h-[300px] max-w-[300px]" />
        </CardContent>
      </Card>

      {/* Processing Time Chart Skeleton */}
      <Card className="size-full">
        <CardHeader className="space-y-2">
          <Skeleton className="h-6 w-48" />
          <Skeleton className="h-4 w-52" />
        </CardHeader>
        <CardContent>
          <Skeleton className="h-[300px] w-full" />
        </CardContent>
      </Card>
    </div>
  </>
);

export default AdminAnalyticsLoadingPage;

import { cn } from "@/lib/utils";

export const PageContainer = ({
  children,
  className = "",
}: React.PropsWithChildren & React.HTMLAttributes<HTMLDivElement>) => (
  <div
    className={cn(
      "mx-auto flex w-full max-w-6xl flex-1 flex-col gap-4 p-4 pt-8",
      className
    )}
  >
    {children}
  </div>
);

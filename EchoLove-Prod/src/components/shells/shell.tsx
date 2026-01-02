import { cn } from "@/lib/utils";
import type { ReactNode } from "react";

interface ShellProps {
  children: ReactNode;
  className?: string;
}

export const Shell = ({ children, className }: ShellProps) => (
  <div className={cn("container mx-auto px-4 md:px-6", className)}>{children}</div>
);

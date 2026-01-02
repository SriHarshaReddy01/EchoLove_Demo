import { Toaster } from "sonner";

import { TooltipProvider } from "@/components/ui/tooltip";
import TopLoader from "@/components/ui/top-loader";
import { NuqsAdapter } from "nuqs/adapters/next/app";
import { AuthProvider } from "./auth-provider";
import { QueryProvider } from "./query-provider";
import { ThemeProvider } from "./theme-provider";

export const DesignSystemProvider = ({ children }: React.PropsWithChildren) => (
  <ThemeProvider>
    <AuthProvider>
      <NuqsAdapter>
        <QueryProvider>
          <TooltipProvider>{children}</TooltipProvider>
        </QueryProvider>
      </NuqsAdapter>
      <Toaster />
      <TopLoader />
    </AuthProvider>
  </ThemeProvider>
);

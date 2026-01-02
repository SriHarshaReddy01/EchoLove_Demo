import { GlobalSidebar } from "@/components/nav/sidebar";
import { SidebarProvider } from "@/components/ui/sidebar";
import {
  fetchUserSubscriptionDetails,
  getUserRole,
} from "@/features/auth/server/service";
import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";

const DashboardLayout = async ({
  children,
}: Readonly<React.PropsWithChildren>) => {
  const session = await auth();

  if (!session.userId) return redirect("/");

  const [subscriptionDetails, userRole] = await Promise.all([
    fetchUserSubscriptionDetails(session.userId, { includeUsage: true }),
    getUserRole(session.userId),
  ]);

  return (
    <SidebarProvider className="bg-neutral-100 dark:bg-neutral-900">
      <GlobalSidebar quotaData={subscriptionDetails} userRole={userRole}>{children}</GlobalSidebar>
    </SidebarProvider>
  );
};

export default DashboardLayout;

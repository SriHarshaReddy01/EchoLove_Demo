import { AdminSidebar } from "@/components/nav/admin-sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SidebarInset, SidebarProvider } from "@/components/ui/sidebar";
import { getUser } from "@/features/auth/server/service";
import { auth } from "@clerk/nextjs/server";
import { UserRole } from "@prisma/client";
import { TriangleAlert } from "lucide-react";

const AdminPortalLayout = async ({ children }: React.PropsWithChildren) => {
  const session = await auth();
  if (!session || !session.userId) return null;
  const user = await getUser(session.userId);
  if (user?.role !== UserRole.ADMIN)
    return (
      <div className="flex h-dvh min-h-screen items-center justify-center p-4">
        <Card className="w-full max-w-sm">
          <CardHeader className="text-center">
            <CardTitle className="flex items-center gap-2 font-semibold text-lg">
              <TriangleAlert className="size-4" />
              Unauthorized
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p>You are not authorized to view this page.</p>
          </CardContent>
        </Card>
      </div>
    );
  return (
    <SidebarProvider defaultOpen={true}>
      <AdminSidebar />
      <SidebarInset className="bg-white dark:bg-neutral-950/80">
        {children}
      </SidebarInset>
    </SidebarProvider>
  );
};

export default AdminPortalLayout;

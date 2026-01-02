"use client";

import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import {
  BarChart3,
  ChevronLeft,
  CreditCard,
  UserPlus,
  Users,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useCallback } from "react";

const adminRoutes = [
  { title: "Dashboard", url: "/admin", icon: BarChart3 },
  { title: "Users", url: "/admin/users", icon: Users },
  { title: "Invitations", url: "/admin/invitations", icon: UserPlus },
  { title: "Plans & Pricing", url: "/admin/config", icon: CreditCard },
];

export const AdminSidebar = () => {
  const pathname = usePathname();

  const isPathActive = useCallback(
    (itemPath: string) => {
      if (itemPath === "/admin") return pathname === "/admin";
      return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
    },
    [pathname]
  );

  return (
    <Sidebar collapsible="offcanvas" className="bg-neutral-100 dark:bg-neutral-900">
      <SidebarContent className="gap-0">
        <SidebarHeader className="pt-5">
          <Link
            href="/dashboard"
            className="mr-auto flex items-center justify-center gap-1 text-sm"
          >
            <ChevronLeft className="size-4" />
            <span>Dashboard</span>
          </Link>
        </SidebarHeader>
        <SidebarMenu className="px-2 py-4">
          {adminRoutes.map((item) => (
            <SidebarMenuItem key={item.title}>
              <SidebarMenuButton
                asChild
                tooltip={item.title}
                isActive={isPathActive(item.url)}
                className="data-[active=true]:bg-neutral-200 dark:data-[active=true]:bg-neutral-700"
              >
                <Link href={item.url} className="flex items-center gap-2">
                  <item.icon className="h-5 w-5" />
                  <span>{item.title}</span>
                </Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          ))}
        </SidebarMenu>
      </SidebarContent>
    </Sidebar>
  );
};

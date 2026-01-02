"use client";

import { ModeToggle } from "@/components/ui/mode-toggle";
import { UserButton } from "@clerk/nextjs";

import { Collapsible } from "@/components/ui/collapsible";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarInset,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import type { SubscriptionDetails } from "@/features/auth/server/service";
import { appName } from "@/lib/config";
import { UserRole } from "@prisma/client";
import {
  BotIcon,
  LifeBuoyIcon,
  PieChartIcon,
  SendIcon,
  Settings2Icon,
  ShieldUserIcon,
  SquareTerminalIcon,
} from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { Suspense } from "react";
import { QuotaIndicator } from "./quota-indicator";

type GlobalSidebarProperties = {
  readonly children: ReactNode;
  readonly quotaData: SubscriptionDetails;
  readonly userRole: UserRole;
};

const data = {
  navMain: [
    {
      title: "Dashboard",
      url: "/dashboard",
      icon: PieChartIcon,
      isActive: true,
    },
    {
      title: "Voice Profiles",
      url: "/voices",
      icon: BotIcon,
    },
    {
      title: "Generations",
      url: "/generations",
      icon: SquareTerminalIcon,
    },
    {
      title: "Settings",
      url: "/settings",
      icon: Settings2Icon,
    },
  ],
  navSecondary: [
    {
      title: "Support",
      url: "https://docs.google.com/forms/d/1ON75Cui9GRalwSPHBV51_iqT1RW2NhUvjtlLSf73MgI/viewform?edit_requested=true",
      icon: LifeBuoyIcon,
    },
    {
      title: "Feedback",
      url: "https://tally.so/r/n0k9Xy",
      icon: SendIcon,
    },
  ],
};

export const GlobalSidebar = ({
  children,
  quotaData,
  userRole,
}: GlobalSidebarProperties) => {
  const pathname = usePathname();

  const isPathActive = (itemPath: string) => {
    if (itemPath === "/dashboard" && pathname === "/") {
      return true; // Consider dashboard active on root path if needed
    }
    return pathname === itemPath || pathname.startsWith(`${itemPath}/`);
  };

  const isAdmin = userRole === UserRole.ADMIN;

  return (
    <>
      <Sidebar variant="inset">
        <SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <header className="relative z-20 flex items-center px-2 font-display font-semibold text-lg">
                <Link href="/dashboard" className="flex items-center gap-2">
                  {/* biome-ignore lint/nursery/noImgElement: <explanation> */}
                  <img
                    src="/logo.jpg"
                    alt={appName}
                    width={40}
                    height={40}
                    className="size-10 rounded-xl"
                  />
                  <span className="font-bold text-lg tracking-tight">
                    {appName}
                  </span>
                </Link>
              </header>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarHeader>
        <SidebarContent className="gap-0">
          {isAdmin && (
            <SidebarGroup className="pb-0">
              <SidebarGroupLabel>Admin Controls</SidebarGroupLabel>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton asChild>
                    <Link href="/admin">
                      <ShieldUserIcon className="size-4" />
                      <span>Admin Panel</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroup>
          )}
          <SidebarGroup>
            <SidebarGroupLabel>Platform</SidebarGroupLabel>
            <SidebarMenu>
              {data.navMain.map((item) => (
                <Collapsible
                  key={item.title}
                  asChild
                  defaultOpen={isPathActive(item.url)}
                >
                  <SidebarMenuItem>
                    <SidebarMenuButton
                      asChild
                      tooltip={item.title}
                      className="data-[active=true]:bg-neutral-200 data-[active=true]:dark:bg-neutral-700"
                      isActive={isPathActive(item.url)}
                    >
                      <Link href={item.url}>
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                </Collapsible>
              ))}
            </SidebarMenu>
          </SidebarGroup>
          <SidebarGroup className="mt-auto">
            <SidebarGroupContent>
              <SidebarMenu>
                {data.navSecondary.map((item) => (
                  <SidebarMenuItem key={item.title}>
                    <SidebarMenuButton
                      className="data-[active=true]:bg-red-500"
                      isActive={isPathActive(item.url)}
                      asChild
                    >
                      <Link href={item.url} target="_blank">
                        <item.icon />
                        <span>{item.title}</span>
                      </Link>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                ))}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        </SidebarContent>
        <SidebarFooter>
          <SidebarMenu>
            <SidebarMenuItem className="mb-4">
              <Suspense fallback={null}>
                <QuotaIndicator data={quotaData} />
              </Suspense>
            </SidebarMenuItem>
            <SidebarMenuItem className="flex items-center gap-2">
              <UserButton
                showName
                appearance={{
                  elements: {
                    rootBox: "flex overflow-hidden w-full",
                    userButtonBox: "flex-row-reverse dark:text-white",
                    userButtonOuterIdentifier: "truncate pl-0",
                  },
                }}
              />
              <div className="flex shrink-0 items-center gap-px">
                <ModeToggle />
              </div>
            </SidebarMenuItem>
          </SidebarMenu>
        </SidebarFooter>
      </Sidebar>
      <SidebarInset className="bg-white dark:bg-neutral-950/80">
        {children}
      </SidebarInset>
    </>
  );
};

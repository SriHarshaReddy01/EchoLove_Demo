"use client";

import { useUser } from "@clerk/nextjs";
import { AtSign, Mail, UserCircle } from "lucide-react";

import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";

const ProfileInfo = () => {
  const { user } = useUser();

  return (
    <div className="max-w-3xl space-y-4">
      <SectionHeader
        title="Profile Information"
        description="View your profile details and account information."
        icon={UserCircle}
      />
      <Separator />

      <Card className="border bg-background shadow-none">
        <CardContent className="space-y-6 pt-6">
          {/* Profile Image Section */}
          <div className="space-y-4">
            <h3 className="font-medium text-foreground text-sm">
              Profile Image
            </h3>
            <div className="flex items-center gap-4">
              <Avatar className="border border-border bg-background">
                <AvatarImage
                  src={user?.imageUrl}
                  alt={user?.username || "User"}
                />
                <AvatarFallback className="bg-muted">
                  {user?.username?.[0]?.toUpperCase() || "U"}
                </AvatarFallback>
              </Avatar>
            </div>
          </div>

          <div className="flex flex-col gap-2 space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="font-medium text-foreground text-sm">
                Email Address
              </h3>
              <span className="text-muted-foreground text-xs">Primary</span>
            </div>
            <div className="flex items-center justify-between rounded-md border bg-muted/10 px-4 py-2">
              <div className="inline-flex items-center gap-1">
                <Mail className="size-4 text-muted-foreground" />
                <span className="font-medium text-foreground text-sm">
                  {user?.emailAddresses[0]?.emailAddress}
                </span>
              </div>
              <span className="rounded-full bg-emerald-500/10 px-2 py-1 font-medium text-emerald-500 text-xs">
                Verified
              </span>
            </div>
            <div className="mb-1 flex items-center justify-between">
              <h3 className="font-medium text-foreground text-sm">Username</h3>
              <span className="text-muted-foreground text-xs">Public</span>
            </div>
            <div className="flex items-center justify-start gap-1 rounded-md border bg-muted/10 px-4 py-2">
              <AtSign className="size-4 text-muted-foreground" />
              <span className="font-medium text-foreground text-sm">
                {user?.username || "No username set"}
              </span>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
};

export default ProfileInfo;

"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import type { SessionWithActivitiesResource } from "@clerk/types";
import { Laptop, Smartphone, TabletSmartphone } from "lucide-react";
import { useCallback, useEffect, useState } from "react";

import { catchClerkError } from "@/lib/utils";

import { Button } from "@/components/ui/button";
import { SectionHeader } from "@/components/ui/section-header";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";

interface SessionItemProps {
  session: SessionWithActivitiesResource;
  isCurrentDevice: boolean;
}

const SessionItem = ({ session, isCurrentDevice }: SessionItemProps) => (
  <li className="mb-4 w-full overflow-hidden rounded-lg border bg-background">
    <div className="flex w-full items-center gap-2 p-4">
      {session.latestActivity.deviceType &&
      ["Macintosh", "Windows", "Linux"].includes(
        session.latestActivity.deviceType
      ) ? (
        <Laptop className="mr-4 size-20 text-foreground/60" strokeWidth={0.5} />
      ) : (
        <Smartphone
          className="mr-4 size-20 text-foreground/60"
          strokeWidth={0.5}
        />
      )}
      <div className="w-full grow text-sm">
        <div className="flex items-center justify-between">
          <h3 className="font-medium text-foreground">
            {session.latestActivity.deviceType}
          </h3>
          {isCurrentDevice && (
            <span className="rounded-xl bg-violet-100 p-1 px-2 text-purple-600 text-xs dark:bg-violet-900/30 dark:text-purple-400">
              This device
            </span>
          )}
        </div>
        <p className="text-muted-foreground">
          Chrome {session.latestActivity.browserVersion}
        </p>
        <p className="text-muted-foreground">
          {session.id} ({session.latestActivity.city},{" "}
          {session.latestActivity.country})
        </p>
        <p className="text-muted-foreground">
          {new Date(session.lastActiveAt).toLocaleString()}
        </p>
      </div>
    </div>
    {!isCurrentDevice && (
      <div className="flex w-full items-center justify-between border-t bg-muted/40 p-4">
        <div className="space-y-1">
          <h6 className="font-medium text-foreground text-sm">Sign out</h6>
          <p className="text-muted-foreground text-xs">
            Sign out from your account on this device
          </p>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={() => session.revoke()}
        >
          Sign out of device
        </Button>
      </div>
    )}
  </li>
);

const SessionSkeleton = () => (
  <li className="mb-4 overflow-hidden rounded-lg border bg-background">
    <div className="flex items-center p-4">
      <Skeleton className="mr-4 size-20" />
      <div className="grow space-y-2">
        <div className="flex items-center justify-between">
          <Skeleton className="h-5 w-1/3" />
          <Skeleton className="h-5 w-1/4" />
        </div>
        <Skeleton className="h-4 w-1/2" />
        <Skeleton className="h-4 w-2/3" />
        <Skeleton className="h-4 w-1/2" />
      </div>
    </div>
    <div className="flex w-full items-center justify-between border-t bg-muted/40 p-4">
      <div className="space-y-1">
        <Skeleton className="h-4 w-16" />
        <Skeleton className="h-3 w-32" />
      </div>
      <Skeleton className="h-8 w-32" />
    </div>
  </li>
);

const UserSession = () => {
  const { sessionId } = useAuth();
  const { user, isLoaded } = useUser();
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [sessions, setSessions] = useState<SessionWithActivitiesResource[]>([]);

  const fetchSessions = useCallback(async () => {
    if (!isLoaded || !user) return;
    setIsLoading(true);
    try {
      const sessions = await user.getSessions();
      setSessions(sessions);
    } catch (error) {
      catchClerkError(error);
    } finally {
      setIsLoading(false);
    }
  }, [isLoaded, user]);

  useEffect(() => {
    fetchSessions();
  }, [fetchSessions]);

  return (
    <div className="max-w-3xl space-y-4">
      <SectionHeader
        title="Active devices"
        description="Review devices signed into your account."
        icon={TabletSmartphone}
      />
      <Separator />
      {isLoading ? (
        <ul>
          <SessionSkeleton />
          <SessionSkeleton />
          <SessionSkeleton />
        </ul>
      ) : (
        <ul>
          {sessions
            .sort((a, b) => {
              if (a.id === sessionId) return -1;
              if (b.id === sessionId) return 1;
              return 0;
            })
            .map((session) => (
              <SessionItem
                key={session.id}
                session={session}
                isCurrentDevice={session.id === sessionId}
              />
            ))}
        </ul>
      )}
    </div>
  );
};

export default UserSession;

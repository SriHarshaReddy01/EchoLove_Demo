import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { subscriptionPresets } from "@/lib/config/subscription-presets";
import { cn } from "@/lib/utils";
import type { Invitation } from "@clerk/nextjs/server";
import type { SubscriptionTier } from "@prisma/client";
import { format } from "date-fns";
import { use } from "react";
import { RevokeInvitationButton } from "./revoke-invitation-button";
import { Badge } from "./users-table";

interface InvitationsTableProps {
  invitationsPromise: Promise<{
    totalCount: number;
    data: Invitation[];
  }>;
}

export const InvitationsTable = ({
  invitationsPromise,
}: InvitationsTableProps) => {
  const { data: invitations } = use(invitationsPromise);

  return (
    <div className="w-full max-w-full overflow-hidden rounded-xl border border-neutral-200 shadow-sm dark:border-neutral-600">
      <div className="overflow-x-auto">
        <Table className="min-w-full divide-y divide-neutral-200 dark:divide-neutral-700">
          <TableHeader>
            <TableRow className="bg-neutral-50 dark:bg-neutral-800">
              <TableHead className="px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Email
              </TableHead>
              <TableHead className="px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Tier
              </TableHead>
              <TableHead className="hidden px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider md:table-cell dark:text-neutral-300">
                Invited
              </TableHead>
              <TableHead className="px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Status
              </TableHead>
              <TableHead className="px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-700 dark:bg-neutral-900">
            {invitations.length ? (
              invitations.map((invitation) => {
                const subscriptionTier =
                  (
                    invitation.publicMetadata as {
                      subscriptionTier?: SubscriptionTier;
                    }
                  ).subscriptionTier ?? null;
                const tier = subscriptionTier
                  ? subscriptionPresets[subscriptionTier]
                  : null;

                return (
                  <TableRow
                    key={invitation.id}
                    className="transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-700"
                  >
                    <TableCell className="max-w-[150px] truncate px-3 py-2 text-sm md:max-w-xs">
                      {invitation.emailAddress}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2 text-sm">
                      {tier ? (
                        <Badge
                          text={tier.name}
                          bgColor={tier.color.background.hex}
                          textColor={tier.color.text.hex}
                        />
                      ) : (
                        <span className="text-neutral-400 text-xs dark:text-neutral-300">
                          None
                        </span>
                      )}
                    </TableCell>
                    <TableCell className="hidden whitespace-nowrap px-3 py-2 text-neutral-500 text-sm md:table-cell dark:text-neutral-300">
                      {invitation.createdAt
                        ? format(new Date(invitation.createdAt), "MMM d, yyyy")
                        : "-"}
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2 text-sm">
                      <span
                        className={cn(
                          "inline-flex items-center rounded-full px-2 py-0.5 font-medium text-xs",
                          {
                            "bg-yellow-100 text-yellow-800 dark:bg-yellow-800 dark:text-yellow-100":
                              invitation.status === "pending",
                            "bg-green-100 text-green-800 dark:bg-green-800 dark:text-green-100":
                              invitation.status === "accepted",
                            "bg-neutral-100 text-neutral-800 dark:bg-neutral-700 dark:text-neutral-200":
                              !["pending", "accepted"].includes(
                                invitation.status
                              ),
                          }
                        )}
                      >
                        {invitation.status}
                      </span>
                    </TableCell>
                    <TableCell className="whitespace-nowrap px-3 py-2 text-sm">
                      <RevokeInvitationButton invitationId={invitation.id} />
                    </TableCell>
                  </TableRow>
                );
              })
            ) : (
              <TableRow>
                <TableCell
                  colSpan={5}
                  className="px-3 py-4 text-center text-neutral-500 text-sm dark:text-neutral-400"
                >
                  No invitations found.
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
};

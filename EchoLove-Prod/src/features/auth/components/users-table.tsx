import { Pagination } from "@/components/ui/pagination";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { subscriptionPresets } from "@/lib/config/subscription-presets";
import { joinParts } from "@/lib/utils";
import { subscriptionStatusMap } from "@/lib/utils/constants";
import type { PaginatedResult } from "@/types";
import type { Subscription, User } from "@prisma/client";
import Image from "next/image";
import { DeleteUserButton } from "./delete-user-button";
import { SubscriptionUpdatePopover } from "./subscription-update-popover";
import { UserAvatar } from "./user-avatar";

type UserWithSubscription = User & { subscription: Subscription | null };

interface UsersTableProps {
  currentUserId: string;
  usersPromise: Promise<PaginatedResult<UserWithSubscription>>;
}

interface BadgeProps {
  text?: string;
  textColor?: string;
  bgColor?: string;
}

export const Badge = ({ text, textColor, bgColor }: BadgeProps) => (
  <span
    className="inline-block whitespace-nowrap rounded-md px-1.5 py-0.5 font-medium text-xs"
    style={{
      color: textColor,
      backgroundColor: bgColor,
    }}
  >
    {text || "-"}
  </span>
);

export const UsersTable = async ({
  currentUserId,
  usersPromise,
}: UsersTableProps) => {
  const { data, pagination } = await usersPromise;

  return (
    <div className="w-full space-y-4">
      <div className="w-full overflow-x-auto rounded-xl border border-neutral-200 shadow-sm dark:border-neutral-600">
        <Table className="min-w-fit divide-y divide-neutral-200 dark:divide-neutral-700">
          <TableHeader>
            <TableRow className="bg-neutral-50 dark:bg-neutral-800">
              <TableHead className="hidden w-12 px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider sm:table-cell dark:text-neutral-300">
                Avatar
              </TableHead>
              <TableHead className="w-[180px] min-w-[120px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                User
              </TableHead>
              <TableHead className="hidden min-w-[180px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider md:table-cell dark:text-neutral-300">
                Email
              </TableHead>
              <TableHead className="hidden min-w-[120px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider lg:table-cell dark:text-neutral-300">
                Name
              </TableHead>
              <TableHead className="min-w-[100px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Plan
              </TableHead>
              <TableHead className="min-w-[100px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Status
              </TableHead>
              <TableHead className="min-w-[100px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Role
              </TableHead>
              <TableHead className="w-12 min-w-[80px] px-3 py-2 font-medium text-neutral-500 text-xs tracking-wider dark:text-neutral-300">
                Actions
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody className="divide-y divide-neutral-200 bg-white dark:divide-neutral-700 dark:bg-neutral-900">
            {data.length === 0 ? (
              <TableRow>
                <TableCell
                  colSpan={7}
                  className="px-3 py-4 text-center text-neutral-500 text-sm dark:text-neutral-400"
                >
                  No users found
                </TableCell>
              </TableRow>
            ) : (
              data.map((user) => {
                const subscription = user.subscription?.tier
                  ? subscriptionPresets[user.subscription.tier]
                  : null;
                const subscriptionStatus = user.subscription?.status
                  ? subscriptionStatusMap[user.subscription.status]
                  : null;

                const displayName =
                  user.username ||
                  joinParts([user.firstName, user.lastName]) ||
                  "-";

                return (
                  <TableRow
                    key={user.id}
                    className="transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-700"
                  >
                    <TableCell className="hidden px-3 py-2 sm:table-cell">
                      <UserAvatar
                        avatar={user.avatar}
                        displayName={displayName}
                      />
                    </TableCell>
                    <TableCell className="px-3 py-2 text-sm">
                      <div className="flex items-center gap-2">
                        <div className="flex-shrink-0 sm:hidden">
                          {user.avatar ? (
                            <Image
                              className="h-7 w-7 rounded-full object-cover"
                              height={28}
                              width={28}
                              src={user.avatar}
                              alt={user.username || "Avatar"}
                            />
                          ) : (
                            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-neutral-100 text-neutral-500 text-xs dark:bg-neutral-700 dark:text-neutral-300">
                              {displayName.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </div>
                        <div className="min-w-0">
                          <p className="truncate font-medium text-neutral-800 dark:text-neutral-300">
                            {user.username || "-"}
                          </p>
                          <p className="truncate text-neutral-500 text-xs md:hidden dark:text-neutral-400">
                            {user.email}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="hidden px-3 py-2 text-sm md:table-cell">
                      <span className="block truncate text-neutral-800 dark:text-neutral-300">
                        {user.email}
                      </span>
                    </TableCell>
                    <TableCell className="hidden px-3 py-2 text-sm lg:table-cell">
                      <span
                        className="block truncate text-neutral-800 dark:text-neutral-300"
                        title={displayName}
                      >
                        {displayName}
                      </span>
                    </TableCell>
                    <TableCell className="px-3 py-2 text-sm">
                      <Badge
                        text={subscription?.name}
                        bgColor={subscription?.color.background.hex}
                        textColor={subscription?.color.text.hex}
                      />
                    </TableCell>
                    <TableCell className="px-3 py-2 text-sm">
                      <Badge
                        text={subscriptionStatus?.label}
                        bgColor={subscriptionStatus?.backgroundColor}
                        textColor={subscriptionStatus?.textColor}
                      />
                    </TableCell>
                    <TableCell className="px-3 py-2 text-sm capitalize">
                      {user.role.split("_").join(" ").toLowerCase()}
                    </TableCell>
                    <TableCell className="px-3 py-2 text-sm">
                      <div className="flex items-center justify-end gap-2">
                        <SubscriptionUpdatePopover
                          userId={user.id}
                          currentRole={user.role}
                          currentStatus={user.subscription?.status}
                          currentTier={user.subscription?.tier}
                        />
                        {currentUserId !== user.id ? (
                          <DeleteUserButton userId={user.id} />
                        ) : null}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })
            )}
          </TableBody>
        </Table>
      </div>
      <div className="flex justify-center">
        <Pagination totalItems={pagination.totalCount} />
      </div>
    </div>
  );
};

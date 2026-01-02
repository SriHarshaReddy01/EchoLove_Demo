import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";
import { UsersSkeleton } from "@/components/ui/table-skeleton";
import { UsersTable } from "@/features/auth/components/users-table";
import { getUsersWithOffsetPagination } from "@/features/auth/server/service";
import { usersSearchParamsCache } from "@/lib/validations/search-params";
import { auth } from "@clerk/nextjs/server";
import { notFound } from "next/navigation";
import type { Metadata } from "next/types";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Users",
  description: "Manage all users and their subscription details",
  openGraph: {
    title: "Users",
    description: "Manage all users and their subscription details",
    type: "website",
  },
};

interface UsersPageProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
  }>;
}

const UsersPage = async ({ searchParams }: UsersPageProps) => {
  const session = await auth();
  const userId = session?.userId;
  if (!userId) return notFound();

  const search = await searchParams;
  const parsedSearchParams = usersSearchParamsCache.parse(search);

  const usersPromise = getUsersWithOffsetPagination({
    page: parsedSearchParams.page,
    pageSize: parsedSearchParams.pageSize,
  });

  return (
    <>
      <Header pages={["Users"]} page="Manage Users" />
      <PageContainer>
        <PageHeader
          title="Users"
          description="Manage all users and their subscription details."
        />
        <Suspense fallback={<UsersSkeleton />}>
          <UsersTable currentUserId={userId} usersPromise={usersPromise} />
        </Suspense>
      </PageContainer>
    </>
  );
};

export default UsersPage;

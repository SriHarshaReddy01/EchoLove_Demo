import { PageContainer } from "@/components/layout/page-container";
import { PageHeader } from "@/components/layout/page-header";
import { Header } from "@/components/nav/header";
import { UsersSkeleton } from "@/components/ui/table-skeleton";
import { CreateInvitationDialog } from "@/features/auth/components/create-invitation-dialog";
import { InvitationsTable } from "@/features/auth/components/invitations-table";
import { getUserInvitations } from "@/features/auth/server/service";
import { invitationsSearchParamsCache } from "@/lib/validations/search-params";
import type { Metadata } from "next";
import { Suspense } from "react";

export const metadata: Metadata = {
  title: "Invitations",
  description: "Manage user invitations",
  openGraph: {
    title: "Invitations",
    description: "Manage and create user invitations",
    type: "website",
  },
};

interface UsersPageProps {
  searchParams: Promise<{
    page?: string;
    pageSize?: string;
  }>;
}

const InvitationsPage = async ({ searchParams }: UsersPageProps) => {
  const search = await searchParams;
  const _parsedSearchParams = invitationsSearchParamsCache.parse(search);
  const invitationsPromise = getUserInvitations();
  return (
    <>
      <Header pages={["Invitations"]} page="Manage Invitations" />
      <PageContainer>
        <PageHeader
          title="Invitations"
          description="Manage and create user invitations."
        >
          <CreateInvitationDialog />
        </PageHeader>
        <Suspense fallback={<UsersSkeleton />}>
          <InvitationsTable invitationsPromise={invitationsPromise} />
        </Suspense>
      </PageContainer>
    </>
  );
};

export default InvitationsPage;

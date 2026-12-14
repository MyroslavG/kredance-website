import { PortalAdmin } from "@/components/portal-admin";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = {
  ...createPageMetadata({
    path: "/dashboard/clients",
    title: "Manage Clients | Kredance",
    description: "Private workspace for client projects, approvals, and updates.",
  }),
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default async function ClientAdminPage({ searchParams }: { searchParams: Promise<{ lead?: string | string[] }> }) {
  const { lead } = await searchParams;
  return <PortalAdmin leadId={typeof lead === "string" ? lead : undefined} />;
}

import { ClientPortal } from "@/components/client-portal";
import { createPageMetadata } from "@/lib/metadata";

export const metadata = {
  ...createPageMetadata({
    path: "/dashboard",
    title: "Client Portal | Kredance",
    description: "Sign in to find your project updates and next steps.",
  }),
  robots: { index: false, follow: false, googleBot: { index: false, follow: false } },
};

export default function DashboardPage() {
  return <ClientPortal />;
}

import { notFound } from "next/navigation";
import { getAdminAuthConfig } from "@/lib/adminAccess";

// Only render admin routes when both server-side credentials are configured.
export const dynamic = "force-dynamic";

export default function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  if (!getAdminAuthConfig()) {
    notFound();
  }
  return <>{children}</>;
}

import type { ReactNode } from "react";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/admin/auth";
import AdminAuthProvider from "@/components/admin/AdminAuthContext";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  const user = await getSessionAdmin();
  if (!user) {
    redirect("/admin/login");
  }

  return (
    <AdminAuthProvider initialUser={user}>
      <AdminShell>{children}</AdminShell>
    </AdminAuthProvider>
  );
}

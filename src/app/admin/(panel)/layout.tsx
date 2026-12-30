import type { ReactNode } from "react";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/admin/auth";
import {
  DEMO_ADMIN_USER,
  DEMO_AUTH_MODE,
  DEMO_SESSION_COOKIE_NAME,
} from "@/lib/admin/demoMode";
import AdminAuthProvider from "@/components/admin/AdminAuthContext";
import AdminShell from "@/components/admin/AdminShell";

export const dynamic = "force-dynamic";

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  if (DEMO_AUTH_MODE) {
    const demoFlag = cookies().get(DEMO_SESSION_COOKIE_NAME)?.value;
    if (demoFlag !== "active") {
      redirect("/admin/login");
    }
    return (
      <AdminAuthProvider initialUser={DEMO_ADMIN_USER}>
        <AdminShell>{children}</AdminShell>
      </AdminAuthProvider>
    );
  }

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

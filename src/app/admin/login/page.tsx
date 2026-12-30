import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/admin/auth";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  const user = await getSessionAdmin();
  if (user) {
    redirect("/admin");
  }
  return <LoginForm />;
}

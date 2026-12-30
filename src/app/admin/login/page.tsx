import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getSessionAdmin } from "@/lib/admin/auth";
import {
  DEMO_AUTH_MODE,
  DEMO_SESSION_COOKIE_NAME,
} from "@/lib/admin/demoMode";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export default async function AdminLoginPage() {
  if (DEMO_AUTH_MODE) {
    if (cookies().get(DEMO_SESSION_COOKIE_NAME)?.value === "active") {
      redirect("/admin");
    }
    return <LoginForm />;
  }

  const user = await getSessionAdmin();
  if (user) {
    redirect("/admin");
  }
  return <LoginForm />;
}

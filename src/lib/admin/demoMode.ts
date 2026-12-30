import { ALL_PERMISSIONS, type PublicAdminUser } from "@/lib/admin/types";

/**
 * TEMPORARY FRONTEND DEMO MODE
 * ----------------------------
 * Set DEMO_AUTH_MODE to `false` to immediately restore full server-side
 * database authentication, HttpOnly session cookies, and RBAC enforcement.
 *
 * WARNING: Never deploy with DEMO_AUTH_MODE = true in production.
 */
export const DEMO_AUTH_MODE = true;

export const DEMO_SESSION_STORAGE_KEY = "ql_demo_admin_session";
export const DEMO_SESSION_COOKIE_NAME = "ql_demo_mode";
export const DEMO_ENTERING_KEY = "ql_demo_entering";

export const DEMO_CREDENTIALS = {
  username: "admin",
  password: "1234",
} as const;

export const DEMO_ADMIN_USER: PublicAdminUser = {
  id: "usr_admin_root",
  username: "admin",
  name: "Quick Lense Admin",
  email: "admin@quicklense.local",
  avatar: "",
  role: "super_admin",
  roleTitle: "Main Administrator",
  status: "active",
  permissions: [...ALL_PERMISSIONS],
  mustChangePassword: false,
  createdAt: new Date(0).toISOString(),
  updatedAt: new Date(0).toISOString(),
  lastLoginAt: null,
};

export function setDemoSessionClient(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(
      DEMO_SESSION_STORAGE_KEY,
      JSON.stringify({
        user: DEMO_ADMIN_USER.username,
        createdAt: Date.now(),
      })
    );
    sessionStorage.setItem(DEMO_ENTERING_KEY, "1");
    document.cookie = `${DEMO_SESSION_COOKIE_NAME}=active; path=/; SameSite=Lax`;
  } catch {
    document.cookie = `${DEMO_SESSION_COOKIE_NAME}=active; path=/; SameSite=Lax`;
  }
}

export function hasDemoSessionClient(): boolean {
  if (typeof window === "undefined") return false;
  const hasCookie = document.cookie
    .split(";")
    .some((part) => part.trim() === `${DEMO_SESSION_COOKIE_NAME}=active`);
  if (!hasCookie) return false;
  try {
    return Boolean(localStorage.getItem(DEMO_SESSION_STORAGE_KEY));
  } catch {
    return hasCookie;
  }
}

export function clearDemoSessionClient(): void {
  if (typeof window === "undefined") return;
  try {
    localStorage.removeItem(DEMO_SESSION_STORAGE_KEY);
    sessionStorage.removeItem(DEMO_ENTERING_KEY);
  } catch {
    // ignore storage errors
  }
  document.cookie = `${DEMO_SESSION_COOKIE_NAME}=; path=/; max-age=0; SameSite=Lax`;
}

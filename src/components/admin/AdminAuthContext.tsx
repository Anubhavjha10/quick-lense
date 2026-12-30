"use client";

import {
  createContext,
  useCallback,
  useContext,
  useState,
  type ReactNode,
} from "react";
import { useRouter } from "next/navigation";
import {
  hasPermission,
  type PermissionKey,
  type PublicAdminUser,
} from "@/lib/admin/types";
import { adminFetch } from "@/lib/admin/client";

interface AdminAuthContextValue {
  user: PublicAdminUser;
  setUser: (user: PublicAdminUser) => void;
  refreshUser: () => Promise<void>;
  logout: () => Promise<void>;
  can: (permission: PermissionKey) => boolean;
  globalSearch: string;
  setGlobalSearch: (q: string) => void;
}

const AdminAuthContext = createContext<AdminAuthContextValue | null>(null);

export function useAdminAuth(): AdminAuthContextValue {
  const ctx = useContext(AdminAuthContext);
  if (!ctx) {
    throw new Error("useAdminAuth must be used within AdminAuthProvider");
  }
  return ctx;
}

export default function AdminAuthProvider({
  initialUser,
  children,
}: {
  initialUser: PublicAdminUser;
  children: ReactNode;
}) {
  const router = useRouter();
  const [user, setUser] = useState<PublicAdminUser>(initialUser);
  const [globalSearch, setGlobalSearch] = useState("");

  const refreshUser = useCallback(async () => {
    try {
      const data = await adminFetch<{ user: PublicAdminUser }>(
        "/api/admin/auth/me"
      );
      setUser(data.user);
    } catch {
      router.replace("/admin/login");
    }
  }, [router]);

  const logout = useCallback(async () => {
    try {
      await fetch("/api/admin/auth/logout", {
        method: "POST",
        credentials: "same-origin",
      });
    } finally {
      router.replace("/admin/login");
      router.refresh();
    }
  }, [router]);

  const can = useCallback(
    (permission: PermissionKey) => hasPermission(user, permission),
    [user]
  );

  return (
    <AdminAuthContext.Provider
      value={{
        user,
        setUser,
        refreshUser,
        logout,
        can,
        globalSearch,
        setGlobalSearch,
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
}

import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./admin.css";
import ToastProvider from "@/components/admin/ToastProvider";

export const metadata: Metadata = {
  title: "Quick Lense Admin",
  description: "Quick Lense e-commerce management dashboard.",
};

export default function AdminRootLayout({ children }: { children: ReactNode }) {
  return (
    <ToastProvider>
      <div className="ql-admin-bg min-h-screen font-sans text-[#191C19]">
        {children}
      </div>
    </ToastProvider>
  );
}

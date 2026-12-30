"use client";

import Link from "next/link";
import { ShieldAlert, ArrowLeft } from "lucide-react";

export default function PermissionGate({
  moduleName,
}: {
  moduleName: string;
}) {
  return (
    <div className="ql-glass flex flex-col items-center justify-center rounded-[24px] px-6 py-20 text-center">
      <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#EDE8F7] text-[#5B4787]">
        <ShieldAlert size={26} strokeWidth={1.7} />
      </span>
      <h2 className="mt-5 text-xl font-semibold text-[#191C19]">
        Access Restricted
      </h2>
      <p className="mt-2 max-w-md text-sm text-[#191C19]/60">
        Your current role does not include permission to access{" "}
        <span className="font-semibold text-[#191C19]">{moduleName}</span>.
        Contact the main administrator if you need access.
      </p>
      <Link
        href="/admin/profile"
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-[#191C19] px-5 py-2.5 text-xs font-semibold text-white transition-transform hover:scale-[1.02]"
      >
        <ArrowLeft size={14} />
        Go to Profile
      </Link>
    </div>
  );
}

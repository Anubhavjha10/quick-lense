"use client";

import { usePathname } from "next/navigation";
import Navbar from "@/components/layout/Navbar";

export default function SiteNavbar() {
  const pathname = usePathname();
  if (pathname?.startsWith("/admin")) {
    return null;
  }

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-[70]">
      <div className="pointer-events-auto">
        <Navbar variant="hero" />
      </div>
    </div>
  );
}

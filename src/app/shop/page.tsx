import type { Metadata } from "next";
import { Suspense } from "react";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ShopCatalogClient from "@/components/shop/ShopCatalogClient";

export const metadata: Metadata = {
  title: "Shop Eyewear — Quick Lense",
  description:
    "Browse optical frames, sunglasses, aviators, wayfarers, and round silhouettes at Quick Lense.",
};

export default function ShopPage() {
  return (
    <main className="min-h-screen bg-offwhite">
      <Navbar variant="shop" />
      <Suspense
        fallback={
          <div className="mx-auto max-w-[1400px] px-5 py-16 text-sm text-ink/50 md:px-14">
            Loading eyewear catalog...
          </div>
        }
      >
        <ShopCatalogClient />
      </Suspense>
      <Footer />
    </main>
  );
}

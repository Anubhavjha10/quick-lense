import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import CollectionsShowcase from "@/components/collections/CollectionsShowcase";

export const metadata: Metadata = {
  title: "Collections — Quick Lense",
  description:
    "Explore curated eyewear collections including The Classics, Urban Essentials, Aviators, and Everyday Eyewear.",
};

export default function CollectionsPage() {
  return (
    <main className="min-h-screen bg-offwhite pt-[92px]">
      <CollectionsShowcase />
      <Footer />
    </main>
  );
}

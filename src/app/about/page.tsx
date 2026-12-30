import type { Metadata } from "next";
import Footer from "@/components/layout/Footer";
import AboutContent from "@/components/about/AboutContent";

export const metadata: Metadata = {
  title: "About Us — Quick Lense",
  description:
    "Discover Quick Lense's eyewear story, design philosophy, and commitment to comfort, quality, and everyday clarity.",
};

export default function AboutPage() {
  return (
    <main className="min-h-screen bg-offwhite pt-[92px]">
      <AboutContent />
      <Footer />
    </main>
  );
}

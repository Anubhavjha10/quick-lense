import type { Metadata } from "next";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import ContactContent from "@/components/contact/ContactContent";

export const metadata: Metadata = {
  title: "Contact Us — Quick Lense",
  description:
    "Get in touch with Quick Lense for eyewear sizing questions, product guidance, and frequently asked questions.",
};

export default function ContactPage() {
  return (
    <main className="min-h-screen bg-offwhite">
      <Navbar variant="shop" />
      <ContactContent />
      <Footer />
    </main>
  );
}

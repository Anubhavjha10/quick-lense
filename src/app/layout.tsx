import type { Metadata } from "next";
import type { ReactNode } from "react";
import { Inter, Playfair_Display } from "next/font/google";
import "./globals.css";
import SmoothScrollProvider from "@/components/animations/SmoothScrollProvider";
import Preloader from "@/components/layout/Preloader";
import SiteNavbar from "@/components/layout/SiteNavbar";
import StoreProvider from "@/components/store/StoreProvider";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Quick Lense",
  description: "Bold looks. Clean fits. Built to stand out anywhere.",
};

interface RootLayoutProps {
  children: ReactNode;
}

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en" className={`${inter.variable} ${playfair.variable}`}>
      <body className="bg-offwhite font-sans text-ink antialiased">
        <Preloader />
        <StoreProvider>
          <SiteNavbar />
          <SmoothScrollProvider>{children}</SmoothScrollProvider>
        </StoreProvider>
      </body>
    </html>
  );
}

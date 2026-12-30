"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Search, ShoppingBag, Menu, X } from "lucide-react";
import { heroNavLinks, shopNavLinks } from "@/data/navigation";
import { useStore } from "@/components/store/StoreProvider";
import type { NavbarVariant } from "@/types";

interface NavbarProps {
  variant?: NavbarVariant;
  cartCount?: number;
}

function LogoMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true">
      <path
        d="M12 2 L13.8 9.2 21 11 13.8 12.8 12 20 10.2 12.8 3 11 10.2 9.2 Z"
        fill="currentColor"
      />
    </svg>
  );
}

export default function Navbar({ variant = "hero", cartCount }: NavbarProps) {
  const pathname = usePathname();
  const { cartCount: storeCartCount, openCart } = useStore();
  const [mobileOpen, setMobileOpen] = useState<boolean>(false);
  const [scrolled, setScrolled] = useState<boolean>(false);

  useEffect(() => {
    const onScroll = (): void => {
      setScrolled(window.scrollY > 24);
    };
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  const displayCount = cartCount ?? storeCartCount;

  const isLinkActive = (href: string, defaultActive?: boolean): boolean => {
    if (pathname === "/shop") return href === "/shop";
    if (pathname === "/collections") return href === "/collections";
    if (pathname === "/about") return href === "/about";
    if (pathname === "/contact") return href === "/contact";
    if (pathname === "/") return Boolean(defaultActive);
    return false;
  };

  if (variant === "shop") {
    return (
      <div className="relative z-50 md:z-auto">
        <nav className="flex items-center justify-between px-8 py-6 md:px-10">
          <Link
            href="/"
            className="font-serif text-2xl font-semibold tracking-tight text-ink lowercase"
          >
            Quick Lense
          </Link>

          <ul className="hidden items-center gap-9 text-sm font-medium tracking-wide text-ink/70 md:flex">
            {shopNavLinks.map((link) => {
              const active = isLinkActive(link.href, link.active);
              return (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    className={
                      active
                        ? "text-ink underline decoration-2 underline-offset-8"
                        : "transition-colors hover:text-ink"
                    }
                  >
                    {link.label}
                  </Link>
                </li>
              );
            })}
          </ul>

          <div className="flex items-center gap-4">
            <Link
              href="/shop"
              className="hidden items-center gap-2 rounded-full bg-black/[0.04] px-4 py-2.5 text-sm text-ink/50 shadow-neu-inset transition-colors hover:text-ink sm:flex"
            >
              <span>Search products...</span>
              <Search size={15} className="text-ink/40" />
            </Link>
            <button
              type="button"
              onClick={openCart}
              aria-label="Cart"
              className="relative flex h-10 w-10 items-center justify-center rounded-full text-ink transition-transform hover:scale-105"
            >
              <ShoppingBag size={20} strokeWidth={1.75} />
              <span className="absolute -right-0.5 -top-0.5 flex h-4 w-4 items-center justify-center rounded-full bg-ink text-[10px] font-semibold text-white">
                {displayCount}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-label="Menu"
              className="flex h-10 w-10 items-center justify-center rounded-full text-ink md:hidden"
            >
              {mobileOpen ? <X size={19} strokeWidth={1.75} /> : <Menu size={19} strokeWidth={1.75} />}
            </button>
          </div>
        </nav>

        {mobileOpen && (
          <div className="absolute left-4 right-4 top-full z-50 rounded-3xl border border-black/5 bg-white p-5 shadow-neu-lg md:hidden">
            <ul className="flex flex-col gap-3 text-sm font-medium text-ink">
              {shopNavLinks.map((link) => (
                <li key={link.label}>
                  <Link
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className="block rounded-xl px-3 py-2 transition-colors hover:bg-offwhite"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      className={`relative w-full transition-all duration-300 ${
        scrolled
          ? "border-b border-black/[0.06] bg-white/80 shadow-[0_8px_30px_-14px_rgba(17,17,17,0.14)] backdrop-blur-xl"
          : "bg-transparent"
      }`}
    >
      <nav
        className={`flex items-center justify-between px-5 transition-all duration-300 sm:px-8 md:px-10 ${
          scrolled ? "py-4" : "py-6"
        }`}
      >
        <Link href="/" className="flex shrink-0 items-center gap-2 text-ink">
          <LogoMark />
          <span className="whitespace-nowrap text-sm font-semibold tracking-[0.25em]">Quick Lense</span>
        </Link>

        <ul className="hidden items-center gap-8 text-sm font-medium text-ink/80 lg:flex">
          {heroNavLinks.map((link) => {
            const active = isLinkActive(link.href, link.active);
            return (
              <li key={link.label} className="relative flex flex-col items-center gap-1.5">
                <Link
                  href={link.href}
                  className={active ? "text-ink" : "transition-colors hover:text-ink"}
                >
                  {link.label}
                </Link>
                {active && <span className="h-1 w-1 rounded-full bg-ink" />}
              </li>
            );
          })}
        </ul>

        <div className="flex items-center gap-1 rounded-full bg-white/70 p-1.5 shadow-neu backdrop-blur-md">
          <Link
            href="/shop"
            aria-label="Search"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink/80 transition-colors hover:bg-black/[0.04]"
          >
            <Search size={17} strokeWidth={1.75} />
          </Link>
          <button
            type="button"
            onClick={openCart}
            aria-label="Cart"
            className="relative flex h-9 w-9 items-center justify-center rounded-full text-ink/80 transition-colors hover:bg-black/[0.04]"
          >
            <ShoppingBag size={17} strokeWidth={1.75} />
            <span className="absolute right-0.5 top-0.5 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-ink text-[9px] font-semibold text-white">
              {displayCount}
            </span>
          </button>
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Menu"
            className="flex h-9 w-9 items-center justify-center rounded-full text-ink/80 transition-colors hover:bg-black/[0.04]"
          >
            {mobileOpen ? <X size={17} strokeWidth={1.75} /> : <Menu size={17} strokeWidth={1.75} />}
          </button>
        </div>
      </nav>

      {mobileOpen && (
        <div className="absolute left-4 right-4 top-full z-50 rounded-3xl border border-black/5 bg-white p-5 shadow-neu-lg lg:hidden">
          <ul className="flex flex-col gap-3 text-sm font-medium text-ink">
            {heroNavLinks.map((link) => (
              <li key={link.label}>
                <Link
                  href={link.href}
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-xl px-3 py-2 transition-colors hover:bg-offwhite"
                >
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

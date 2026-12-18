import type { NavLink } from "@/types";

export const heroNavLinks: NavLink[] = [
  { label: "Home", href: "/", active: true },
  { label: "Shop", href: "/shop" },
  { label: "Collections", href: "/collections" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
];

export const shopNavLinks: NavLink[] = [
  { label: "HOME", href: "/" },
  { label: "SHOP", href: "/shop", active: true },
  { label: "COLLECTIONS", href: "/collections" },
  { label: "ABOUT", href: "/about" },
  { label: "CONTACT", href: "/contact" },
];

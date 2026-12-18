import type { LucideIcon } from "lucide-react";

export type NavbarVariant = "hero" | "shop";

export interface NavLink {
  label: string;
  href: string;
  active?: boolean;
}

export interface ProductColor {
  name: string;
  hex: string;
}

export interface Product {
  id: number;
  image: string;
  name: string;
  category: string;
  price: number;
  rating: number;
  reviews: number;
  sizes: string[];
  defaultSize: string;
  colors: ProductColor[];
  description: string;
}

export interface HeroInfoCard {
  key: string;
  icon: LucideIcon;
  title: string;
  body: string;
}

export interface HeroStat {
  icon: LucideIcon;
  value: string;
  label: string;
}

export interface CategoryItem {
  key: string;
  label: string;
  sub: string;
  image: string;
  focus: string;
}

export interface ArrivalItem {
  key: string;
  image: string;
  name: string;
  blurb: string;
  price: number;
  originalPrice: number | null;
}

export interface TestimonialItem {
  text: string;
  name: string;
  role: string;
  avatar: string;
}

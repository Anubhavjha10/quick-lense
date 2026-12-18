import type { CollectionItem } from "@/types";
import { shopCatalog } from "@/data/products";

export const collections: CollectionItem[] = [
  {
    slug: "the-classics",
    name: "The Classics",
    subtitle: "Timeless Silhouettes",
    description:
      "Signature rectangle, clubmaster, and wayfarer shapes refined for balanced proportions and enduring everyday style.",
    image: "/others/14411b388e42a556faf51faa50522971.jpg",
    imagePosition: "center 20%",
    tag: "SIGNATURE",
  },
  {
    slug: "urban-essentials",
    name: "Urban Essentials",
    subtitle: "Street-Ready Profiles",
    description:
      "Clean-lined optical and sun frames designed to pair seamlessly with modern silhouettes and daily city movement.",
    image: "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
    imagePosition: "center 20%",
    tag: "CURATED",
  },
  {
    slug: "aviator-collection",
    name: "Aviator Collection",
    subtitle: "Double-Bridge Precision",
    description:
      "Iconic teardrop contours sculpted with slender metallic temples and balanced bridge geometry.",
    image: "/others/cc9c75a9eb7c6e5cee1975ceedb0d9a0.jpg",
    imagePosition: "center 15%",
    tag: "HERITAGE",
  },
  {
    slug: "everyday-eyewear",
    name: "Everyday Eyewear",
    subtitle: "Featherlight Comfort",
    description:
      "Lightweight acetate and slim metal optical frames built with comfortable nose pads for all-day wear.",
    image: "/others/9e63a89253fd2a7372e9e4732a586374.jpg",
    imagePosition: "center 20%",
    tag: "OPTICAL",
  },
  {
    slug: "statement-frames",
    name: "Statement Frames",
    subtitle: "Architectural Edges",
    description:
      "Bold beveled acetates, crystal-clear profiles, and retro curves made to frame your individuality.",
    image: "/others/669c6ab97e3cd98666f855a198ec26d1.jpg",
    imagePosition: "center 20%",
    tag: "EDITORIAL",
  },
  {
    slug: "premium-sunglasses",
    name: "Premium Sunglasses",
    subtitle: "Sun & Shade",
    description:
      "Tinted sun lenses across round, wayfarer, aviator, and square frames crafted for effortless outdoor framing.",
    image: "/offer/18c0af0c-f4a1-484f-9141-297401d80cbf.png",
    imagePosition: "center",
    tag: "SUN",
  },
];

export function getCollectionProductCount(slug: string): number {
  return shopCatalog.filter((item) => item.collectionSlugs?.includes(slug)).length;
}

export function getCollectionBySlug(slug: string): CollectionItem | undefined {
  return collections.find((c) => c.slug === slug);
}

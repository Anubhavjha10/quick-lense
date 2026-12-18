import type { Product } from "@/types";

const products: Product[] = [
  {
    id: 1,
    image: "/images/products/dress-1.png",
    name: "Classic Rectangle Optical Frame",
    category: "Optical Frames",
    price: 110.0,
    rating: 4.5,
    reviews: 66,
    sizes: ["48", "50", "52", "54", "56"],
    defaultSize: "52",
    colors: [
      { name: "Navy", hex: "#2C3A4B" },
      { name: "Ecru", hex: "#E7DFCF" },
      { name: "Matte Black", hex: "#111111" },
    ],
    description:
      "A structured rectangle optical frame crafted in lightweight acetate with sculpted nose pads and balanced temple arms for crisp everyday wear.",
  },
  {
    id: 2,
    image: "/images/products/dress-2.png",
    name: "Premium Square Acetate Frame",
    category: "Optical Frames",
    price: 64.0,
    rating: 4.6,
    reviews: 102,
    sizes: ["48", "50", "52", "54", "56"],
    defaultSize: "52",
    colors: [
      { name: "Forest", hex: "#33422F" },
      { name: "Champagne", hex: "#E7DFCF" },
      { name: "Slate Grey", hex: "#8C8C88" },
    ],
    description:
      "Bold square silhouette cut from polished acetate with keyhole bridge detailing and smooth hinges for comfortable all-day optical wear.",
  },
  {
    id: 3,
    image: "/images/products/dress-3.png",
    name: "Slim Metal Optical Frame",
    category: "Optical Frames",
    price: 74.0,
    rating: 4.5,
    reviews: 49,
    sizes: ["48", "50", "52", "54", "56"],
    defaultSize: "52",
    colors: [
      { name: "Ink Black", hex: "#111111" },
      { name: "Sand", hex: "#E7DFCF" },
      { name: "Sage", hex: "#7C8570" },
    ],
    description:
      "A clean-lined metal optical frame with a slender bridge and adjustable nose pads, engineered for a straight, featherlight everyday fit.",
  },
  {
    id: 4,
    image: "/images/products/dress-4.png",
    name: "Retro Round Sunglasses",
    category: "Sunglasses",
    price: 68.0,
    rating: 4.6,
    reviews: 88,
    sizes: ["48", "50", "52", "54", "56"],
    defaultSize: "52",
    colors: [
      { name: "Burgundy", hex: "#8C2B4F" },
      { name: "Rose", hex: "#D98FA0" },
      { name: "Jet Black", hex: "#111111" },
    ],
    description:
      "Round-lens sunglasses featuring contoured acetate rims, a classic saddle bridge, and tinted sun lenses for effortless everyday framing.",
  },
  {
    id: 5,
    image: "/images/products/dress-5.png",
    name: "Classic Aviator Sunglasses",
    category: "Sunglasses",
    price: 118.0,
    rating: 4.5,
    reviews: 70,
    sizes: ["48", "50", "52", "54", "56"],
    defaultSize: "50",
    colors: [
      { name: "Matte Black", hex: "#111111" },
      { name: "Gunmetal", hex: "#3A3A3A" },
      { name: "Warm Ecru", hex: "#E7DFCF" },
    ],
    description:
      "Teardrop aviator sunglasses with a sleek double bridge and slim metallic temples — a timeless shape designed for balanced coverage.",
  },
  {
    id: 6,
    image: "/images/products/dress-6.png",
    name: "Modern Square Sunglasses",
    category: "Sunglasses",
    price: 104.0,
    rating: 4.7,
    reviews: 133,
    sizes: ["48", "50", "52", "54", "56"],
    defaultSize: "52",
    colors: [
      { name: "Maroon", hex: "#5C1F1A" },
      { name: "Warm Stone", hex: "#B8AFA0" },
      { name: "Black", hex: "#111111" },
    ],
    description:
      "Full-rim square sunglasses with beveled edges and wide temple arms, finished in rich tonal acetate for confident daily wear.",
  },
];

export const popularPickImages: Record<number, string> = {
  1: "/others/cc9c75a9eb7c6e5cee1975ceedb0d9a0.jpg",
  2: "/others/b25521ca27a0862a4f9a6218f48879a2.jpg",
  3: "/others/7d04b9d6bb5a78082b38a6fa7ee18766.jpg",
  4: "/others/8a375a79ddef3f5dd316f591ec2b2781.jpg",
  5: "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
  6: "/others/b52b380b08e44f972ce05856a7b9cc9f.jpg",
};

export default products;

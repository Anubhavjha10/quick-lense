import type { ArrivalItem, CategoryItem, TestimonialItem } from "@/types";

export const identityGallery: string[] = [
  "/others/669c6ab97e3cd98666f855a198ec26d1.jpg",
  "/others/14411b388e42a556faf51faa50522971.jpg",
  "/others/8028e4627b84d16f84581f0bc379e0ad.jpg",
  "/others/517ffdbc33620528524824c768da0933.jpg",
  "/others/f3ad03722e2a8cdb3bfbd672040769f5.jpg",
  "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
  "/others/b2f7544149fa722f719bf29e515c1de4.jpg",
  "/others/9e63a89253fd2a7372e9e4732a586374.jpg",
];

export const categoryItems: {
  newArrivals: CategoryItem;
  opticalFrames: CategoryItem;
  sunglasses: CategoryItem;
  clearance: CategoryItem;
} = {
  newArrivals: {
    key: "new-arrivals",
    label: "New Arrivals",
    sub: "Shop the Latest Frames",
    image: "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
    focus: "center 20%",
  },
  opticalFrames: {
    key: "optical-frames",
    label: "Optical Frames",
    sub: "Rectangles, Rounds & More",
    image: "/offer/18c0af0c-f4a1-484f-9141-297401d80cbf.png",
    focus: "center",
  },
  sunglasses: {
    key: "sunglasses",
    label: "Sunglasses",
    sub: "For Sun & Everyday Style",
    image: "/others/8028e4627b84d16f84581f0bc379e0ad.jpg",
    focus: "center 15%",
  },
  clearance: {
    key: "clearance",
    label: "Clearance Sale",
    sub: "Up to 50% Off",
    image: "/others/cc9c75a9eb7c6e5cee1975ceedb0d9a0.jpg",
    focus: "center",
  },
};

export const featuredProductImages: string[] = [
  "/others/14411b388e42a556faf51faa50522971.jpg",
  "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
  "/others/669c6ab97e3cd98666f855a198ec26d1.jpg",
  "/others/517ffdbc33620528524824c768da0933.jpg",
];

export const newArrivals: ArrivalItem[] = [
  {
    key: "vintage-clubmaster",
    image: "/others/8028e4627b84d16f84581f0bc379e0ad.jpg",
    name: "Vintage Clubmaster Frame",
    blurb: "Semi-rimless browline optical frame with gold-tone bridge and sculpted temples.",
    price: 78.0,
    originalPrice: 96.0,
  },
  {
    key: "modern-round-optical",
    image: "/others/f3ad03722e2a8cdb3bfbd672040769f5.jpg",
    name: "Modern Round Optical Frame",
    blurb: "Lightweight round acetate frame with slim keyhole bridge and balanced fit.",
    price: 82.0,
    originalPrice: null,
  },
  {
    key: "premium-wayfarer",
    image: "/others/146c86a67aec1b902ab4ecef836dfb04.jpg",
    name: "Premium Wayfarer Sunglasses",
    blurb: "Classic trapezoidal sunglasses in glossy acetate with dark tinted lenses.",
    price: 88.0,
    originalPrice: 104.0,
  },
  {
    key: "minimalist-transparent",
    image: "/others/9e63a89253fd2a7372e9e4732a586374.jpg",
    name: "Minimalist Transparent Frame",
    blurb: "Crystal-clear optical frame shaped with soft edges for an understated look.",
    price: 74.0,
    originalPrice: null,
  },
];

export const testimonials: TestimonialItem[] = [
  {
    text: "Real People Real Vibes Every Pair You See Here Has Already Hit The Streets And The Reviews Say It All Check Out What Our Crew Thinks About Their New Frames.",
    name: "Bruce Frappier",
    role: "Brand Manager",
    avatar: "/others/14411b388e42a556faf51faa50522971.jpg",
  },
  {
    text: "Every Frame Tells A Story Here's What Our Customers Have To Say About The Comfort, Fit, And Feel That Make Our Eyewear Their Everyday Choice Just Honest Feedback From.",
    name: "Dorene Belair",
    role: "CEO Of Company",
    avatar: "/others/669c6ab97e3cd98666f855a198ec26d1.jpg",
  },
  {
    text: "We Could Talk About Comfort And Style All Day, But Our Community Says It Better. Read The Real Stories From People Who Wear Our Frames Every Day.",
    name: "Bruce Frappier",
    role: "Brand Manager",
    avatar: "/others/7d04b9d6bb5a78082b38a6fa7ee18766.jpg",
  },
];

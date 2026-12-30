import { NextResponse } from "next/server";
import { readDb } from "@/lib/admin/db";

export const dynamic = "force-dynamic";

export async function GET() {
  const db = await readDb();
  const activeProducts = db.products
    .filter((p) => p.status === "active")
    .map((p) => ({
      id: p.id,
      image: p.image,
      images: p.images,
      name: p.name,
      category: p.category,
      price: p.price,
      originalPrice: p.originalPrice,
      rating: p.rating,
      reviews: p.reviews,
      sizes: p.sizes,
      defaultSize: p.defaultSize,
      colors: p.colors,
      description: p.description,
      frameShape: p.frameShape || undefined,
      frameMaterial: p.frameMaterial || undefined,
      badge: p.badge || undefined,
      filterTags: p.filterTags,
      collectionSlugs: p.collectionSlugs,
      imageStyle: p.imageStyle,
      stock: p.stock,
      featured: p.featured,
    }));

  const activeCategories = db.categories
    .filter((c) => c.status === "active")
    .map((c) => ({
      id: c.id,
      name: c.name,
      slug: c.slug,
      description: c.description,
      image: c.image,
    }));

  return NextResponse.json({
    products: activeProducts,
    categories: activeCategories,
    categoryTabs: ["All Eyewear", ...activeCategories.map((c) => c.name)],
  });
}

import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, appendNotification, mutateDb, readDb } from "@/lib/admin/db";
import { isSafeImageUrl } from "@/lib/admin/utils";
import type { ProductColorRecord } from "@/lib/admin/types";

function parseColors(raw: unknown): ProductColorRecord[] {
  if (!Array.isArray(raw)) {
    return [{ name: "Matte Black", hex: "#111111" }];
  }
  const cleaned = raw
    .map((item) => {
      if (!item || typeof item !== "object") return null;
      const name = String((item as { name?: unknown }).name ?? "").trim();
      const hex = String((item as { hex?: unknown }).hex ?? "").trim();
      if (!name || !/^#[0-9a-fA-F]{3,8}$/.test(hex)) return null;
      return { name, hex };
    })
    .filter((c): c is ProductColorRecord => Boolean(c));
  return cleaned.length > 0 ? cleaned : [{ name: "Matte Black", hex: "#111111" }];
}

function parseSizes(raw: unknown): string[] {
  if (!Array.isArray(raw)) return ["48", "50", "52", "54", "56"];
  const cleaned = raw
    .map((s) => String(s ?? "").trim())
    .filter(Boolean);
  return cleaned.length > 0 ? cleaned : ["52"];
}

export async function GET(request: Request) {
  const auth = await requireAdminApi("products.view");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const category = (url.searchParams.get("category") ?? "").trim();
  const status = url.searchParams.get("status") ?? "all";
  const featured = url.searchParams.get("featured") ?? "all";
  const stock = url.searchParams.get("stock") ?? "all";

  const db = await readDb();
  let items = [...db.products];

  if (q) {
    items = items.filter((p) => {
      const text = [
        p.name,
        p.category,
        p.description,
        p.frameShape,
        p.frameMaterial,
        p.badge,
      ]
        .join(" ")
        .toLowerCase();
      return text.includes(q);
    });
  }

  if (category && category !== "all") {
    items = items.filter(
      (p) => p.category === category || p.filterTags.includes(category)
    );
  }

  if (status === "active" || status === "inactive") {
    items = items.filter((p) => p.status === status);
  }

  if (featured === "true") items = items.filter((p) => p.featured);
  if (featured === "false") items = items.filter((p) => !p.featured);

  if (stock === "low") {
    items = items.filter((p) => p.stock > 0 && p.stock <= p.lowStockThreshold);
  } else if (stock === "out") {
    items = items.filter((p) => p.stock <= 0);
  }

  items.sort((a, b) => b.id - a.id);

  return NextResponse.json({
    products: items,
    categories: db.categories.map((c) => ({ id: c.id, name: c.name, slug: c.slug, status: c.status })),
  });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("products.add");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    const name = String(body.name ?? "").trim();
    const category = String(body.category ?? "").trim();
    const description = String(body.description ?? "").trim();
    const price = Number(body.price);
    const originalPriceRaw = body.originalPrice;
    const originalPrice =
      originalPriceRaw === null || originalPriceRaw === undefined || originalPriceRaw === ""
        ? null
        : Number(originalPriceRaw);
    const stock = Math.max(0, Math.floor(Number(body.stock ?? 0)));
    const lowStockThreshold = Math.max(
      0,
      Math.floor(Number(body.lowStockThreshold ?? 8))
    );
    const image = String(body.image ?? "").trim();
    const rawImages = Array.isArray(body.images) ? body.images : [];
    const images = rawImages
      .map((u) => String(u ?? "").trim())
      .filter((u) => u && isSafeImageUrl(u));
    const primaryImage = isSafeImageUrl(image) ? image : images[0] || "";
    const finalImages = primaryImage
      ? Array.from(new Set([primaryImage, ...images]))
      : [];

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Product name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!category) {
      return NextResponse.json(
        { error: "Please select a category." },
        { status: 400 }
      );
    }
    if (!Number.isFinite(price) || price <= 0) {
      return NextResponse.json(
        { error: "Selling price must be greater than zero." },
        { status: 400 }
      );
    }
    if (originalPrice !== null && (!Number.isFinite(originalPrice) || originalPrice < 0)) {
      return NextResponse.json(
        { error: "Original price must be a valid number." },
        { status: 400 }
      );
    }
    if (!primaryImage) {
      return NextResponse.json(
        { error: "Please upload or provide at least one valid product image." },
        { status: 400 }
      );
    }

    const sizes = parseSizes(body.sizes);
    const defaultSizeRaw = String(body.defaultSize ?? "").trim();
    const defaultSize = sizes.includes(defaultSizeRaw) ? defaultSizeRaw : sizes[0];
    const colors = parseColors(body.colors);
    const frameShape = String(body.frameShape ?? "").trim();
    const frameMaterial = String(body.frameMaterial ?? "").trim();
    const badge = String(body.badge ?? "").trim();
    const imageStyle = body.imageStyle === "contain" ? "contain" : "cover";
    const status = body.status === "inactive" ? "inactive" : "active";
    const featured = Boolean(body.featured);

    const extraTags = Array.isArray(body.filterTags)
      ? body.filterTags.map((t) => String(t ?? "").trim()).filter(Boolean)
      : [];
    const filterTags = Array.from(new Set(["All Eyewear", category, ...extraTags]));

    const collectionSlugs = Array.isArray(body.collectionSlugs)
      ? body.collectionSlugs.map((s) => String(s ?? "").trim()).filter(Boolean)
      : [];

    const created = await mutateDb((db) => {
      const nextId =
        db.products.reduce((max, p) => (p.id > max ? p.id : max), 0) + 1;
      const now = new Date().toISOString();

      const record = {
        id: nextId,
        name,
        category,
        description,
        price: Number(price.toFixed(2)),
        originalPrice:
          originalPrice !== null ? Number(originalPrice.toFixed(2)) : null,
        stock,
        lowStockThreshold,
        image: primaryImage,
        images: finalImages,
        rating: 4.5,
        reviews: 0,
        sizes,
        defaultSize,
        colors,
        frameShape,
        frameMaterial,
        badge,
        filterTags,
        collectionSlugs,
        imageStyle: imageStyle as "contain" | "cover",
        status: status as "active" | "inactive",
        featured,
        createdAt: now,
        updatedAt: now,
      };

      db.products.push(record);

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "create",
        entityType: "product",
        entityId: String(record.id),
        summary: `Added product "${record.name}" ($${record.price.toFixed(2)}).`,
      });

      if (record.stock <= record.lowStockThreshold) {
        appendNotification(db, {
          title: "Low stock alert",
          message: `"${record.name}" has only ${record.stock} unit(s) in stock.`,
          type: "stock",
          href: "/admin/products",
        });
      }

      return record;
    });

    return NextResponse.json({ product: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create product." },
      { status: 500 }
    );
  }
}

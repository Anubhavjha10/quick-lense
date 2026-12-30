import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, appendNotification, mutateDb, readDb } from "@/lib/admin/db";
import { isSafeImageUrl } from "@/lib/admin/utils";
import type { ProductColorRecord } from "@/lib/admin/types";

interface RouteContext {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("products.view");
  if (!auth.ok) return auth.response;

  const id = Number(params.id);
  const db = await readDb();
  const product = db.products.find((p) => p.id === id);
  if (!product) {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }
  return NextResponse.json({ product });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("products.edit");
  if (!auth.ok) return auth.response;

  const id = Number(params.id);
  if (!Number.isFinite(id)) {
    return NextResponse.json({ error: "Invalid product ID." }, { status: 400 });
  }

  try {
    const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;

    const result = await mutateDb((db) => {
      const target = db.products.find((p) => p.id === id);
      if (!target) return "NOT_FOUND" as const;

      if (typeof body.name === "string") {
        const nextName = body.name.trim();
        if (nextName.length < 2) return "INVALID_NAME" as const;
        target.name = nextName;
      }

      if (typeof body.category === "string" && body.category.trim()) {
        target.category = body.category.trim();
      }

      if (typeof body.description === "string") {
        target.description = body.description.trim();
      }

      if (body.price !== undefined) {
        const nextPrice = Number(body.price);
        if (!Number.isFinite(nextPrice) || nextPrice <= 0) {
          return "INVALID_PRICE" as const;
        }
        target.price = Number(nextPrice.toFixed(2));
      }

      if (body.originalPrice !== undefined) {
        if (body.originalPrice === null || body.originalPrice === "") {
          target.originalPrice = null;
        } else {
          const nextOrig = Number(body.originalPrice);
          if (!Number.isFinite(nextOrig) || nextOrig < 0) {
            return "INVALID_PRICE" as const;
          }
          target.originalPrice = Number(nextOrig.toFixed(2));
        }
      }

      if (body.stock !== undefined) {
        const nextStock = Math.max(0, Math.floor(Number(body.stock)));
        target.stock = Number.isFinite(nextStock) ? nextStock : target.stock;
      }

      if (body.lowStockThreshold !== undefined) {
        const nextThreshold = Math.max(0, Math.floor(Number(body.lowStockThreshold)));
        target.lowStockThreshold = Number.isFinite(nextThreshold)
          ? nextThreshold
          : target.lowStockThreshold;
      }

      if (Array.isArray(body.images)) {
        const clean = body.images
          .map((u) => String(u ?? "").trim())
          .filter((u) => u && isSafeImageUrl(u));
        if (clean.length > 0) {
          target.images = Array.from(new Set(clean));
          target.image = target.images[0];
        }
      }

      if (typeof body.image === "string" && body.image.trim()) {
        const nextImg = body.image.trim();
        if (!isSafeImageUrl(nextImg)) return "INVALID_IMAGE" as const;
        target.image = nextImg;
        target.images = Array.from(new Set([nextImg, ...target.images]));
      }

      if (Array.isArray(body.sizes)) {
        const nextSizes = body.sizes
          .map((s) => String(s ?? "").trim())
          .filter(Boolean);
        if (nextSizes.length > 0) {
          target.sizes = nextSizes;
          if (!nextSizes.includes(target.defaultSize)) {
            target.defaultSize = nextSizes[0];
          }
        }
      }

      if (typeof body.defaultSize === "string" && body.defaultSize.trim()) {
        target.defaultSize = body.defaultSize.trim();
      }

      if (Array.isArray(body.colors)) {
        const nextColors: ProductColorRecord[] = body.colors
          .map((item) => {
            if (!item || typeof item !== "object") return null;
            const name = String((item as { name?: unknown }).name ?? "").trim();
            const hex = String((item as { hex?: unknown }).hex ?? "").trim();
            if (!name || !/^#[0-9a-fA-F]{3,8}$/.test(hex)) return null;
            return { name, hex };
          })
          .filter((c): c is ProductColorRecord => Boolean(c));
        if (nextColors.length > 0) target.colors = nextColors;
      }

      if (typeof body.frameShape === "string") {
        target.frameShape = body.frameShape.trim();
      }
      if (typeof body.frameMaterial === "string") {
        target.frameMaterial = body.frameMaterial.trim();
      }
      if (typeof body.badge === "string") {
        target.badge = body.badge.trim();
      }
      if (body.imageStyle === "contain" || body.imageStyle === "cover") {
        target.imageStyle = body.imageStyle;
      }
      if (body.status === "active" || body.status === "inactive") {
        target.status = body.status;
      }
      if (typeof body.featured === "boolean") {
        target.featured = body.featured;
      }
      if (Array.isArray(body.filterTags)) {
        const tags = body.filterTags
          .map((t) => String(t ?? "").trim())
          .filter(Boolean);
        target.filterTags = Array.from(
          new Set(["All Eyewear", target.category, ...tags])
        );
      } else {
        target.filterTags = Array.from(
          new Set(["All Eyewear", target.category, ...target.filterTags])
        );
      }
      if (Array.isArray(body.collectionSlugs)) {
        target.collectionSlugs = body.collectionSlugs
          .map((s) => String(s ?? "").trim())
          .filter(Boolean);
      }

      target.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "update",
        entityType: "product",
        entityId: String(target.id),
        summary: `Updated product "${target.name}".`,
      });

      if (target.stock <= target.lowStockThreshold) {
        appendNotification(db, {
          title: "Low stock alert",
          message: `"${target.name}" has ${target.stock} unit(s) remaining.`,
          type: "stock",
          href: "/admin/products",
        });
      }

      return target;
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json({ error: "Product not found." }, { status: 404 });
    }
    if (result === "INVALID_NAME") {
      return NextResponse.json(
        { error: "Product name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (result === "INVALID_PRICE") {
      return NextResponse.json(
        { error: "Please provide valid pricing values." },
        { status: 400 }
      );
    }
    if (result === "INVALID_IMAGE") {
      return NextResponse.json(
        { error: "Invalid product image URL." },
        { status: 400 }
      );
    }

    return NextResponse.json({ product: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to update product." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("products.delete");
  if (!auth.ok) return auth.response;

  const id = Number(params.id);
  const result = await mutateDb((db) => {
    const idx = db.products.findIndex((p) => p.id === id);
    if (idx === -1) return "NOT_FOUND" as const;

    const removed = db.products[idx];
    db.products.splice(idx, 1);

    appendActivity(db, {
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: "delete",
      entityType: "product",
      entityId: String(removed.id),
      summary: `Deleted product "${removed.name}".`,
    });

    return removed;
  });

  if (result === "NOT_FOUND") {
    return NextResponse.json({ error: "Product not found." }, { status: 404 });
  }

  return NextResponse.json({ ok: true, removed: result });
}

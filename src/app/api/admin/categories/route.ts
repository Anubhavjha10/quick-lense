import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb, slugify } from "@/lib/admin/db";
import { generateId } from "@/lib/admin/crypto";
import { isSafeImageUrl } from "@/lib/admin/utils";

export async function GET(request: Request) {
  const auth = await requireAdminApi("categories.view");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const status = url.searchParams.get("status") ?? "all";

  const db = await readDb();

  const productCounts = new Map<string, number>();
  for (const product of db.products) {
    productCounts.set(product.category, (productCounts.get(product.category) ?? 0) + 1);
    for (const tag of product.filterTags) {
      if (tag !== product.category && tag !== "All Eyewear") {
        productCounts.set(tag, (productCounts.get(tag) ?? 0) + 1);
      }
    }
  }

  let items = db.categories.map((cat) => ({
    ...cat,
    productCount: productCounts.get(cat.name) ?? 0,
  }));

  if (status === "active" || status === "inactive") {
    items = items.filter((c) => c.status === status);
  }

  if (q) {
    items = items.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.description.toLowerCase().includes(q) ||
        c.slug.toLowerCase().includes(q)
    );
  }

  return NextResponse.json({ categories: items });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("categories.add");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      description?: string;
      image?: string;
      status?: "active" | "inactive";
    };

    const name = String(body.name ?? "").trim();
    const description = String(body.description ?? "").trim();
    const image = String(body.image ?? "").trim();
    const status: "active" | "inactive" =
      body.status === "inactive" ? "inactive" : "active";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Category name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (image && !isSafeImageUrl(image)) {
      return NextResponse.json(
        { error: "Please provide a valid category image URL." },
        { status: 400 }
      );
    }

    const slug = slugify(name);
    if (!slug) {
      return NextResponse.json(
        { error: "Category name must contain valid characters." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      const exists = db.categories.some(
        (c) =>
          c.name.toLowerCase() === name.toLowerCase() || c.slug === slug
      );
      if (exists) {
        return "DUPLICATE" as const;
      }

      const now = new Date().toISOString();
      const record = {
        id: generateId("cat"),
        name,
        slug,
        description,
        image: image || "/others/14411b388e42a556faf51faa50522971.jpg",
        status,
        isCollectionTab: true,
        createdAt: now,
        updatedAt: now,
      };
      db.categories.push(record);

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "create",
        entityType: "category",
        entityId: record.id,
        summary: `Added category "${record.name}".`,
      });

      return record;
    });

    if (result === "DUPLICATE") {
      return NextResponse.json(
        { error: "A category with this name already exists." },
        { status: 409 }
      );
    }

    return NextResponse.json({ category: result }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create category." },
      { status: 500 }
    );
  }
}

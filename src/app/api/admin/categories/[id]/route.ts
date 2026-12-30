import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb, slugify } from "@/lib/admin/db";
import { isSafeImageUrl } from "@/lib/admin/utils";

interface RouteContext {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("categories.view");
  if (!auth.ok) return auth.response;

  const db = await readDb();
  const category = db.categories.find((c) => c.id === params.id);
  if (!category) {
    return NextResponse.json({ error: "Category not found." }, { status: 404 });
  }
  return NextResponse.json({ category });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("categories.edit");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      description?: string;
      image?: string;
      status?: "active" | "inactive";
    };

    const result = await mutateDb((db) => {
      const target = db.categories.find((c) => c.id === params.id);
      if (!target) return "NOT_FOUND" as const;

      const previousName = target.name;

      if (typeof body.name === "string") {
        const nextName = body.name.trim();
        if (nextName.length < 2) return "INVALID_NAME" as const;
        const nextSlug = slugify(nextName);
        const duplicate = db.categories.some(
          (c) =>
            c.id !== target.id &&
            (c.name.toLowerCase() === nextName.toLowerCase() || c.slug === nextSlug)
        );
        if (duplicate) return "DUPLICATE" as const;
        target.name = nextName;
        target.slug = nextSlug;

        // Keep product category labels synchronized
        if (previousName !== nextName) {
          for (const product of db.products) {
            if (product.category === previousName) {
              product.category = nextName;
            }
            product.filterTags = product.filterTags.map((tag) =>
              tag === previousName ? nextName : tag
            );
          }
        }
      }

      if (typeof body.description === "string") {
        target.description = body.description.trim();
      }

      if (typeof body.image === "string") {
        const img = body.image.trim();
        if (img && !isSafeImageUrl(img)) return "INVALID_IMAGE" as const;
        if (img) target.image = img;
      }

      if (body.status === "active" || body.status === "inactive") {
        target.status = body.status;
      }

      target.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "update",
        entityType: "category",
        entityId: target.id,
        summary: `Updated category "${target.name}".`,
      });

      return target;
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }
    if (result === "INVALID_NAME") {
      return NextResponse.json(
        { error: "Category name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (result === "DUPLICATE") {
      return NextResponse.json(
        { error: "Another category already uses this name." },
        { status: 409 }
      );
    }
    if (result === "INVALID_IMAGE") {
      return NextResponse.json(
        { error: "Invalid category image URL." },
        { status: 400 }
      );
    }

    return NextResponse.json({ category: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to update category." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("categories.delete");
  if (!auth.ok) return auth.response;

  try {
    const result = await mutateDb((db) => {
      const idx = db.categories.findIndex((c) => c.id === params.id);
      if (idx === -1) return "NOT_FOUND" as const;

      const removed = db.categories[idx];
      db.categories.splice(idx, 1);

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "delete",
        entityType: "category",
        entityId: removed.id,
        summary: `Deleted category "${removed.name}".`,
      });

      return removed;
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json({ error: "Category not found." }, { status: 404 });
    }

    return NextResponse.json({ ok: true, removed: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to delete category." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb } from "@/lib/admin/db";

interface RouteContext {
  params: { id: string };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("delivery.view");
  if (!auth.ok) return auth.response;

  const db = await readDb();
  const partner = db.deliveryPartners.find((p) => p.id === params.id);
  if (!partner) {
    return NextResponse.json(
      { error: "Delivery partner not found." },
      { status: 404 }
    );
  }
  const assignedOrders = db.orders.filter(
    (o) => o.deliveryPartnerId === partner.id
  );
  return NextResponse.json({ partner, assignedOrders });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("delivery.edit");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      phone?: string;
      email?: string;
      address?: string;
      vehicleInfo?: string;
      availability?: "available" | "busy" | "offline";
      status?: "active" | "inactive";
    };

    const result = await mutateDb((db) => {
      const target = db.deliveryPartners.find((p) => p.id === params.id);
      if (!target) return "NOT_FOUND" as const;

      if (typeof body.name === "string") {
        const nextName = body.name.trim();
        if (nextName.length < 2) return "INVALID_NAME" as const;
        target.name = nextName;
      }
      if (typeof body.phone === "string") {
        const nextPhone = body.phone.trim();
        if (nextPhone.length < 7) return "INVALID_PHONE" as const;
        target.phone = nextPhone;
      }
      if (typeof body.email === "string") {
        const nextEmail = body.email.trim();
        if (nextEmail && !EMAIL_REGEX.test(nextEmail)) {
          return "INVALID_EMAIL" as const;
        }
        target.email = nextEmail;
      }
      if (typeof body.address === "string") {
        target.address = body.address.trim();
      }
      if (typeof body.vehicleInfo === "string") {
        target.vehicleInfo = body.vehicleInfo.trim();
      }
      if (
        body.availability === "available" ||
        body.availability === "busy" ||
        body.availability === "offline"
      ) {
        target.availability = body.availability;
      }
      if (body.status === "active" || body.status === "inactive") {
        target.status = body.status;
      }

      target.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "update",
        entityType: "delivery",
        entityId: target.id,
        summary: `Updated delivery partner "${target.name}".`,
      });

      return target;
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json(
        { error: "Delivery partner not found." },
        { status: 404 }
      );
    }
    if (result === "INVALID_NAME") {
      return NextResponse.json(
        { error: "Partner name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (result === "INVALID_PHONE") {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400 }
      );
    }
    if (result === "INVALID_EMAIL") {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    return NextResponse.json({ partner: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to update delivery partner." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("delivery.delete");
  if (!auth.ok) return auth.response;

  const result = await mutateDb((db) => {
    const idx = db.deliveryPartners.findIndex((p) => p.id === params.id);
    if (idx === -1) return "NOT_FOUND" as const;

    const removed = db.deliveryPartners[idx];
    db.deliveryPartners.splice(idx, 1);

    // Unassign partner from active orders safely
    for (const order of db.orders) {
      if (order.deliveryPartnerId === removed.id) {
        order.deliveryPartnerId = null;
        order.updatedAt = new Date().toISOString();
      }
    }

    appendActivity(db, {
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: "delete",
      entityType: "delivery",
      entityId: removed.id,
      summary: `Deleted delivery partner "${removed.name}".`,
    });

    return removed;
  });

  if (result === "NOT_FOUND") {
    return NextResponse.json(
      { error: "Delivery partner not found." },
      { status: 404 }
    );
  }

  return NextResponse.json({ ok: true, removed: result });
}

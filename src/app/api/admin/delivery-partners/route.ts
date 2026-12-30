import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb } from "@/lib/admin/db";
import { generateId } from "@/lib/admin/crypto";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(request: Request) {
  const auth = await requireAdminApi("delivery.view");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const status = url.searchParams.get("status") ?? "all";
  const availability = url.searchParams.get("availability") ?? "all";

  const db = await readDb();

  let partners = db.deliveryPartners.map((partner) => {
    const assignedOrders = db.orders
      .filter((o) => o.deliveryPartnerId === partner.id)
      .sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
      );
    const activeCount = assignedOrders.filter(
      (o) => o.orderStatus !== "Delivered" && o.orderStatus !== "Cancelled"
    ).length;
    const deliveredCount = assignedOrders.filter(
      (o) => o.orderStatus === "Delivered"
    ).length;

    return {
      ...partner,
      assignedCount: assignedOrders.length,
      activeCount,
      deliveredCount,
      assignedOrders,
    };
  });

  if (status === "active" || status === "inactive") {
    partners = partners.filter((p) => p.status === status);
  }
  if (
    availability === "available" ||
    availability === "busy" ||
    availability === "offline"
  ) {
    partners = partners.filter((p) => p.availability === availability);
  }
  if (q) {
    partners = partners.filter((p) => {
      const text = [p.name, p.phone, p.email, p.address, p.vehicleInfo]
        .join(" ")
        .toLowerCase();
      return text.includes(q);
    });
  }

  const unassignedOrders = db.orders
    .filter(
      (o) =>
        !o.deliveryPartnerId &&
        o.orderStatus !== "Delivered" &&
        o.orderStatus !== "Cancelled"
    )
    .sort(
      (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
    );

  return NextResponse.json({ partners, unassignedOrders });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("delivery.add");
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

    const name = String(body.name ?? "").trim();
    const phone = String(body.phone ?? "").trim();
    const email = String(body.email ?? "").trim();
    const address = String(body.address ?? "").trim();
    const vehicleInfo = String(body.vehicleInfo ?? "").trim();
    const availability =
      body.availability === "busy" || body.availability === "offline"
        ? body.availability
        : "available";
    const status = body.status === "inactive" ? "inactive" : "active";

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Partner name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (!phone || phone.length < 7) {
      return NextResponse.json(
        { error: "Please provide a valid phone number." },
        { status: 400 }
      );
    }
    if (email && !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    const created = await mutateDb((db) => {
      const now = new Date().toISOString();
      const record = {
        id: generateId("dp"),
        name,
        phone,
        email,
        address,
        vehicleInfo,
        availability: availability as "available" | "busy" | "offline",
        status: status as "active" | "inactive",
        createdAt: now,
        updatedAt: now,
      };
      db.deliveryPartners.push(record);

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "create",
        entityType: "delivery",
        entityId: record.id,
        summary: `Added delivery partner "${record.name}".`,
      });

      return record;
    });

    return NextResponse.json({ partner: created }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to add delivery partner." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, appendNotification, mutateDb, readDb } from "@/lib/admin/db";
import { ORDER_STATUSES, type OrderStatus } from "@/lib/admin/types";

interface RouteContext {
  params: { id: string };
}

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("orders.view");
  if (!auth.ok) return auth.response;

  const db = await readDb();
  const order = db.orders.find((o) => o.id === params.id);
  if (!order) {
    return NextResponse.json({ error: "Order not found." }, { status: 404 });
  }

  const deliveryPartner = order.deliveryPartnerId
    ? db.deliveryPartners.find((p) => p.id === order.deliveryPartnerId) ?? null
    : null;
  const payment = db.payments.find((p) => p.orderId === order.id) ?? null;

  return NextResponse.json({
    order: { ...order, deliveryPartner, payment },
    currency: db.settings.currency,
  });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("orders.edit");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      orderStatus?: OrderStatus;
      deliveryPartnerId?: string | null;
      deliveryNotes?: string;
      note?: string;
    };

    const result = await mutateDb((db) => {
      const order = db.orders.find((o) => o.id === params.id);
      if (!order) return "NOT_FOUND" as const;

      const now = new Date().toISOString();
      const changes: string[] = [];

      if (body.orderStatus !== undefined) {
        if (!ORDER_STATUSES.includes(body.orderStatus)) {
          return "INVALID_STATUS" as const;
        }
        if (order.orderStatus !== body.orderStatus) {
          order.orderStatus = body.orderStatus;
          order.history.push({
            status: body.orderStatus,
            note:
              String(body.note ?? "").trim() ||
              `Order status updated to ${body.orderStatus}.`,
            changedBy: auth.user.name,
            timestamp: now,
          });
          changes.push(`status -> ${body.orderStatus}`);
        }
      }

      if (body.deliveryPartnerId !== undefined) {
        if (body.deliveryPartnerId === null || body.deliveryPartnerId === "") {
          if (order.deliveryPartnerId !== null) {
            order.deliveryPartnerId = null;
            changes.push("unassigned delivery partner");
          }
        } else {
          const partner = db.deliveryPartners.find(
            (p) => p.id === body.deliveryPartnerId
          );
          if (!partner) return "PARTNER_NOT_FOUND" as const;
          if (partner.status !== "active") return "PARTNER_INACTIVE" as const;

          if (order.deliveryPartnerId !== partner.id) {
            order.deliveryPartnerId = partner.id;
            order.history.push({
              status: order.orderStatus,
              note: `Assigned to delivery partner ${partner.name}.`,
              changedBy: auth.user.name,
              timestamp: now,
            });
            changes.push(`assigned to ${partner.name}`);
          }
        }
      }

      if (typeof body.deliveryNotes === "string") {
        order.deliveryNotes = body.deliveryNotes.trim();
      }

      order.updatedAt = now;

      if (changes.length > 0) {
        appendActivity(db, {
          actorId: auth.user.id,
          actorName: auth.user.name,
          action: "update",
          entityType: "order",
          entityId: order.id,
          summary: `Order ${order.orderNumber}: ${changes.join(", ")}.`,
        });

        appendNotification(db, {
          title: `Order ${order.orderNumber} updated`,
          message: changes.join(" · "),
          type: "order",
          href: "/admin/orders",
        });
      }

      const deliveryPartner = order.deliveryPartnerId
        ? db.deliveryPartners.find((p) => p.id === order.deliveryPartnerId) ?? null
        : null;

      return { ...order, deliveryPartner };
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json({ error: "Order not found." }, { status: 404 });
    }
    if (result === "INVALID_STATUS") {
      return NextResponse.json({ error: "Invalid order status." }, { status: 400 });
    }
    if (result === "PARTNER_NOT_FOUND") {
      return NextResponse.json(
        { error: "Selected delivery partner does not exist." },
        { status: 404 }
      );
    }
    if (result === "PARTNER_INACTIVE") {
      return NextResponse.json(
        { error: "Cannot assign an order to an inactive delivery partner." },
        { status: 400 }
      );
    }

    return NextResponse.json({ order: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to update order." },
      { status: 500 }
    );
  }
}

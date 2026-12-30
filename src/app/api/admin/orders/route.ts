import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { readDb } from "@/lib/admin/db";

export async function GET(request: Request) {
  const auth = await requireAdminApi("orders.view");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const status = url.searchParams.get("status") ?? "all";
  const paymentStatus = url.searchParams.get("paymentStatus") ?? "all";
  const dateFrom = url.searchParams.get("dateFrom") ?? "";
  const dateTo = url.searchParams.get("dateTo") ?? "";

  const db = await readDb();
  const partnerMap = new Map(db.deliveryPartners.map((p) => [p.id, p]));

  let orders = db.orders.map((o) => ({
    ...o,
    deliveryPartner: o.deliveryPartnerId
      ? partnerMap.get(o.deliveryPartnerId) ?? null
      : null,
  }));

  if (status && status !== "all") {
    orders = orders.filter((o) => o.orderStatus === status);
  }

  if (paymentStatus && paymentStatus !== "all") {
    orders = orders.filter((o) => o.paymentStatus === paymentStatus);
  }

  if (dateFrom) {
    const fromTime = new Date(dateFrom).setHours(0, 0, 0, 0);
    if (Number.isFinite(fromTime)) {
      orders = orders.filter((o) => new Date(o.createdAt).getTime() >= fromTime);
    }
  }

  if (dateTo) {
    const toTime = new Date(dateTo).setHours(23, 59, 59, 999);
    if (Number.isFinite(toTime)) {
      orders = orders.filter((o) => new Date(o.createdAt).getTime() <= toTime);
    }
  }

  if (q) {
    orders = orders.filter((o) => {
      const text = [
        o.orderNumber,
        o.customerName,
        o.customerEmail,
        o.customerPhone,
        o.shippingAddress,
        ...o.items.map((i) => i.name),
      ]
        .join(" ")
        .toLowerCase();
      return text.includes(q);
    });
  }

  orders.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return NextResponse.json({
    orders,
    deliveryPartners: db.deliveryPartners.filter((p) => p.status === "active"),
    currency: db.settings.currency,
  });
}

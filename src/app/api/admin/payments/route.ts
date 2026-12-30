import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { readDb } from "@/lib/admin/db";

export async function GET(request: Request) {
  const auth = await requireAdminApi("payments.view");
  if (!auth.ok) return auth.response;

  const url = new URL(request.url);
  const q = (url.searchParams.get("q") ?? "").trim().toLowerCase();
  const status = url.searchParams.get("status") ?? "all";
  const dateFrom = url.searchParams.get("dateFrom") ?? "";
  const dateTo = url.searchParams.get("dateTo") ?? "";

  const db = await readDb();

  const summary = {
    totalRevenue: db.payments
      .filter((p) => p.status === "Successful")
      .reduce((sum, p) => sum + p.amount, 0),
    successfulCount: db.payments.filter((p) => p.status === "Successful").length,
    successfulAmount: db.payments
      .filter((p) => p.status === "Successful")
      .reduce((sum, p) => sum + p.amount, 0),
    pendingCount: db.payments.filter((p) => p.status === "Pending").length,
    pendingAmount: db.payments
      .filter((p) => p.status === "Pending")
      .reduce((sum, p) => sum + p.amount, 0),
    failedCount: db.payments.filter((p) => p.status === "Failed").length,
    failedAmount: db.payments
      .filter((p) => p.status === "Failed")
      .reduce((sum, p) => sum + p.amount, 0),
    refundedCount: db.payments.filter((p) => p.status === "Refunded").length,
    refundedAmount: db.payments
      .filter((p) => p.status === "Refunded")
      .reduce((sum, p) => sum + p.amount, 0),
  };

  let payments = [...db.payments];

  if (status && status !== "all") {
    payments = payments.filter((p) => p.status === status);
  }
  if (dateFrom) {
    const fromTime = new Date(dateFrom).setHours(0, 0, 0, 0);
    if (Number.isFinite(fromTime)) {
      payments = payments.filter((p) => new Date(p.createdAt).getTime() >= fromTime);
    }
  }
  if (dateTo) {
    const toTime = new Date(dateTo).setHours(23, 59, 59, 999);
    if (Number.isFinite(toTime)) {
      payments = payments.filter((p) => new Date(p.createdAt).getTime() <= toTime);
    }
  }
  if (q) {
    payments = payments.filter((p) => {
      const text = [
        p.transactionId,
        p.orderNumber,
        p.customerName,
        p.customerEmail,
        p.paymentMethod,
        p.gatewayReference ?? "",
      ]
        .join(" ")
        .toLowerCase();
      return text.includes(q);
    });
  }

  payments.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
  );

  return NextResponse.json({
    payments,
    summary,
    currency: db.settings.currency,
    gatewayConfigured: false,
  });
}

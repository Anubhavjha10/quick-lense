import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb } from "@/lib/admin/db";
import { PAYMENT_STATUSES, type PaymentStatus } from "@/lib/admin/types";

interface RouteContext {
  params: { id: string };
}

export async function PATCH(request: Request, { params }: RouteContext) {
  // Only admins with orders.edit or subadmins.manage / super_admin may reconcile payments
  const auth = await requireAdminApi("payments.view");
  if (!auth.ok) return auth.response;

  const canReconcile =
    auth.user.role === "super_admin" || auth.user.permissions.includes("orders.edit");
  if (!canReconcile) {
    return NextResponse.json(
      { error: "You do not have permission to update payment records." },
      { status: 403 }
    );
  }

  try {
    const body = (await request.json().catch(() => ({}))) as {
      status?: PaymentStatus;
      gatewayReference?: string;
      refundReason?: string;
      notes?: string;
    };

    const result = await mutateDb((db) => {
      const payment = db.payments.find((p) => p.id === params.id);
      if (!payment) return "NOT_FOUND" as const;

      const now = new Date().toISOString();

      if (body.status !== undefined) {
        if (!PAYMENT_STATUSES.includes(body.status)) {
          return "INVALID_STATUS" as const;
        }
        payment.status = body.status;
        if (body.status === "Refunded") {
          payment.refundedAt = now;
          payment.refundReason = String(body.refundReason ?? "").trim();
        }
        if (body.status === "Successful") {
          // Recorded explicitly by authorized admin reconciliation (not frontend checkout)
          payment.verifiedByServer = true;
        }
        const linkedOrder = db.orders.find((o) => o.id === payment.orderId);
        if (linkedOrder) {
          linkedOrder.paymentStatus = body.status;
          linkedOrder.updatedAt = now;
        }
      }

      if (typeof body.gatewayReference === "string") {
        payment.gatewayReference = body.gatewayReference.trim() || null;
      }
      if (typeof body.notes === "string") {
        payment.notes = body.notes.trim();
      }
      payment.updatedAt = now;

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "reconcile",
        entityType: "payment",
        entityId: payment.id,
        summary: `Updated payment ${payment.transactionId} (${payment.orderNumber}) to ${payment.status}.`,
      });

      return payment;
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json({ error: "Payment record not found." }, { status: 404 });
    }
    if (result === "INVALID_STATUS") {
      return NextResponse.json({ error: "Invalid payment status." }, { status: 400 });
    }

    return NextResponse.json({ payment: result });
  } catch {
    return NextResponse.json(
      { error: "Failed to update payment." },
      { status: 500 }
    );
  }
}

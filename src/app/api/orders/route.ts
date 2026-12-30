import { NextResponse } from "next/server";
import { appendActivity, appendNotification, mutateDb } from "@/lib/admin/db";
import { generateId } from "@/lib/admin/crypto";
import type { OrderItemRecord } from "@/lib/admin/types";

interface IncomingOrderItem {
  productId: number;
  quantity: number;
  size?: string;
  colorName?: string;
  colorHex?: string;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      customerName?: string;
      customerEmail?: string;
      customerPhone?: string;
      shippingAddress?: string;
      paymentMethod?: string;
      items?: IncomingOrderItem[];
    };

    const customerName = String(body.customerName ?? "").trim();
    const customerEmail = String(body.customerEmail ?? "").trim();
    const customerPhone = String(body.customerPhone ?? "").trim();
    const shippingAddress = String(body.shippingAddress ?? "").trim();
    const paymentMethod = String(body.paymentMethod ?? "Cash on Delivery").trim();
    const rawItems = Array.isArray(body.items) ? body.items : [];

    if (!customerName || customerName.length < 2) {
      return NextResponse.json(
        { error: "Please enter your full name." },
        { status: 400 }
      );
    }
    if (!customerEmail || !EMAIL_REGEX.test(customerEmail)) {
      return NextResponse.json(
        { error: "Please enter a valid email address." },
        { status: 400 }
      );
    }
    if (!customerPhone || customerPhone.length < 7) {
      return NextResponse.json(
        { error: "Please enter a valid phone number." },
        { status: 400 }
      );
    }
    if (!shippingAddress || shippingAddress.length < 6) {
      return NextResponse.json(
        { error: "Please enter your shipping address." },
        { status: 400 }
      );
    }
    if (rawItems.length === 0) {
      return NextResponse.json(
        { error: "Your bag is empty." },
        { status: 400 }
      );
    }

    const result = await mutateDb((db) => {
      // Re-compute prices and verify stock strictly on the server
      const orderItems: OrderItemRecord[] = [];
      let subtotal = 0;

      for (const incoming of rawItems) {
        const qty = Math.floor(Number(incoming.quantity));
        if (!Number.isFinite(qty) || qty <= 0) continue;

        const product = db.products.find(
          (p) => p.id === Number(incoming.productId) && p.status === "active"
        );
        if (!product) {
          return { error: `A product in your bag is no longer available.` } as const;
        }
        if (product.stock < qty) {
          return {
            error: `Insufficient stock for "${product.name}". Available: ${product.stock}.`,
          } as const;
        }

        const lineTotal = product.price * qty;
        subtotal += lineTotal;

        orderItems.push({
          productId: product.id,
          name: product.name,
          image: product.image,
          price: product.price,
          quantity: qty,
          size: String(incoming.size ?? product.defaultSize),
          colorName: String(incoming.colorName ?? product.colors[0]?.name ?? "Standard"),
          colorHex: String(incoming.colorHex ?? product.colors[0]?.hex ?? "#111111"),
        });
      }

      if (orderItems.length === 0) {
        return { error: "No valid order items provided." } as const;
      }

      // Decrement inventory atomically
      for (const item of orderItems) {
        const product = db.products.find((p) => p.id === item.productId);
        if (product) {
          product.stock = Math.max(0, product.stock - item.quantity);
          if (product.stock <= product.lowStockThreshold) {
            appendNotification(db, {
              title: "Low stock alert",
              message: `"${product.name}" dropped to ${product.stock} unit(s) after an order.`,
              type: "stock",
              href: "/admin/products",
            });
          }
        }
      }

      const shippingFee =
        db.settings.freeShippingThreshold > 0 &&
        subtotal >= db.settings.freeShippingThreshold
          ? 0
          : db.settings.defaultShippingFee;
      const totalAmount = Number((subtotal + shippingFee).toFixed(2));
      const now = new Date().toISOString();
      const orderSeq = String(1001 + db.orders.length).padStart(4, "0");
      const orderId = generateId("ord");
      const orderNumber = `QL-${orderSeq}`;

      // NEVER trust frontend payment success — always record as Pending until verified by trusted gateway or authorized reconciliation
      const order = {
        id: orderId,
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        shippingAddress,
        items: orderItems,
        subtotal: Number(subtotal.toFixed(2)),
        shippingFee: Number(shippingFee.toFixed(2)),
        totalAmount,
        paymentMethod,
        paymentStatus: "Pending" as const,
        orderStatus: "Pending" as const,
        deliveryPartnerId: null,
        deliveryNotes: "",
        history: [
          {
            status: "Pending" as const,
            note: "Order placed through Quick Lense storefront.",
            changedBy: "Customer",
            timestamp: now,
          },
        ],
        createdAt: now,
        updatedAt: now,
      };
      db.orders.unshift(order);

      const payment = {
        id: generateId("pay"),
        transactionId: `TXN-${orderSeq}-${Date.now().toString().slice(-4)}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        customerName,
        customerEmail,
        paymentMethod,
        gatewayReference: null,
        amount: totalAmount,
        status: "Pending" as const,
        verifiedByServer: false,
        refundReason: "",
        refundedAt: null,
        notes: "Awaiting payment verification / settlement.",
        createdAt: now,
        updatedAt: now,
      };
      db.payments.unshift(payment);

      appendNotification(db, {
        title: `New order ${orderNumber}`,
        message: `${customerName} placed an order totaling $${totalAmount.toFixed(2)}.`,
        type: "order",
        href: "/admin/orders",
      });

      appendActivity(db, {
        actorId: "customer",
        actorName: customerName,
        action: "order_placed",
        entityType: "order",
        entityId: order.id,
        summary: `New order ${orderNumber} placed by ${customerName} ($${totalAmount.toFixed(2)}).`,
      });

      return { order, payment } as const;
    });

    if ("error" in result) {
      return NextResponse.json({ error: result.error }, { status: 400 });
    }

    return NextResponse.json(
      {
        orderNumber: result.order.orderNumber,
        totalAmount: result.order.totalAmount,
        paymentStatus: result.order.paymentStatus,
        orderStatus: result.order.orderStatus,
      },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Unable to place order right now." },
      { status: 500 }
    );
  }
}

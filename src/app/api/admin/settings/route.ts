import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb } from "@/lib/admin/db";

export async function GET() {
  const auth = await requireAdminApi("settings.access");
  if (!auth.ok) return auth.response;

  const db = await readDb();
  return NextResponse.json({ settings: db.settings });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi("settings.access");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as Partial<{
      storeName: string;
      supportEmail: string;
      supportPhone: string;
      currency: string;
      lowStockDefault: number;
      defaultShippingFee: number;
      freeShippingThreshold: number;
    }>;

    const settings = await mutateDb((db) => {
      if (typeof body.storeName === "string" && body.storeName.trim()) {
        db.settings.storeName = body.storeName.trim();
      }
      if (typeof body.supportEmail === "string") {
        db.settings.supportEmail = body.supportEmail.trim();
      }
      if (typeof body.supportPhone === "string") {
        db.settings.supportPhone = body.supportPhone.trim();
      }
      if (typeof body.currency === "string" && body.currency.trim()) {
        db.settings.currency = body.currency.trim().toUpperCase().slice(0, 6);
      }
      if (typeof body.lowStockDefault === "number" && Number.isFinite(body.lowStockDefault)) {
        db.settings.lowStockDefault = Math.max(0, Math.floor(body.lowStockDefault));
      }
      if (typeof body.defaultShippingFee === "number" && Number.isFinite(body.defaultShippingFee)) {
        db.settings.defaultShippingFee = Math.max(0, Number(body.defaultShippingFee.toFixed(2)));
      }
      if (
        typeof body.freeShippingThreshold === "number" &&
        Number.isFinite(body.freeShippingThreshold)
      ) {
        db.settings.freeShippingThreshold = Math.max(
          0,
          Number(body.freeShippingThreshold.toFixed(2))
        );
      }
      db.settings.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "settings_update",
        entityType: "settings",
        entityId: "store",
        summary: `${auth.user.name} updated store settings.`,
      });

      return db.settings;
    });

    return NextResponse.json({ settings });
  } catch {
    return NextResponse.json(
      { error: "Failed to save settings." },
      { status: 500 }
    );
  }
}

import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { mutateDb, readDb } from "@/lib/admin/db";

export async function GET() {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const db = await readDb();
  return NextResponse.json({
    notifications: db.notifications.slice(0, 30),
    unreadCount: db.notifications.filter((n) => !n.read).length,
  });
}

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  const body = (await request.json().catch(() => ({}))) as {
    id?: string;
    markAllRead?: boolean;
  };

  const unreadCount = await mutateDb((db) => {
    if (body.markAllRead) {
      db.notifications.forEach((n) => {
        n.read = true;
      });
    } else if (body.id) {
      const target = db.notifications.find((n) => n.id === body.id);
      if (target) target.read = true;
    }
    return db.notifications.filter((n) => !n.read).length;
  });

  return NextResponse.json({ ok: true, unreadCount });
}

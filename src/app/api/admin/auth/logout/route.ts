import { NextResponse } from "next/server";
import { appendActivity, mutateDb } from "@/lib/admin/db";
import {
  clearSessionCookie,
  getSessionAdminRecord,
  revokeCurrentSession,
} from "@/lib/admin/auth";

export async function POST(request: Request) {
  try {
    const user = await getSessionAdminRecord();
    await revokeCurrentSession();

    if (user) {
      await mutateDb((db) => {
        appendActivity(db, {
          actorId: user.id,
          actorName: user.name,
          action: "logout",
          entityType: "auth",
          entityId: user.id,
          summary: `${user.name} signed out.`,
        });
      });
    }

    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response, request);
    return response;
  } catch {
    const response = NextResponse.json({ ok: true });
    clearSessionCookie(response, request);
    return response;
  }
}

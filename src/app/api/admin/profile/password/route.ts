import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { appendActivity, mutateDb } from "@/lib/admin/db";
import {
  requireAdminApi,
  revokeAllUserSessions,
  SESSION_COOKIE_NAME,
} from "@/lib/admin/auth";
import { hashPassword, verifyPassword } from "@/lib/admin/crypto";
import { toPublicAdminUser } from "@/lib/admin/types";

export async function POST(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      currentPassword?: string;
      newPassword?: string;
      confirmPassword?: string;
    };

    const currentPassword = String(body.currentPassword ?? "");
    const newPassword = String(body.newPassword ?? "");
    const confirmPassword = String(body.confirmPassword ?? "");

    if (!currentPassword || !newPassword) {
      return NextResponse.json(
        { error: "Current password and new password are required." },
        { status: 400 }
      );
    }

    if (!verifyPassword(currentPassword, auth.user.passwordHash)) {
      return NextResponse.json(
        { error: "Current password is incorrect." },
        { status: 400 }
      );
    }

    if (newPassword.length < 6) {
      return NextResponse.json(
        { error: "New password must be at least 6 characters long." },
        { status: 400 }
      );
    }

    if (confirmPassword && newPassword !== confirmPassword) {
      return NextResponse.json(
        { error: "New password and confirmation do not match." },
        { status: 400 }
      );
    }

    const updated = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === auth.user.id);
      if (!target) return null;

      target.passwordHash = hashPassword(newPassword);
      target.mustChangePassword = false;
      target.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: target.id,
        actorName: target.name,
        action: "password_change",
        entityType: "auth",
        entityId: target.id,
        summary: `${target.name} changed their account password.`,
      });

      return toPublicAdminUser(target);
    });

    const currentToken = cookies().get(SESSION_COOKIE_NAME)?.value;
    await revokeAllUserSessions(auth.user.id, currentToken);

    return NextResponse.json({
      ok: true,
      user: updated,
      message: "Password updated securely. Other sessions have been signed out.",
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to change password." },
      { status: 500 }
    );
  }
}

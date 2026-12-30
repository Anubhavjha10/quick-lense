import { NextResponse } from "next/server";
import { appendActivity, mutateDb, readDb } from "@/lib/admin/db";
import { verifyPassword } from "@/lib/admin/crypto";
import { attachSessionCookie, createAdminSession } from "@/lib/admin/auth";
import { toPublicAdminUser } from "@/lib/admin/types";

export async function POST(request: Request) {
  try {
    const body = (await request.json().catch(() => ({}))) as {
      username?: string;
      password?: string;
    };

    const username = String(body.username ?? "").trim();
    const password = String(body.password ?? "");

    if (!username || !password) {
      return NextResponse.json(
        { error: "Admin ID and password are required." },
        { status: 400 }
      );
    }

    const db = await readDb();
    const normalized = username.toLowerCase();
    const user = db.users.find(
      (u) =>
        u.username.toLowerCase() === normalized ||
        u.email.toLowerCase() === normalized
    );

    if (!user || !verifyPassword(password, user.passwordHash)) {
      return NextResponse.json(
        { error: "Invalid Admin ID or password." },
        { status: 401 }
      );
    }

    if (user.status !== "active") {
      return NextResponse.json(
        { error: "This account has been deactivated. Contact the main administrator." },
        { status: 403 }
      );
    }

    const { token, expiresAt } = await createAdminSession(user.id);

    await mutateDb((d) => {
      appendActivity(d, {
        actorId: user.id,
        actorName: user.name,
        action: "login",
        entityType: "auth",
        entityId: user.id,
        summary: `${user.name} signed in to the admin panel.`,
      });
    });

    const response = NextResponse.json({
      user: toPublicAdminUser({
        ...user,
        lastLoginAt: new Date().toISOString(),
      }),
    });
    attachSessionCookie(response, token, expiresAt, request);
    return response;
  } catch {
    return NextResponse.json(
      { error: "Unable to process login request." },
      { status: 500 }
    );
  }
}

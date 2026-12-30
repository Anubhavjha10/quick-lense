import { NextResponse } from "next/server";
import { appendActivity, mutateDb } from "@/lib/admin/db";
import { requireAdminApi } from "@/lib/admin/auth";
import { toPublicAdminUser } from "@/lib/admin/types";
import { isSafeImageUrl } from "@/lib/admin/utils";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function PATCH(request: Request) {
  const auth = await requireAdminApi();
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      avatar?: string;
    };

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const avatar = String(body.avatar ?? "").trim();

    if (!name || name.length < 2) {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }

    if (!email || !EMAIL_REGEX.test(email)) {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }

    if (avatar && !isSafeImageUrl(avatar)) {
      return NextResponse.json(
        { error: "Invalid avatar image URL." },
        { status: 400 }
      );
    }

    const updated = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === auth.user.id);
      if (!target) return null;

      const emailConflict = db.users.some(
        (u) =>
          u.id !== target.id && u.email.toLowerCase() === email.toLowerCase()
      );
      if (emailConflict) {
        return "EMAIL_CONFLICT" as const;
      }

      target.name = name;
      target.email = email;
      target.avatar = avatar;
      target.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: target.id,
        actorName: target.name,
        action: "profile_update",
        entityType: "auth",
        entityId: target.id,
        summary: `${target.name} updated profile details.`,
      });

      return toPublicAdminUser(target);
    });

    if (updated === "EMAIL_CONFLICT") {
      return NextResponse.json(
        { error: "That email address is already in use by another account." },
        { status: 409 }
      );
    }

    if (!updated) {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }

    return NextResponse.json({ user: updated });
  } catch {
    return NextResponse.json(
      { error: "Failed to update profile." },
      { status: 500 }
    );
  }
}

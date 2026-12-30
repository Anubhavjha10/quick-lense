import { NextResponse } from "next/server";
import { requireAdminApi, revokeAllUserSessions } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb } from "@/lib/admin/db";
import { hashPassword } from "@/lib/admin/crypto";
import {
  ALL_PERMISSIONS,
  toPublicAdminUser,
  type PermissionKey,
} from "@/lib/admin/types";

interface RouteContext {
  params: { id: string };
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("subadmins.manage");
  if (!auth.ok) return auth.response;

  const db = await readDb();
  const user = db.users.find((u) => u.id === params.id);
  if (!user) {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }
  return NextResponse.json({ subadmin: toPublicAdminUser(user) });
}

export async function PATCH(request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("subadmins.manage");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      roleTitle?: string;
      status?: "active" | "inactive";
      password?: string;
      permissions?: string[];
    };

    const result = await mutateDb((db) => {
      const target = db.users.find((u) => u.id === params.id);
      if (!target) return "NOT_FOUND" as const;

      // Never allow sub-admins to modify the main administrator account
      if (target.role === "super_admin" && auth.user.role !== "super_admin") {
        return "FORBIDDEN_SUPER_ADMIN" as const;
      }

      if (typeof body.name === "string") {
        const nextName = body.name.trim();
        if (nextName.length < 2) return "INVALID_NAME" as const;
        target.name = nextName;
      }

      if (typeof body.email === "string") {
        const nextEmail = body.email.trim();
        if (!EMAIL_REGEX.test(nextEmail)) return "INVALID_EMAIL" as const;
        const dup = db.users.some(
          (u) =>
            u.id !== target.id &&
            u.email.toLowerCase() === nextEmail.toLowerCase()
        );
        if (dup) return "DUPLICATE_EMAIL" as const;
        target.email = nextEmail;
      }

      if (typeof body.roleTitle === "string" && body.roleTitle.trim()) {
        target.roleTitle = body.roleTitle.trim();
      }

      if (body.status === "active" || body.status === "inactive") {
        if (target.role === "super_admin" && body.status === "inactive") {
          return "CANNOT_DEACTIVATE_ROOT" as const;
        }
        target.status = body.status;
      }

      if (typeof body.password === "string" && body.password.length > 0) {
        if (body.password.length < 6) return "WEAK_PASSWORD" as const;
        target.passwordHash = hashPassword(body.password);
        target.mustChangePassword = false;
      }

      if (Array.isArray(body.permissions) && target.role !== "super_admin") {
        const requested = body.permissions.filter((p): p is PermissionKey =>
          ALL_PERMISSIONS.includes(p as PermissionKey)
        );
        // Prevent privilege escalation
        target.permissions = Array.from(
          new Set(
            auth.user.role === "super_admin"
              ? requested
              : requested.filter((p) => auth.user.permissions.includes(p))
          )
        );
      }

      target.updatedAt = new Date().toISOString();

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "update",
        entityType: "subadmin",
        entityId: target.id,
        summary: `Updated sub-admin "${target.name}".`,
      });

      return { user: toPublicAdminUser(target), shouldRevoke: target.status !== "active" };
    });

    if (result === "NOT_FOUND") {
      return NextResponse.json({ error: "Account not found." }, { status: 404 });
    }
    if (result === "FORBIDDEN_SUPER_ADMIN") {
      return NextResponse.json(
        { error: "Sub-admins cannot modify the main administrator account." },
        { status: 403 }
      );
    }
    if (result === "CANNOT_DEACTIVATE_ROOT") {
      return NextResponse.json(
        { error: "The main administrator account cannot be deactivated." },
        { status: 400 }
      );
    }
    if (result === "INVALID_NAME") {
      return NextResponse.json(
        { error: "Full name must be at least 2 characters." },
        { status: 400 }
      );
    }
    if (result === "INVALID_EMAIL") {
      return NextResponse.json(
        { error: "Please provide a valid email address." },
        { status: 400 }
      );
    }
    if (result === "DUPLICATE_EMAIL") {
      return NextResponse.json(
        { error: "Email address is already in use." },
        { status: 409 }
      );
    }
    if (result === "WEAK_PASSWORD") {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    if (result.shouldRevoke) {
      await revokeAllUserSessions(result.user.id);
    }

    return NextResponse.json({ subadmin: result.user });
  } catch {
    return NextResponse.json(
      { error: "Failed to update sub-admin." },
      { status: 500 }
    );
  }
}

export async function DELETE(_request: Request, { params }: RouteContext) {
  const auth = await requireAdminApi("subadmins.manage");
  if (!auth.ok) return auth.response;

  const result = await mutateDb((db) => {
    const idx = db.users.findIndex((u) => u.id === params.id);
    if (idx === -1) return "NOT_FOUND" as const;

    const target = db.users[idx];
    if (target.role === "super_admin") {
      return "FORBIDDEN_SUPER_ADMIN" as const;
    }
    if (target.id === auth.user.id) {
      return "CANNOT_DELETE_SELF" as const;
    }

    db.users.splice(idx, 1);
    db.sessions = db.sessions.filter((s) => s.userId !== target.id);

    appendActivity(db, {
      actorId: auth.user.id,
      actorName: auth.user.name,
      action: "delete",
      entityType: "subadmin",
      entityId: target.id,
      summary: `Deleted sub-admin "${target.name}" (@${target.username}).`,
    });

    return target.name;
  });

  if (result === "NOT_FOUND") {
    return NextResponse.json({ error: "Account not found." }, { status: 404 });
  }
  if (result === "FORBIDDEN_SUPER_ADMIN") {
    return NextResponse.json(
      { error: "The main administrator account cannot be deleted." },
      { status: 403 }
    );
  }
  if (result === "CANNOT_DELETE_SELF") {
    return NextResponse.json(
      { error: "You cannot delete your own active account." },
      { status: 400 }
    );
  }

  return NextResponse.json({ ok: true });
}

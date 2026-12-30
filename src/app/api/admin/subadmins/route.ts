import { NextResponse } from "next/server";
import { requireAdminApi } from "@/lib/admin/auth";
import { appendActivity, mutateDb, readDb } from "@/lib/admin/db";
import { generateId, hashPassword } from "@/lib/admin/crypto";
import {
  ALL_PERMISSIONS,
  toPublicAdminUser,
  type PermissionKey,
} from "@/lib/admin/types";

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_REGEX = /^[a-zA-Z0-9._-]{3,32}$/;

export async function GET() {
  const auth = await requireAdminApi("subadmins.manage");
  if (!auth.ok) return auth.response;

  const db = await readDb();
  const users = db.users
    .map(toPublicAdminUser)
    .sort((a, b) => {
      if (a.role !== b.role) return a.role === "super_admin" ? -1 : 1;
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

  return NextResponse.json({ subadmins: users });
}

export async function POST(request: Request) {
  const auth = await requireAdminApi("subadmins.manage");
  if (!auth.ok) return auth.response;

  try {
    const body = (await request.json().catch(() => ({}))) as {
      name?: string;
      email?: string;
      username?: string;
      password?: string;
      roleTitle?: string;
      status?: "active" | "inactive";
      permissions?: string[];
    };

    const name = String(body.name ?? "").trim();
    const email = String(body.email ?? "").trim();
    const username = String(body.username ?? "").trim().toLowerCase();
    const password = String(body.password ?? "");
    const roleTitle = String(body.roleTitle ?? "").trim() || "Sub-admin";
    const status = body.status === "inactive" ? "inactive" : "active";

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
    if (!USERNAME_REGEX.test(username)) {
      return NextResponse.json(
        {
          error:
            "Username must be 3–32 characters using letters, numbers, dots, underscores, or hyphens.",
        },
        { status: 400 }
      );
    }
    if (!password || password.length < 6) {
      return NextResponse.json(
        { error: "Password must be at least 6 characters." },
        { status: 400 }
      );
    }

    // Prevent privilege escalation: only assign valid permissions the creator actually holds
    const requestedPermissions = Array.isArray(body.permissions)
      ? body.permissions.filter((p): p is PermissionKey =>
          ALL_PERMISSIONS.includes(p as PermissionKey)
        )
      : [];
    const safePermissions = Array.from(
      new Set(
        auth.user.role === "super_admin"
          ? requestedPermissions
          : requestedPermissions.filter((p) => auth.user.permissions.includes(p))
      )
    );

    const result = await mutateDb((db) => {
      const duplicateUsername = db.users.some(
        (u) => u.username.toLowerCase() === username
      );
      if (duplicateUsername) return "DUPLICATE_USERNAME" as const;

      const duplicateEmail = db.users.some(
        (u) => u.email.toLowerCase() === email.toLowerCase()
      );
      if (duplicateEmail) return "DUPLICATE_EMAIL" as const;

      const now = new Date().toISOString();
      const record = {
        id: generateId("usr"),
        username,
        name,
        email,
        avatar: "",
        role: "sub_admin" as const,
        roleTitle,
        status: status as "active" | "inactive",
        permissions: safePermissions,
        passwordHash: hashPassword(password),
        mustChangePassword: false,
        createdAt: now,
        updatedAt: now,
        lastLoginAt: null,
      };
      db.users.push(record);

      appendActivity(db, {
        actorId: auth.user.id,
        actorName: auth.user.name,
        action: "create",
        entityType: "subadmin",
        entityId: record.id,
        summary: `Created sub-admin "${record.name}" (@${record.username}).`,
      });

      return toPublicAdminUser(record);
    });

    if (result === "DUPLICATE_USERNAME") {
      return NextResponse.json(
        { error: "Username is already taken." },
        { status: 409 }
      );
    }
    if (result === "DUPLICATE_EMAIL") {
      return NextResponse.json(
        { error: "Email address is already in use." },
        { status: 409 }
      );
    }

    return NextResponse.json({ subadmin: result }, { status: 201 });
  } catch {
    return NextResponse.json(
      { error: "Failed to create sub-admin." },
      { status: 500 }
    );
  }
}

import { cookies } from "next/headers";
import { NextResponse } from "next/server";
import { mutateDb, readDb } from "@/lib/admin/db";
import { generateSessionToken, hashSessionToken } from "@/lib/admin/crypto";
import {
  hasPermission,
  toPublicAdminUser,
  type AdminUserRecord,
  type PermissionKey,
  type PublicAdminUser,
} from "@/lib/admin/types";
import {
  DEMO_AUTH_MODE,
  DEMO_SESSION_COOKIE_NAME,
} from "@/lib/admin/demoMode";

export const SESSION_COOKIE_NAME = "ql_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

export async function createAdminSession(userId: string): Promise<{
  token: string;
  expiresAt: Date;
}> {
  const token = generateSessionToken();
  const tokenHash = hashSessionToken(token);
  const now = new Date();
  const expiresAt = new Date(now.getTime() + SESSION_TTL_MS);

  await mutateDb((db) => {
    db.sessions = db.sessions.filter(
      (s) => new Date(s.expiresAt).getTime() > now.getTime()
    );
    db.sessions.push({
      tokenHash,
      userId,
      createdAt: now.toISOString(),
      expiresAt: expiresAt.toISOString(),
    });
    const user = db.users.find((u) => u.id === userId);
    if (user) {
      user.lastLoginAt = now.toISOString();
    }
  });

  return { token, expiresAt };
}

function shouldUseSecureCookie(request?: Request): boolean {
  if (process.env.COOKIE_SECURE === "true") return true;
  if (process.env.COOKIE_SECURE === "false") return false;
  if (request) {
    const forwardedProto = request.headers.get("x-forwarded-proto");
    if (forwardedProto) return forwardedProto.split(",")[0].trim() === "https";
    try {
      return new URL(request.url).protocol === "https:";
    } catch {
      // fall through
    }
  }
  return process.env.NODE_ENV === "production" && Boolean(process.env.VERCEL);
}

export function attachSessionCookie(
  response: NextResponse,
  token: string,
  expiresAt: Date,
  request?: Request
): void {
  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    expires: expiresAt,
  });
}

export function clearSessionCookie(response: NextResponse, request?: Request): void {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: shouldUseSecureCookie(request),
    path: "/",
    maxAge: 0,
  });
}

export async function revokeCurrentSession(): Promise<void> {
  const token = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!token) return;
  const tokenHash = hashSessionToken(token);
  await mutateDb((db) => {
    db.sessions = db.sessions.filter((s) => s.tokenHash !== tokenHash);
  });
}

export async function revokeAllUserSessions(
  userId: string,
  keepToken?: string
): Promise<void> {
  const keepHash = keepToken ? hashSessionToken(keepToken) : null;
  await mutateDb((db) => {
    db.sessions = db.sessions.filter(
      (s) => s.userId !== userId || (keepHash !== null && s.tokenHash === keepHash)
    );
  });
}

export async function getSessionAdminRecord(): Promise<AdminUserRecord | null> {
  // TEMPORARY FRONTEND DEMO MODE: accept demo session cookie only when DEMO_AUTH_MODE is true.
  // Set DEMO_AUTH_MODE = false in src/lib/admin/demoMode.ts to restore strict HttpOnly DB sessions.
  if (DEMO_AUTH_MODE) {
    const demoFlag = cookies().get(DEMO_SESSION_COOKIE_NAME)?.value;
    if (demoFlag !== "active") return null;
    const db = await readDb();
    return db.users.find((u) => u.role === "super_admin") ?? null;
  }

  const token = cookies().get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const tokenHash = hashSessionToken(token);
  const db = await readDb();
  const session = db.sessions.find((s) => s.tokenHash === tokenHash);
  if (!session) return null;

  if (new Date(session.expiresAt).getTime() <= Date.now()) {
    await mutateDb((d) => {
      d.sessions = d.sessions.filter((s) => s.tokenHash !== tokenHash);
    });
    return null;
  }

  const user = db.users.find((u) => u.id === session.userId);
  if (!user || user.status !== "active") return null;

  return user;
}

export async function getSessionAdmin(): Promise<PublicAdminUser | null> {
  const record = await getSessionAdminRecord();
  return record ? toPublicAdminUser(record) : null;
}

export type AuthGuardResult =
  | { ok: true; user: AdminUserRecord; publicUser: PublicAdminUser }
  | { ok: false; response: NextResponse };

export async function requireAdminApi(
  permission?: PermissionKey
): Promise<AuthGuardResult> {
  const user = await getSessionAdminRecord();
  if (!user) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "Authentication required." },
        { status: 401 }
      ),
    };
  }

  if (permission && !hasPermission(user, permission)) {
    return {
      ok: false,
      response: NextResponse.json(
        { error: "You do not have permission to perform this action." },
        { status: 403 }
      ),
    };
  }

  return {
    ok: true,
    user,
    publicUser: toPublicAdminUser(user),
  };
}

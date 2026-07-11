import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { NextResponse } from "next/server";
import type { Permission } from "@/lib/permissions";
import { getEffectivePermissions } from "@/lib/permissions";
import { prisma } from "@/lib/db";

interface SessionUser {
  id: string;
  email: string;
  name?: string | null;
  role: string;
  permissions: Record<string, boolean>;
}

/**
 * Get the authenticated session user with typed fields.
 */
export async function getAuthUser(): Promise<SessionUser | null> {
  const session = await getServerSession(authOptions);
  if (!session?.user) return null;
  return session.user as unknown as SessionUser;
}

/**
 * Require authentication. Returns a 401 response if not authenticated.
 */
export async function requireAuth(): Promise<
  { user: SessionUser } | { error: NextResponse }
> {
  const user = await getAuthUser();
  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }
  return { user };
}

/**
 * Require that the user has a specific permission.
 * Checks the DATABASE directly so permission changes take effect immediately
 * (not waiting for JWT token refresh).
 * Returns a 403 response if they lack access.
 */
export async function requirePermission(
  resource: Permission
): Promise<
  { user: SessionUser } | { error: NextResponse }
> {
  const sessionUser = await getAuthUser();
  if (!sessionUser) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  // Check permissions from the database (not JWT) so changes take effect immediately
  const dbUser = await prisma.user.findUnique({
    where: { id: sessionUser.id },
    select: { role: true, permissions: true },
  });

  if (!dbUser) {
    return { error: NextResponse.json({ error: "User not found" }, { status: 401 }) };
  }

  const permissions = getEffectivePermissions({
    role: dbUser.role,
    permissions: dbUser.permissions as Record<string, boolean> | null,
  });

  if (!permissions[resource]) {
    return { error: NextResponse.json({ error: "Forbidden" }, { status: 403 }) };
  }

  return { user: { ...sessionUser, role: dbUser.role || "staff", permissions } };
}

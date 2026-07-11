import { NextResponse } from "next/server";
import { prisma } from "@/lib/db";
import { getAuthUser } from "@/lib/api-auth";
import { getEffectivePermissions } from "@/lib/permissions";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const user = await getAuthUser();
    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Fetch fresh permissions from DB (not JWT)
    const dbUser = await prisma.user.findUnique({
      where: { id: user.id },
      select: { role: true, permissions: true, name: true, email: true },
    });

    if (!dbUser) {
      return NextResponse.json({ error: "User not found" }, { status: 404 });
    }

    const permissions = getEffectivePermissions({
      role: dbUser.role,
      permissions: dbUser.permissions as Record<string, boolean> | null,
    });

    return NextResponse.json({
      id: user.id,
      email: dbUser.email,
      name: dbUser.name,
      role: dbUser.role || "staff",
      permissions,
    });
  } catch (error) {
    console.error("Me API error:", error);
    return NextResponse.json({ error: "Failed to fetch user" }, { status: 500 });
  }
}

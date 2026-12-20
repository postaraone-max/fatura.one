import { NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

export async function GET() {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ connected: false }, { status: 401 });
  }

  const conn = await prisma.fortnoxConnection.findUnique({
    where: { userId: session.user.id },
    select: { updatedAt: true, expiresAt: true },
  });

  return NextResponse.json({
    connected: Boolean(conn),
    updatedAt: conn?.updatedAt ?? null,
    expiresAt: conn?.expiresAt ?? null,
  });
}
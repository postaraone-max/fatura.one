import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    await prisma.$queryRaw`SELECT 1`;
    await prisma.$executeRaw`
      UPDATE public.keepalive
      SET pinged_at = now()
      WHERE id = 1
    `;
    return NextResponse.json(
      { ok: true, db: "up", keepalive: "updated", timestamp: new Date().toISOString() },
      { status: 200 }
    );
  } catch {
    return NextResponse.json(
      { ok: false, db: "down", timestamp: new Date().toISOString() },
      { status: 503 }
    );
  }
}
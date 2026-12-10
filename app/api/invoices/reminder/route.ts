import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { id, status, reminderCount, lastReminderSentAt } = body ?? {};

    if (!id || typeof id !== "string") {
      return NextResponse.json({ error: "Missing invoice id" }, { status: 400 });
    }

    const updated = await prisma.invoice.update({
      where: { id },
      data: {
        ...(typeof status === "string" ? { status } : {}),
        ...(typeof reminderCount === "number" ? { reminderCount } : {}),
        ...(lastReminderSentAt
          ? { lastReminderSentAt: new Date(lastReminderSentAt) }
          : {}),
      },
    });

    return NextResponse.json({ ok: true, invoice: updated });
  } catch (err) {
    return NextResponse.json(
      { error: "Failed to persist reminder state", detail: String(err) },
      { status: 500 }
    );
  }
}
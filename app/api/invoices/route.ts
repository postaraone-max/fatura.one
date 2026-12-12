import { randomBytes } from 'crypto';
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";

// ✅ GET: Fetch all invoices for the logged-in user
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!session?.user || !userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const invoices = await prisma.invoice.findMany({
      where: {
        userId,
      },
      orderBy: {
        createdAt: 'desc',
      },
      include: {
        client: true,
        items: true,
      },
    });

    return NextResponse.json(invoices);
  } catch (error) {
    console.error("Error fetching invoices:", error);
    return NextResponse.json(
      { error: "Failed to fetch invoices" },
      { status: 500 }
    );
  }
}

// ✅ POST: Create a new invoice
export async function POST(req: NextRequest) {
function parseDueDate(raw: unknown): Date | null {
  if (typeof raw !== "string") return null;
  const trimmed = raw.trim();
  if (!trimmed) return null;
  const iso = /^\d{4}-\d{2}-\d{2}$/.test(trimmed) ? `${trimmed}T23:59:59.999Z` : trimmed;
  const parsed = new Date(iso);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
}
  try {
    const session = await getServerSession(authOptions);
    
    const userId = (session?.user as { id?: string } | undefined)?.id;
    if (!session?.user || !userId) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }
    const account = await prisma.user.findUnique({
      where: { id: userId },
      select: { plan: true, subscriptionStatus: true },
    });

    const normalizedPlan = (account?.plan || "free").toLowerCase();
    const isPaidActive =
      account?.subscriptionStatus === "active" &&
      (normalizedPlan === "pro" || normalizedPlan === "business");

    if (!isPaidActive) {
      const now = new Date();
      const monthStart = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), 1, 0, 0, 0, 0));

      const monthlyInvoiceCount = await prisma.invoice.count({
        where: {
          userId,
          createdAt: { gte: monthStart },
        },
      });

      if (monthlyInvoiceCount >= 2) {
        return NextResponse.json(
          {
            error: "Free plan limit reached (2 invoices per month). Upgrade to Pro or Business for unlimited invoices.",
            code: "MONTHLY_INVOICE_LIMIT_REACHED",
            limit: 2,
            used: monthlyInvoiceCount,
          },
          { status: 403 }
        );
      }
    }

    const body = await req.json();
  const dueDate = parseDueDate(body?.dueDate);
    
    // Generate invoice number
    const date = new Date();
    const dateStr = date.getFullYear() +
      String(date.getMonth() + 1).padStart(2, '0') +
      String(date.getDate()).padStart(2, '0');
    
    const count = await prisma.invoice.count({
      where: {
        createdAt: {
          gte: new Date(date.getFullYear(), date.getMonth(), date.getDate()),
        },
      },
    });
    
    const invoiceNumber = `INV-${dateStr}-${String(count + 1).padStart(4, '0')}`;

    // Calculate total from items
    const total = body.items?.reduce((sum: number, item: any) => {
      return sum + (Number(item.price) * Number(item.quantity));
    }, 0) || 0;

    // Create invoice with items
    const invoice = await prisma.invoice.create({
      data: {
        dueDate,
        invoiceNumber,
        publicToken: randomBytes(16).toString('hex'),
        customerName: body.customerName || 'Guest',
        customerEmail: body.customerEmail || '',
        customerPhone: body.customerPhone || '',
        customerAddress: body.customerAddress || '',
        bankName: body.bankName || '',
        bankAccount: body.bankAccount || '',
        bankAccountName: body.bankAccountName || '',
        currency: body.currency || 'SEK',
        total: total,
        status: 'DRAFT',
        userId,
        items: {
          create: body.items?.filter((item: any) => item.description?.trim())?.map((item: any) => ({
            description: item.description,
            quantity: Number(item.quantity) || 0,
            price: Number(item.price) || 0,
          })) || [],
        },
      },
      include: {
        items: true,
        client: true,
      },
    });

    return NextResponse.json(invoice, { status: 201 });
    
  } catch (error) {
    console.error("Error creating invoice:", error);
    return NextResponse.json(
      { error: "Failed to create invoice: " + (error instanceof Error ? error.message : "Unknown error") },
      { status: 500 }
    );
  }
}
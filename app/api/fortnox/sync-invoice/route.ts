import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { fortnox } from "@/lib/fortnox";

export async function POST(req: NextRequest) {
  const session = await getServerSession(authOptions);
  if (!session?.user?.id) {
    return NextResponse.json({ error: "Not authenticated" }, { status: 401 });
  }

  const body = await req.json().catch(() => null);
  const invoiceId = body?.invoiceId as string | undefined;
  const force = Boolean(body?.force);

  if (!invoiceId) {
    return NextResponse.json({ error: "Missing invoiceId" }, { status: 400 });
  }

  const invoice = await prisma.invoice.findFirst({
    where: { id: invoiceId, userId: session.user.id },
    include: { client: true, items: true },
  });

  if (!invoice) {
    return NextResponse.json({ error: "Invoice not found" }, { status: 404 });
  }

  if (invoice.fortnoxDocumentNumber && !force) {
    return NextResponse.json({
      ok: true,
      alreadySynced: true,
      fortnoxCustomerNumber: invoice.client?.fortnoxCustomerNumber ?? null,
      fortnoxDocumentNumber: invoice.fortnoxDocumentNumber,
      fortnoxSyncedAt: invoice.fortnoxSyncedAt,
    });
  }

  const customerName = (invoice.client?.name || invoice.customerName || "Unknown Customer").trim();
  const customerEmail = (invoice.client?.email || invoice.customerEmail || "").trim();
  const customerPhone = (invoice.client?.phone || invoice.customerPhone || "").trim();
  const customerAddress = (invoice.client?.address || invoice.customerAddress || "").trim();
  const customerZip = (invoice.client?.postalCode || "").trim();
  const customerCity = (invoice.client?.city || "").trim();
  const customerCountry = (invoice.client?.country || "SE").trim().slice(0, 2).toUpperCase();

  let customerNumber: string | null = invoice.client?.fortnoxCustomerNumber ?? null;

  if (!customerNumber) {
    const searchRes = await fortnox(
      session.user.id,
      `/customers?name=${encodeURIComponent(customerName)}`
    );
    if (searchRes.ok) {
      const searchData = await searchRes.json();
      const match = (searchData?.Customers || []).find(
        (c: { Name?: string; CustomerNumber?: string }) =>
          c.Name?.toLowerCase() === customerName.toLowerCase()
      );
      if (match?.CustomerNumber) {
        customerNumber = String(match.CustomerNumber);
      }
    }
  }

  if (!customerNumber) {
    const custRes = await fortnox(session.user.id, "/customers", {
      method: "POST",
      body: JSON.stringify({
        Customer: {
          Name: customerName,
          Email: customerEmail || undefined,
          Phone1: customerPhone || undefined,
          Address1: customerAddress || undefined,
          ZipCode: customerZip || undefined,
          City: customerCity || undefined,
          CountryCode: customerCountry || "SE",
          VATNumber: invoice.client?.vatNumber || undefined,
        },
      }),
    });
    const custData = await custRes.json();
    if (!custRes.ok) {
      return NextResponse.json(
        { error: "Failed to create Fortnox customer", status: custRes.status, details: custData },
        { status: custRes.status }
      );
    }
    customerNumber = String(custData.Customer.CustomerNumber);
  }

  if (invoice.clientId && customerNumber) {
    await prisma.client.update({
      where: { id: invoice.clientId },
      data: { fortnoxCustomerNumber: customerNumber },
    });
  }

  const invoiceRows =
    invoice.items.length > 0
      ? invoice.items.map((item) => ({
          Description: item.description,
          DeliveredQuantity: item.quantity,
          Price: item.price,
          VAT: 25,
        }))
      : [
          {
            Description: `Invoice ${invoice.invoiceNumber}`,
            DeliveredQuantity: 1,
            Price: invoice.total,
            VAT: 25,
          },
        ];

  const payload: Record<string, unknown> = {
    CustomerNumber: customerNumber,
    ExternalInvoiceReference1: invoice.invoiceNumber,
    Currency: invoice.currency || "SEK",
    InvoiceRows: invoiceRows,
  };

  if (invoice.dueDate) {
    payload.DueDate = invoice.dueDate.toISOString().slice(0, 10);
  }

  const invRes = await fortnox(session.user.id, "/invoices", {
    method: "POST",
    body: JSON.stringify({ Invoice: payload }),
  });
  const invData = await invRes.json();

  if (!invRes.ok) {
    return NextResponse.json(
      { error: "Failed to create Fortnox invoice", status: invRes.status, details: invData },
      { status: invRes.status }
    );
  }

  const fortnoxDocumentNumber = String(invData.Invoice.DocumentNumber);
  const fortnoxSyncedAt = new Date();

  await prisma.invoice.update({
    where: { id: invoice.id },
    data: {
      fortnoxDocumentNumber,
      fortnoxSyncedAt,
    },
  });

  return NextResponse.json({
    ok: true,
    alreadySynced: false,
    fortnoxCustomerNumber: customerNumber,
    fortnoxDocumentNumber,
    fortnoxSyncedAt,
    fortnoxOcr: invData.Invoice.OCR,
    total: invData.Invoice.Total,
    currency: invData.Invoice.Currency,
  });
}
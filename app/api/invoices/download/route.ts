import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth/next";
import { PDFDocument, rgb } from "pdf-lib";
import fontkit from "@pdf-lib/fontkit";
import { getFreeInvoiceBrandingText, shouldShowFreeInvoiceBranding } from "@/lib/invoice-branding";
import { authOptions } from "@/lib/auth";

type PdfLocale = "en" | "sv" | "ar" | "ku";

const PDF_LABELS: Record<
  PdfLocale,
  {
    title: string;
    invoiceNo: string;
    issueDate: string;
    dueDate: string;
    fromSender: string;
    toClient: string;
    vatOrgId: string;
    address: string;
    email: string;
    phone: string;
    description: string;
    qty: string;
    unitPrice: string;
    lineTotal: string;
    noItems: string;
    subtotal: string;
    vat: string;
    total: string;
    bankSection: string;
    bank: string;
    account: string;
    beneficiary: string;
  }
> = {
  sv: {
    title: "FAKTURA",
    invoiceNo: "Fakturanr",
    issueDate: "Utfärdandedatum",
    dueDate: "Förfallodatum",
    fromSender: "FRÅN (AVSÄNDARE)",
    toClient: "TILL (KUND)",
    vatOrgId: "Moms / Org.nr",
    address: "Adress",
    email: "E-post",
    phone: "Telefon",
    description: "Beskrivning",
    qty: "Antal",
    unitPrice: "À-pris",
    lineTotal: "Radbelopp",
    noItems: "Inga artiklar",
    subtotal: "Delsumma",
    vat: "Moms",
    total: "TOTALT",
    bankSection: "BETALNINGS- / BANKUPPGIFTER",
    bank: "Bank",
    account: "Konto / IBAN / Bankgiro",
    beneficiary: "Mottagare / BIC",
  },
  en: {
    title: "INVOICE",
    invoiceNo: "Invoice No",
    issueDate: "Issue Date",
    dueDate: "Due Date",
    fromSender: "FROM (SENDER)",
    toClient: "TO (CLIENT)",
    vatOrgId: "VAT / Org ID",
    address: "Address",
    email: "Email",
    phone: "Phone",
    description: "Description",
    qty: "Qty",
    unitPrice: "Unit Price",
    lineTotal: "Line Total",
    noItems: "No line items",
    subtotal: "Subtotal",
    vat: "VAT",
    total: "TOTAL",
    bankSection: "PAYMENT / BANK DETAILS",
    bank: "Bank",
    account: "Account / IBAN / Bankgiro",
    beneficiary: "Beneficiary / BIC",
  },
  ar: {
    title: "فاتورة",
    invoiceNo: "رقم الفاتورة",
    issueDate: "تاريخ الإصدار",
    dueDate: "تاريخ الاستحقاق",
    fromSender: "من (المرسل)",
    toClient: "إلى (العميل)",
    vatOrgId: "الرقم الضريبي / السجل",
    address: "العنوان",
    email: "البريد الإلكتروني",
    phone: "الهاتف",
    description: "الوصف",
    qty: "الكمية",
    unitPrice: "سعر الوحدة",
    lineTotal: "الإجمالي الفرعي للبند",
    noItems: "لا توجد عناصر",
    subtotal: "المجموع الفرعي",
    vat: "ضريبة القيمة المضافة",
    total: "الإجمالي الكلي",
    bankSection: "تفاصيل الدفع / الحساب البنكي",
    bank: "البنك",
    account: "الحساب / IBAN / Bankgiro",
    beneficiary: "المستفيد / BIC",
  },
  ku: {
    title: "پسوولە / FATURA",
    invoiceNo: "ژمارەی پسوولە",
    issueDate: "بەرواری دەرچوون",
    dueDate: "بەرواری کەوتنەڕێ",
    fromSender: "لە (نێرەر)",
    toClient: "بۆ (کڕیار)",
    vatOrgId: "ژمارەی باج / تۆمار",
    address: "ناونیشان",
    email: "ئیمەیڵ",
    phone: "تەلەفۆن",
    description: "وەسف",
    qty: "بڕ",
    unitPrice: "نرخی یەکە",
    lineTotal: "کۆی ڕیز",
    noItems: "هیچ بڕگەیەک نییە",
    subtotal: "کۆی لاوەکی",
    vat: "باج (VAT)",
    total: "کۆی گشتی",
    bankSection: "زانیاری پارەدان / هەژماری بانکی",
    bank: "بانک",
    account: "هەژمار / IBAN / Bankgiro",
    beneficiary: "وەرگر / BIC",
  },
};

function resolveLocale(raw: unknown): PdfLocale {
  const val = String(raw || "en").toLowerCase().slice(0, 2);
  if (val === "sv" || val === "en" || val === "ar" || val === "ku") {
    return val;
  }
  return "en";
}

function cleanStr(input: unknown): string {
  const s = String(input ?? "").replace(/[\r\n]+/g, " ").trim();
  return s || "-";
}

function loadUnicodeFontBytes(): Uint8Array | null {
  const candidates = [
    path.join(process.cwd(), "public", "fonts", "NotoSansArabic-Regular.ttf"),
    path.join(process.cwd(), "public", "fonts", "Vazirmatn-Regular.ttf"),
    path.join(process.cwd(), "public", "fonts", "DejaVuSans.ttf"),
    "C:\\Windows\\Fonts\\tahoma.ttf",
    "C:\\Windows\\Fonts\\arial.ttf",
    "C:\\Windows\\Fonts\\segoeui.ttf",
  ];
  for (const fontPath of candidates) {
    try {
      if (fs.existsSync(fontPath)) {
        return new Uint8Array(fs.readFileSync(fontPath));
      }
    } catch {
      // Try next candidate font
    }
  }
  return null;
}

async function buildStyledInvoicePdf(data: any): Promise<Uint8Array> {
  const pdfDoc = await PDFDocument.create();
  pdfDoc.registerFontkit(fontkit);

  let font;
  const fontBytes = loadUnicodeFontBytes();
  if (fontBytes) {
    try {
      font = await pdfDoc.embedFont(fontBytes, { subset: false });
    } catch {
      font = await pdfDoc.embedFont("Helvetica");
    }
  } else {
    font = await pdfDoc.embedFont("Helvetica");
  }

  const page = pdfDoc.addPage([595, 842]);
  const marginX = 42;
  const contentW = 595 - marginX * 2;
async function embedDownloadLogo(pdfDoc: PDFDocument, logoUrl: unknown) {
  if (typeof logoUrl !== "string" || !logoUrl.trim()) return null;
  const trimmed = logoUrl.trim();
  try {
    let bytes: Uint8Array | null = null;
    let contentType = "";

    if (trimmed.startsWith("data:image/png;base64,")) {
      bytes = Uint8Array.from(Buffer.from(trimmed.slice("data:image/png;base64,".length), "base64"));
      contentType = "image/png";
    } else if (/^data:image\/jpe?g;base64,/i.test(trimmed)) {
      bytes = Uint8Array.from(Buffer.from(trimmed.replace(/^data:image\/jpe?g;base64,/i, ""), "base64"));
      contentType = "image/jpeg";
    } else if (/^https?:\/\//i.test(trimmed)) {
      const res = await fetch(trimmed);
      if (!res.ok) return null;
      contentType = (res.headers.get("content-type") || "").toLowerCase();
      bytes = new Uint8Array(await res.arrayBuffer());
    }

    if (!bytes || bytes.length === 0) return null;
    if (contentType.includes("png") || /\.png(\?|$)/i.test(trimmed)) {
      return await pdfDoc.embedPng(bytes);
    }
    if (contentType.includes("jpeg") || contentType.includes("jpg") || /\.jpe?g(\?|$)/i.test(trimmed)) {
      return await pdfDoc.embedJpg(bytes);
    }
    return null;
  } catch {
    return null;
  }
}
  const locale = resolveLocale(data.locale);
  const L = PDF_LABELS[locale];

  const currency = cleanStr(data.currency || "SEK");
  const invoiceNumber = cleanStr(data.invoiceNumber || "INV-001");
  const issueDate = cleanStr(data.date || new Date().toISOString().slice(0, 10));
  const dueDate = cleanStr(data.dueDate || "-");

  const items = Array.isArray(data.items)
    ? data.items.filter((i: any) => i && String(i.description || "").trim())
    : [];

  const subtotal =
    typeof data.subtotal === "number"
      ? data.subtotal
      : items.reduce(
          (sum: number, i: any) => sum + (Number(i.price) || 0) * (Number(i.quantity) || 0),
          0
        );
  const taxRate = Number(data.taxRate ?? 25);
  const vatAmount =
    typeof data.vatAmount === "number"
      ? data.vatAmount
      : subtotal * (taxRate / 100);
  const grossTotal =
    typeof data.total === "number" ? data.total : subtotal + vatAmount;

  const drawText = (text: string, x: number, y: number, size: number, color = rgb(0.08, 0.1, 0.15)) => {
    page.drawText(cleanStr(text), {
      x,
      y,
      size,
      font,
      color,
    });
  };

  // Top Header Banner
  page.drawRectangle({
    x: marginX,
    y: 726,
    width: contentW,
    height: 76,
    color: rgb(0.09, 0.16, 0.30),
  });
  drawText(L.title, marginX + 18, 773, 17, rgb(1, 1, 1));
  drawText(`${L.invoiceNo}: ${invoiceNumber}`, marginX + 18, 753, 9.5, rgb(0.82, 0.88, 0.98));
  drawText(`${L.issueDate}: ${issueDate}   ${L.dueDate}: ${dueDate}`, marginX + 18, 736, 9, rgb(0.82, 0.88, 0.98));

  const logoPlan =
    typeof data.plan === "string" && data.plan.trim()
      ? data.plan.toLowerCase().trim()
      : typeof data.userPlan === "string" && data.userPlan.trim()
        ? data.userPlan.toLowerCase().trim()
        : "free";
  let senderX = marginX + 300;
  if (logoPlan === "business" && data.logoUrl) {
    const embeddedLogo = await embedDownloadLogo(pdfDoc, data.logoUrl);
    if (embeddedLogo) {
      const maxW = 72;
      const maxH = 44;
      const dims = embeddedLogo.scale(1);
      const scale = Math.min(maxW / dims.width, maxH / dims.height, 1);
      const drawW = dims.width * scale;
      const drawH = dims.height * scale;
      const boxPad = 4;
      const badgeW = drawW + boxPad * 2;
      const badgeH = drawH + boxPad * 2;
      const badgeX = marginX + contentW - badgeW - 14;
      const badgeY = 738;
      page.drawRectangle({
        x: badgeX,
        y: badgeY,
        width: badgeW,
        height: badgeH,
        color: rgb(1, 1, 1),
      });
      page.drawImage(embeddedLogo, {
        x: badgeX + boxPad,
        y: badgeY + boxPad,
        width: drawW,
        height: drawH,
      });
      senderX = marginX + 215;
    }
  }

  drawText(cleanStr(data.senderName || "-"), senderX, 773, 11.5, rgb(1, 1, 1));
  drawText(`${L.vatOrgId}: ${cleanStr(data.senderVatNumber || "-")}`, senderX, 755, 9, rgb(0.82, 0.88, 0.98));
  drawText(cleanStr(data.senderEmail || data.senderPhone || "-"), senderX, 738, 9, rgb(0.82, 0.88, 0.98));

  // FROM & TO Cards
  const cardTop = 708;
  const cardH = 124;
  const cardGap = 15;
  const cardW = (contentW - cardGap) / 2;

  page.drawRectangle({
    x: marginX,
    y: cardTop - cardH,
    width: cardW,
    height: cardH,
    color: rgb(0.98, 0.99, 1.0),
    borderColor: rgb(0.82, 0.86, 0.92),
    borderWidth: 0.8,
  });
  drawText(L.fromSender, marginX + 14, cardTop - 20, 8.5, rgb(0.15, 0.32, 0.62));
  drawText(cleanStr(data.senderName || "-"), marginX + 14, cardTop - 38, 11, rgb(0.08, 0.1, 0.15));
  drawText(`${L.vatOrgId}: ${cleanStr(data.senderVatNumber || "-")}`, marginX + 14, cardTop - 56, 8.5, rgb(0.3, 0.34, 0.42));
  drawText(`${L.address}: ${cleanStr(data.senderAddress || "-")}`, marginX + 14, cardTop - 72, 8.5, rgb(0.3, 0.34, 0.42));
  drawText(`${L.email}: ${cleanStr(data.senderEmail || "-")}`, marginX + 14, cardTop - 88, 8.5, rgb(0.3, 0.34, 0.42));
  drawText(`${L.phone}: ${cleanStr(data.senderPhone || "-")}`, marginX + 14, cardTop - 104, 8.5, rgb(0.3, 0.34, 0.42));

  const toX = marginX + cardW + cardGap;
  page.drawRectangle({
    x: toX,
    y: cardTop - cardH,
    width: cardW,
    height: cardH,
    color: rgb(0.98, 0.99, 1.0),
    borderColor: rgb(0.82, 0.86, 0.92),
    borderWidth: 0.8,
  });
  drawText(L.toClient, toX + 14, cardTop - 20, 8.5, rgb(0.15, 0.32, 0.62));
  drawText(cleanStr(data.customerName || "-"), toX + 14, cardTop - 38, 11, rgb(0.08, 0.1, 0.15));
  drawText(`${L.vatOrgId}: ${cleanStr(data.customerVatNumber || "-")}`, toX + 14, cardTop - 56, 8.5, rgb(0.3, 0.34, 0.42));
  drawText(`${L.address}: ${cleanStr(data.customerAddress || "-")}`, toX + 14, cardTop - 72, 8.5, rgb(0.3, 0.34, 0.42));
  drawText(`${L.email}: ${cleanStr(data.customerEmail || "-")}`, toX + 14, cardTop - 88, 8.5, rgb(0.3, 0.34, 0.42));
  drawText(`${L.phone}: ${cleanStr(data.customerPhone || "-")}`, toX + 14, cardTop - 104, 8.5, rgb(0.3, 0.34, 0.42));

  // Items Table Header
  const tableTop = 566;
  const rowH = 24;
  page.drawRectangle({
    x: marginX,
    y: tableTop - rowH,
    width: contentW,
    height: rowH,
    color: rgb(0.93, 0.95, 0.98),
    borderColor: rgb(0.78, 0.83, 0.90),
    borderWidth: 0.75,
  });
  drawText(L.description, marginX + 10, tableTop - 16, 9, rgb(0.12, 0.18, 0.28));
  drawText(L.qty, marginX + 265, tableTop - 16, 9, rgb(0.12, 0.18, 0.28));
  drawText(L.unitPrice, marginX + 320, tableTop - 16, 9, rgb(0.12, 0.18, 0.28));
  drawText(L.lineTotal, marginX + 415, tableTop - 16, 9, rgb(0.12, 0.18, 0.28));

  let cursorY = tableTop - rowH;
  const rowsToRender = items.length > 0 ? items.slice(0, 10) : [{ description: L.noItems, quantity: 0, price: 0 }];

  rowsToRender.forEach((item: any, idx: number) => {
    cursorY -= rowH;
    const qty = Number(item.quantity) || 0;
    const price = Number(item.price) || 0;
    const lineTotal = qty * price;
    const bg = idx % 2 === 1 ? rgb(0.99, 0.995, 1.0) : rgb(1, 1, 1);

    page.drawRectangle({
      x: marginX,
      y: cursorY,
      width: contentW,
      height: rowH,
      color: bg,
      borderColor: rgb(0.88, 0.90, 0.94),
      borderWidth: 0.5,
    });
    drawText(cleanStr(item.description || "-").slice(0, 40), marginX + 10, cursorY + 8, 9, rgb(0.12, 0.15, 0.20));
    drawText(String(qty), marginX + 265, cursorY + 8, 9, rgb(0.12, 0.15, 0.20));
    drawText(`${currency} ${price.toFixed(2)}`, marginX + 320, cursorY + 8, 9, rgb(0.12, 0.15, 0.20));
    drawText(`${currency} ${lineTotal.toFixed(2)}`, marginX + 415, cursorY + 8, 9, rgb(0.12, 0.15, 0.20));
  });

  // Totals Summary Box
  const summaryTop = cursorY - 18;
  const boxW = 245;
  const boxX = marginX + contentW - boxW;
  const boxH = 74;

  page.drawRectangle({
    x: boxX,
    y: summaryTop - boxH,
    width: boxW,
    height: boxH,
    color: rgb(0.98, 0.99, 1.0),
    borderColor: rgb(0.80, 0.85, 0.92),
    borderWidth: 0.8,
  });
  drawText(`${L.subtotal}:`, boxX + 12, summaryTop - 20, 9, rgb(0.28, 0.32, 0.40));
  drawText(`${currency} ${subtotal.toFixed(2)}`, boxX + 135, summaryTop - 20, 9, rgb(0.12, 0.15, 0.20));

  drawText(`${L.vat} (${taxRate}%):`, boxX + 12, summaryTop - 38, 9, rgb(0.28, 0.32, 0.40));
  drawText(`${currency} ${vatAmount.toFixed(2)}`, boxX + 135, summaryTop - 38, 9, rgb(0.12, 0.15, 0.20));

  page.drawLine({
    start: { x: boxX + 10, y: summaryTop - 46 },
    end: { x: boxX + boxW - 10, y: summaryTop - 46 },
    thickness: 0.7,
    color: rgb(0.75, 0.80, 0.88),
  });
  drawText(`${L.total}:`, boxX + 12, summaryTop - 64, 10.5, rgb(0.09, 0.16, 0.30));
  drawText(`${currency} ${grossTotal.toFixed(2)}`, boxX + 130, summaryTop - 64, 10.5, rgb(0.09, 0.16, 0.30));

  // Payment / Bank Details Footer Box
  const bankTop = summaryTop - boxH - 22;
  const bankH = 72;
  page.drawRectangle({
    x: marginX,
    y: bankTop - bankH,
    width: contentW,
    height: bankH,
    color: rgb(0.95, 0.97, 1.0),
    borderColor: rgb(0.75, 0.84, 0.96),
    borderWidth: 0.8,
  });
  drawText(L.bankSection, marginX + 14, bankTop - 18, 9, rgb(0.12, 0.28, 0.58));
  drawText(`${L.bank}: ${cleanStr(data.bankName || "-")}`, marginX + 14, bankTop - 36, 9, rgb(0.18, 0.22, 0.28));
  drawText(`${L.account}: ${cleanStr(data.bankAccount || "-")}`, marginX + 14, bankTop - 52, 9, rgb(0.18, 0.22, 0.28));
  drawText(`${L.beneficiary}: ${cleanStr(data.bankAccountName || "-")}`, marginX + 275, bankTop - 36, 9, rgb(0.18, 0.22, 0.28));

  const effectivePlan =
    typeof data.plan === "string" && data.plan.trim()
      ? data.plan
      : typeof data.userPlan === "string" && data.userPlan.trim()
        ? data.userPlan
        : "free";
  const effectiveStatus = typeof data.status === "string" && data.status.trim() ? data.status : "DRAFT";

  if (shouldShowFreeInvoiceBranding({ plan: effectivePlan, status: effectiveStatus, locale })) {
    const brandingText = getFreeInvoiceBrandingText(locale);
    try {
      drawText(brandingText, marginX, 24, 8, rgb(0.45, 0.50, 0.58));
    } catch {
      drawText("Generated with fatura.one", marginX, 24, 8, rgb(0.45, 0.50, 0.58));
    }
  }

  return pdfDoc.save();
}

export async function POST(req: NextRequest) {
  try {
    await getServerSession(authOptions).catch(() => null);
    const data = await req.json();
    const pdfBytes = await buildStyledInvoicePdf(data);
    const safeCustomer = String(data.customerName || "invoice").replace(/[^a-zA-Z0-9_-]/g, "_");

    return new NextResponse(Buffer.from(pdfBytes), {
      status: 200,
      headers: {
        "Content-Type": "application/pdf",
        "Content-Disposition": `attachment; filename="invoice-${safeCustomer}.pdf"`,
      },
    });
  } catch (error) {
    console.error("Error generating PDF:", error);
    return NextResponse.json(
      { error: "Failed to generate PDF" },
      { status: 500 }
    );
  }
}
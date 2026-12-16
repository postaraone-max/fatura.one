import { StandardFonts } from 'pdf-lib';
import { PDFDocument, rgb } from 'pdf-lib';
import { getFreeInvoiceBrandingText, shouldShowFreeInvoiceBranding } from '@/lib/invoice-branding';

export interface InvoiceData {
  invoiceNumber: string;
  createdAt: Date;
  customerName: string;
  customerPhone?: string | null;
  customerEmail?: string | null;
  items: Array<{
    description: string;
    quantity: number;
    price: number;
  }>;
  total: number;
  currency: string;
  bankName?: string | null;
  bankAccount?: string | null;
  bankAccountName?: string | null;
  logoUrl?: string | null;
  plan?: string | null;
  userPlan?: string | null;
  status?: string | null;
  locale?: string | null;
}

async function embedBusinessLogo(pdfDoc: PDFDocument, logoUrl?: string | null) {
  if (!logoUrl || typeof logoUrl !== 'string') {
    return null;
  }

  try {
    let bytes: Uint8Array | null = null;
    let contentType = '';

    if (logoUrl.startsWith('data:image/png;base64,')) {
      const base64 = logoUrl.slice('data:image/png;base64,'.length);
      bytes = Uint8Array.from(Buffer.from(base64, 'base64'));
      contentType = 'image/png';
    } else if (
      logoUrl.startsWith('data:image/jpeg;base64,') ||
      logoUrl.startsWith('data:image/jpg;base64,')
    ) {
      const base64 = logoUrl.replace(/^data:image\/jpe?g;base64,/, '');
      bytes = Uint8Array.from(Buffer.from(base64, 'base64'));
      contentType = 'image/jpeg';
    } else if (/^https?:\/\//i.test(logoUrl)) {
      const res = await fetch(logoUrl);
      if (!res.ok) return null;
      contentType = (res.headers.get('content-type') || '').toLowerCase();
      const arr = await res.arrayBuffer();
      bytes = new Uint8Array(arr);
    }

    if (!bytes || bytes.length === 0) {
      return null;
    }

    if (contentType.includes('png') || logoUrl.toLowerCase().endsWith('.png')) {
      return await pdfDoc.embedPng(bytes);
    }
    if (
      contentType.includes('jpeg') ||
      contentType.includes('jpg') ||
      /\.jpe?g(\?|$)/i.test(logoUrl)
    ) {
      return await pdfDoc.embedJpg(bytes);
    }

    return null;
  } catch {
    return null;
  }
}

export async function generatePDF(data: InvoiceData): Promise<Buffer> {
  try {
    const pdfDoc = await PDFDocument.create();
    const page = pdfDoc.addPage([595, 842]);

    const font = await pdfDoc.embedStandardFont(StandardFonts.Helvetica);
    const fontBold = await pdfDoc.embedStandardFont(StandardFonts.HelveticaBold);

    const { width, height } = page.getSize();
    let y = height - 50;

    const drawText = (text: string, x: number, yPos: number, size: number = 12, bold: boolean = false) => {
      const fontToUse = bold ? fontBold : font;
      page.drawText(text, {
        x,
        y: yPos,
        size,
        font: fontToUse,
        color: rgb(0, 0, 0),
      });
    };

    const effectivePlan = (data.plan || data.userPlan || 'free').toLowerCase().trim();
    if (effectivePlan === 'business' && data.logoUrl) {
      const embeddedLogo = await embedBusinessLogo(pdfDoc, data.logoUrl);
      if (embeddedLogo) {
        const maxW = 120;
        const maxH = 48;
        const dims = embeddedLogo.scale(1);
        const scale = Math.min(maxW / dims.width, maxH / dims.height, 1);
        const drawW = dims.width * scale;
        const drawH = dims.height * scale;
        page.drawImage(embeddedLogo, {
          x: width - 50 - drawW,
          y: height - 50 - drawH,
          width: drawW,
          height: drawH,
        });
      }
    }

    drawText('INVOICE', 50, y, 24, true);
    y -= 30;

    drawText(`Invoice #: ${data.invoiceNumber}`, 50, y, 12, true);
    y -= 20;

    drawText(`Date: ${new Date(data.createdAt).toLocaleDateString()}`, 50, y, 12);
    y -= 30;

    drawText('Bill To:', 50, y, 14, true);
    y -= 20;
    drawText(data.customerName, 50, y, 12);
    y -= 16;
    if (data.customerEmail) {
      drawText(`Email: ${data.customerEmail}`, 50, y, 10);
      y -= 16;
    }
    if (data.customerPhone) {
      drawText(`Phone: ${data.customerPhone}`, 50, y, 10);
      y -= 16;
    }
    y -= 20;

    drawText('Description', 50, y, 12, true);
    drawText('Qty', 350, y, 12, true);
    drawText('Price', 420, y, 12, true);
    drawText('Total', 490, y, 12, true);
    y -= 10;

    page.drawLine({
      start: { x: 50, y: y },
      end: { x: 550, y: y },
      thickness: 1,
      color: rgb(0.5, 0.5, 0.5),
    });
    y -= 15;

    data.items.forEach((item) => {
      const total = item.quantity * item.price;
      drawText(item.description, 50, y, 10);
      drawText(item.quantity.toString(), 350, y, 10);
      drawText(`${data.currency} ${item.price.toFixed(2)}`, 420, y, 10);
      drawText(`${data.currency} ${total.toFixed(2)}`, 490, y, 10);
      y -= 20;
    });

    y -= 10;

    page.drawLine({
      start: { x: 350, y: y },
      end: { x: 550, y: y },
      thickness: 2,
      color: rgb(0.2, 0.2, 0.2),
    });
    y -= 15;

    drawText(`TOTAL: ${data.currency} ${data.total.toFixed(2)}`, 400, y, 16, true);
    y -= 40;

    if (data.bankName) {
      drawText('Payment Information:', 50, y, 12, true);
      y -= 20;
      drawText(`Bank: ${data.bankName}`, 50, y, 10);
      y -= 16;
      if (data.bankAccountName) {
        drawText(`Account Name: ${data.bankAccountName}`, 50, y, 10);
        y -= 16;
      }
      if (data.bankAccount) {
        drawText(`Account Number: ${data.bankAccount}`, 50, y, 10);
        y -= 16;
      }
    }

    const pdfStatus = data.status || 'DRAFT';
    const pdfLocale = data.locale || 'en';
    if (shouldShowFreeInvoiceBranding({ plan: effectivePlan, status: pdfStatus, locale: pdfLocale })) {
      const label = getFreeInvoiceBrandingText(pdfLocale);
      drawText(label, 50, 24, 8, false);
    }

    const pdfBytes = await pdfDoc.save();
    return Buffer.from(pdfBytes);
  } catch (error) {
    console.error('Error generating PDF:', error);
    throw error;
  }
}
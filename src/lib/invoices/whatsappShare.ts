import { InvoiceLocale, normalizeInvoiceLocale } from "@/src/lib/invoices/invoiceQr";

export interface WhatsAppInvoiceItem {
  description?: string;
  quantity?: number;
  price?: number;
}

export interface WhatsAppInvoiceShareInput {
  invoiceNumber: string;
  totalAmount: number | string;
  subtotalAmount?: number | string;
  vatAmount?: number | string;
  taxRate?: number | string;
  currency: string;
  issueDate?: string;
  dueDate?: string;
  clientName?: string;
  clientVat?: string;
  issuerName?: string;
  issuerVat?: string;
  bankName?: string;
  bankAccount?: string;
  bankAccountName?: string;
  items?: WhatsAppInvoiceItem[];
  paymentUrl?: string;
  phone?: string;
  locale?: string;
}

export function sanitizeWhatsAppPhone(rawPhone?: string): string {
  if (!rawPhone) return "";
  let digits = rawPhone.replace(/\D/g, "");
  if (digits.startsWith("00")) {
    digits = digits.slice(2);
  }
  return digits;
}

function formatItemsBlock(items: WhatsAppInvoiceItem[] | undefined, currency: string): string[] {
  if (!Array.isArray(items) || items.length === 0) return [];
  return items
    .filter((it) => it && (it.description || it.quantity || it.price))
    .slice(0, 12)
    .map((it) => {
      const qty = Number(it.quantity ?? 1);
      const price = Number(it.price ?? 0);
      const lineTotal = (qty * price).toFixed(2);
      const desc = (it.description || "-").trim();
      return "- " + desc + " (" + qty + " x " + price.toFixed(2) + " = " + currency + " " + lineTotal + ")";
    });
}

export function buildWhatsAppInvoiceMessage(
  input: WhatsAppInvoiceShareInput
): string {
  const locale: InvoiceLocale = normalizeInvoiceLocale(input.locale);
  const amountText = (input.currency + " " + input.totalAmount).trim();
  const subtotalText =
    input.subtotalAmount !== undefined && input.subtotalAmount !== ""
      ? (input.currency + " " + input.subtotalAmount).trim()
      : "";
  const vatText =
    input.vatAmount !== undefined && input.vatAmount !== ""
      ? (input.currency + " " + input.vatAmount).trim()
      : "";
  const itemLines = formatItemsBlock(input.items, input.currency);

  const bankLines: string[] = [];
  if (input.bankName?.trim()) bankLines.push(input.bankName.trim());
  if (input.bankAccount?.trim()) bankLines.push(input.bankAccount.trim());
  if (input.bankAccountName?.trim()) bankLines.push(input.bankAccountName.trim());

  const hasRate = input.taxRate !== undefined && input.taxRate !== "";

  switch (locale) {
    case "sv": {
      const lines: string[] = [
        input.clientName?.trim() ? "Hej " + input.clientName.trim() + "," : "Hej,",
        "Här kommer faktura #" + input.invoiceNumber + ".",
      ];
      if (input.issuerName?.trim()) lines.push("Avsändare: " + input.issuerName.trim());
      if (input.issuerVat?.trim()) lines.push("Moms/Org.nr: " + input.issuerVat.trim());
      if (input.clientVat?.trim()) lines.push("Kund Org.nr: " + input.clientVat.trim());
      if (input.issueDate?.trim()) lines.push("Fakturadatum: " + input.issueDate.trim());
      if (input.dueDate?.trim()) lines.push("Förfallodatum: " + input.dueDate.trim());
      if (itemLines.length > 0) {
        lines.push("", "Rader:");
        for (const row of itemLines) lines.push(row);
      }
      lines.push("");
      if (subtotalText) lines.push("Delsumma: " + subtotalText);
      if (vatText) {
        lines.push("Moms" + (hasRate ? " (" + input.taxRate + "%)" : "") + ": " + vatText);
      }
      lines.push("Totalt att betala: " + amountText);
      if (bankLines.length > 0) {
        lines.push("", "Bank / Betalning: " + bankLines.join(" | "));
      }
      if (input.paymentUrl?.trim()) {
        lines.push("", "Betalningslänk: " + input.paymentUrl.trim());
      }
      return lines.join("\n").trim();
    }
    case "ar": {
      const lines: string[] = [
        input.clientName?.trim() ? "مرحباً " + input.clientName.trim() + "،" : "مرحباً،",
        "نرسل إليك تفاصيل الفاتورة رقم #" + input.invoiceNumber + ".",
      ];
      if (input.issuerName?.trim()) lines.push("المرسل: " + input.issuerName.trim());
      if (input.issuerVat?.trim()) lines.push("الرقم الضريبي للمرسل: " + input.issuerVat.trim());
      if (input.clientVat?.trim()) lines.push("الرقم الضريبي للعميل: " + input.clientVat.trim());
      if (input.issueDate?.trim()) lines.push("تاريخ الإصدار: " + input.issueDate.trim());
      if (input.dueDate?.trim()) lines.push("تاريخ الاستحقاق: " + input.dueDate.trim());
      if (itemLines.length > 0) {
        lines.push("", "البنود:");
        for (const row of itemLines) lines.push(row);
      }
      lines.push("");
      if (subtotalText) lines.push("المجموع الفرعي: " + subtotalText);
      if (vatText) {
        lines.push("الضريبة" + (hasRate ? " (" + input.taxRate + "%)" : "") + ": " + vatText);
      }
      lines.push("الإجمالي المستحق: " + amountText);
      if (bankLines.length > 0) {
        lines.push("", "بيانات البنك / الدفع: " + bankLines.join(" | "));
      }
      if (input.paymentUrl?.trim()) {
        lines.push("", "رابط الدفع: " + input.paymentUrl.trim());
      }
      return lines.join("\n").trim();
    }
    case "ku": {
      const lines: string[] = [
        input.clientName?.trim() ? "سڵاو " + input.clientName.trim() + "،" : "سڵاو،",
        "ئەمە وردەکاری پسوولەی ژمارە #" + input.invoiceNumber + "ـە.",
      ];
      if (input.issuerName?.trim()) lines.push("نێرەر: " + input.issuerName.trim());
      if (input.issuerVat?.trim()) lines.push("ژمارەی باجی نێرەر: " + input.issuerVat.trim());
      if (input.clientVat?.trim()) lines.push("ژمارەی باجی کڕیار: " + input.clientVat.trim());
      if (input.issueDate?.trim()) lines.push("بەرواری دەرچوون: " + input.issueDate.trim());
      if (input.dueDate?.trim()) lines.push("بەرواری گەیشتن: " + input.dueDate.trim());
      if (itemLines.length > 0) {
        lines.push("", "بابەتەکان:");
        for (const row of itemLines) lines.push(row);
      }
      lines.push("");
      if (subtotalText) lines.push("کۆی لاوەکی: " + subtotalText);
      if (vatText) {
        lines.push("باج" + (hasRate ? " (" + input.taxRate + "%)" : "") + ": " + vatText);
      }
      lines.push("کۆی گشتی: " + amountText);
      if (bankLines.length > 0) {
        lines.push("", "زانیاری بانک / پارەدان: " + bankLines.join(" | "));
      }
      if (input.paymentUrl?.trim()) {
        lines.push("", "بەستەری پارەدان: " + input.paymentUrl.trim());
      }
      return lines.join("\n").trim();
    }
    case "en":
    default: {
      const lines: string[] = [
        input.clientName?.trim() ? "Hello " + input.clientName.trim() + "," : "Hello,",
        "Here are the details for invoice #" + input.invoiceNumber + ".",
      ];
      if (input.issuerName?.trim()) lines.push("From: " + input.issuerName.trim());
      if (input.issuerVat?.trim()) lines.push("Sender VAT/Org: " + input.issuerVat.trim());
      if (input.clientVat?.trim()) lines.push("Client VAT/Org: " + input.clientVat.trim());
      if (input.issueDate?.trim()) lines.push("Issue Date: " + input.issueDate.trim());
      if (input.dueDate?.trim()) lines.push("Due Date: " + input.dueDate.trim());
      if (itemLines.length > 0) {
        lines.push("", "Items:");
        for (const row of itemLines) lines.push(row);
      }
      lines.push("");
      if (subtotalText) lines.push("Subtotal: " + subtotalText);
      if (vatText) {
        lines.push("VAT" + (hasRate ? " (" + input.taxRate + "%)" : "") + ": " + vatText);
      }
      lines.push("Total Due: " + amountText);
      if (bankLines.length > 0) {
        lines.push("", "Bank / Payment: " + bankLines.join(" | "));
      }
      if (input.paymentUrl?.trim()) {
        lines.push("", "Payment Link: " + input.paymentUrl.trim());
      }
      return lines.join("\n").trim();
    }
  }
}

export function buildWhatsAppShareUrl(input: WhatsAppInvoiceShareInput): string {
  const phone = sanitizeWhatsAppPhone(input.phone);
  const message = buildWhatsAppInvoiceMessage(input);
  const encodedText = encodeURIComponent(message);
  return phone
    ? "https://wa.me/" + phone + "?text=" + encodedText
    : "https://wa.me/?text=" + encodedText;
}
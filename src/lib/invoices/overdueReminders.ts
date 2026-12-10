import { InvoiceLocale, normalizeInvoiceLocale } from "@/src/lib/invoices/invoiceQr";
import { sanitizeWhatsAppPhone } from "@/src/lib/invoices/whatsappShare";

export type InvoiceStatus = "DRAFT" | "SENT" | "OVERDUE" | "PAID" | "CANCELLED";

export interface InvoiceOverdueRecord {
  id?: string;
  invoiceNumber: string;
  status: string;
  dueDate?: string | Date | null;
  totalAmount: number | string;
  currency: string;
  clientName?: string;
  clientPhone?: string;
  issuerName?: string;
  paymentUrl?: string;
  locale?: string;
  reminderCount?: number;
  lastReminderSentAt?: string | Date | null;
}

export interface OverdueEvaluation {
  status: InvoiceStatus;
  isOverdue: boolean;
  daysOverdue: number;
  canSendReminder: boolean;
  daysSinceLastReminder: number | null;
  cooldownRemainingDays: number;
}

const MS_PER_DAY = 1000 * 60 * 60 * 24;

function toUtcDayMs(value: string | Date): number | null {
  if (value instanceof Date) {
    if (Number.isNaN(value.getTime())) return null;
    return Date.UTC(value.getUTCFullYear(), value.getUTCMonth(), value.getUTCDate());
  }

  const trimmed = value.trim();
  if (!trimmed) return null;

  const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(trimmed);
  if (isoMatch) {
    const year = Number(isoMatch[1]);
    const month = Number(isoMatch[2]) - 1;
    const day = Number(isoMatch[3]);
    return Date.UTC(year, month, day);
  }

  const parsed = new Date(trimmed);
  if (Number.isNaN(parsed.getTime())) return null;
  return Date.UTC(parsed.getUTCFullYear(), parsed.getUTCMonth(), parsed.getUTCDate());
}

export function normalizeInvoiceStatus(rawStatus: string): InvoiceStatus {
  const upper = (rawStatus || "").trim().toUpperCase();
  if (upper === "PAID") return "PAID";
  if (upper === "CANCELLED" || upper === "CANCELED" || upper === "VOID") return "CANCELLED";
  if (upper === "DRAFT") return "DRAFT";
  if (upper === "OVERDUE") return "OVERDUE";
  return "SENT";
}

export function calculateDaysOverdue(
  dueDate: string | Date | null | undefined,
  referenceDate: Date = new Date()
): number {
  if (!dueDate) return 0;
  const dueMs = toUtcDayMs(dueDate);
  const refMs = toUtcDayMs(referenceDate);
  if (dueMs === null || refMs === null) return 0;

  const diffDays = Math.floor((refMs - dueMs) / MS_PER_DAY);
  return diffDays > 0 ? diffDays : 0;
}

export function evaluateInvoiceOverdue(
  invoice: InvoiceOverdueRecord,
  options?: {
    referenceDate?: Date;
    reminderCooldownDays?: number;
  }
): OverdueEvaluation {
  const referenceDate = options?.referenceDate ?? new Date();
  const cooldownDays = options?.reminderCooldownDays ?? 3;
  const baseStatus = normalizeInvoiceStatus(invoice.status);

  const isClosed = baseStatus === "PAID" || baseStatus === "CANCELLED";
  const daysOverdue = isClosed ? 0 : calculateDaysOverdue(invoice.dueDate, referenceDate);
  const isOverdue = !isClosed && daysOverdue > 0;
  const effectiveStatus: InvoiceStatus = isOverdue
    ? "OVERDUE"
    : baseStatus === "OVERDUE"
      ? "SENT"
      : baseStatus;

  let daysSinceLastReminder: number | null = null;
  let cooldownRemainingDays = 0;

  if (invoice.lastReminderSentAt) {
    const lastMs = toUtcDayMs(invoice.lastReminderSentAt);
    const refMs = toUtcDayMs(referenceDate);
    if (lastMs !== null && refMs !== null) {
      daysSinceLastReminder = Math.max(0, Math.floor((refMs - lastMs) / MS_PER_DAY));
      cooldownRemainingDays = Math.max(0, cooldownDays - daysSinceLastReminder);
    }
  }

  const canSendReminder = isOverdue && cooldownRemainingDays === 0;

  return {
    status: effectiveStatus,
    isOverdue,
    daysOverdue,
    canSendReminder,
    daysSinceLastReminder,
    cooldownRemainingDays,
  };
}

export function buildPaymentReminderMessage(
  invoice: InvoiceOverdueRecord,
  daysOverdue: number
): string {
  const locale: InvoiceLocale = normalizeInvoiceLocale(invoice.locale);
  const amountText = `${invoice.totalAmount} ${invoice.currency}`.trim();
  const safeDays = Math.max(1, Math.floor(daysOverdue));
  const linkPart = invoice.paymentUrl?.trim() ? `\n${invoice.paymentUrl.trim()}` : "";
  const senderPart = invoice.issuerName?.trim() ? `\n${invoice.issuerName.trim()}` : "";

  switch (locale) {
    case "sv": {
      const greeting = invoice.clientName ? `Hej ${invoice.clientName},` : "Hej,";
      return [
        `${greeting} en vänlig påminnelse om att faktura #${invoice.invoiceNumber} är förfallen med ${safeDays} dag(ar).`,
        `Belopp: ${amountText}`,
      ]
        .join("\n")
        .concat(linkPart, senderPart);
    }
    case "ar": {
      const greeting = invoice.clientName ? `مرحباً ${invoice.clientName}،` : "مرحباً،";
      return [
        `${greeting} تذكير بأن الفاتورة رقم #${invoice.invoiceNumber} متأخرة عن موعد الاستحقاق منذ ${safeDays} يوم/أيام.`,
        `المبلغ: ${amountText}`,
      ]
        .join("\n")
        .concat(linkPart, senderPart);
    }
    case "ku": {
      const greeting = invoice.clientName ? `سڵاو ${invoice.clientName}،` : "سڵاو،";
      return [
        `${greeting} ئەمە بیرخستنەوەیە کە پسوولەی ژمارە #${invoice.invoiceNumber} بە ${safeDays} ڕۆژ دواکەوتووە.`,
        `بڕی پارە: ${amountText}`,
      ]
        .join("\n")
        .concat(linkPart, senderPart);
    }
    case "en":
    default: {
      const greeting = invoice.clientName ? `Hello ${invoice.clientName},` : "Hello,";
      return [
        `${greeting} friendly reminder that invoice #${invoice.invoiceNumber} is ${safeDays} day(s) overdue.`,
        `Amount: ${amountText}`,
      ]
        .join("\n")
        .concat(linkPart, senderPart);
    }
  }
}

export function buildReminderWhatsAppUrl(
  invoice: InvoiceOverdueRecord,
  daysOverdue: number
): string {
  const phone = sanitizeWhatsAppPhone(invoice.clientPhone);
  const text = encodeURIComponent(buildPaymentReminderMessage(invoice, daysOverdue));
  return phone ? `https://wa.me/${phone}?text=${text}` : `https://wa.me/?text=${text}`;
}

export function recordReminderSent(
  invoice: InvoiceOverdueRecord,
  sentAt: Date = new Date()
): InvoiceOverdueRecord {
  return {
    ...invoice,
    status: invoice.status === "PAID" ? "PAID" : "OVERDUE",
    reminderCount: (invoice.reminderCount ?? 0) + 1,
    lastReminderSentAt: sentAt.toISOString(),
  };
}
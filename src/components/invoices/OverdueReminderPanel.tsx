"use client";

import React from "react";
import { InvoiceLocale, isRtlInvoiceLocale, normalizeInvoiceLocale } from "@/src/lib/invoices/invoiceQr";
import {
  buildReminderWhatsAppUrl,
  evaluateInvoiceOverdue,
  InvoiceOverdueRecord,
} from "@/src/lib/invoices/overdueReminders";

interface OverdueReminderPanelProps {
  invoice: InvoiceOverdueRecord;
  locale?: string;
  cooldownDays?: number;
  onMarkReminderSent?: (invoice: InvoiceOverdueRecord) => void;
  className?: string;
}

const LABELS: Record<
  InvoiceLocale,
  {
    overduePrefix: string;
    daysSuffix: string;
    sendReminder: string;
    cooldownPrefix: string;
    remindersSent: string;
  }
> = {
  en: {
    overduePrefix: "Overdue by",
    daysSuffix: "day(s)",
    sendReminder: "Send WhatsApp Reminder",
    cooldownPrefix: "Next reminder in",
    remindersSent: "Reminders sent",
  },
  sv: {
    overduePrefix: "Förfallen med",
    daysSuffix: "dag(ar)",
    sendReminder: "Skicka påminnelse via WhatsApp",
    cooldownPrefix: "Nästa påminnelse om",
    remindersSent: "Påminnelser skickade",
  },
  ar: {
    overduePrefix: "متأخرة منذ",
    daysSuffix: "يوم/أيام",
    sendReminder: "إرسال تذكير عبر واتساب",
    cooldownPrefix: "التذكير التالي بعد",
    remindersSent: "التذكيرات المرسلة",
  },
  ku: {
    overduePrefix: "دواکەوتووە بە",
    daysSuffix: "ڕۆژ",
    sendReminder: "ناردنی بیرخستنەوە بە وەتسئەپ",
    cooldownPrefix: "بیرخستنەوەی داهاتوو لە",
    remindersSent: "بیرخستنەوەی نێردراو",
  },
};

export function OverdueReminderPanel({
  invoice,
  locale,
  cooldownDays = 3,
  onMarkReminderSent,
  className = "",
}: OverdueReminderPanelProps) {
  const resolvedLocale = normalizeInvoiceLocale(locale ?? invoice.locale);
  const rtl = isRtlInvoiceLocale(resolvedLocale);
  const t = LABELS[resolvedLocale];

  const evalResult = evaluateInvoiceOverdue(invoice, {
    reminderCooldownDays: cooldownDays,
  });

  if (!evalResult.isOverdue) {
    return null;
  }

  const reminderUrl = buildReminderWhatsAppUrl(invoice, evalResult.daysOverdue);

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`flex flex-wrap items-center justify-between gap-3 rounded-lg border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-amber-950 ${className}`}
    >
      <div className="flex flex-col gap-0.5 text-sm">
        <span className="font-semibold">
          {t.overduePrefix} {evalResult.daysOverdue} {t.daysSuffix}
        </span>
        <span className="text-xs text-amber-800">
          {t.remindersSent}: {invoice.reminderCount ?? 0}
          {!evalResult.canSendReminder && evalResult.cooldownRemainingDays > 0
            ? ` · ${t.cooldownPrefix} ${evalResult.cooldownRemainingDays} ${t.daysSuffix}`
            : ""}
        </span>
      </div>

      {evalResult.canSendReminder ? (
        <a
          href={reminderUrl}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => onMarkReminderSent?.(invoice)}
          className="inline-flex items-center justify-center rounded-md bg-amber-700 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-amber-800"
        >
          {t.sendReminder}
        </a>
      ) : null}
    </div>
  );
}
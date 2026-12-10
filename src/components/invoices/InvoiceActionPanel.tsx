"use client";

import React, { useState } from "react";
import { InvoiceQrCode } from "@/src/components/invoices/InvoiceQrCode";
import { WhatsAppShareButton } from "@/src/components/invoices/WhatsAppShareButton";
import { OverdueReminderPanel } from "@/src/components/invoices/OverdueReminderPanel";
import {
  InvoiceOverdueRecord,
  recordReminderSent,
} from "@/src/lib/invoices/overdueReminders";
import {
  isRtlInvoiceLocale,
  normalizeInvoiceLocale,
} from "@/src/lib/invoices/invoiceQr";

export interface DashboardInvoiceItem extends InvoiceOverdueRecord {
  id: string;
}

interface InvoiceActionPanelProps {
  invoice: DashboardInvoiceItem;
  locale?: string;
  onInvoiceUpdated?: (updated: DashboardInvoiceItem) => void;
}

export function InvoiceActionPanel({
  invoice,
  locale,
  onInvoiceUpdated,
}: InvoiceActionPanelProps) {
  const [currentInvoice, setCurrentInvoice] =
    useState<DashboardInvoiceItem>(invoice);

  const resolvedLocale = normalizeInvoiceLocale(locale ?? currentInvoice.locale);
  const rtl = isRtlInvoiceLocale(resolvedLocale);
  const dueDateStr =
    currentInvoice.dueDate instanceof Date
      ? currentInvoice.dueDate.toISOString().slice(0, 10)
      : currentInvoice.dueDate ?? undefined;

  function handleReminderSent(target: InvoiceOverdueRecord) {
    const updated = recordReminderSent(target) as DashboardInvoiceItem;
    setCurrentInvoice(updated);
    onInvoiceUpdated?.(updated);
  }

  return (
    <section
      dir={rtl ? "rtl" : "ltr"}
      className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm"
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
            #{currentInvoice.invoiceNumber}
          </p>
          <p className="text-lg font-bold text-slate-900">
            {currentInvoice.totalAmount} {currentInvoice.currency}
          </p>
          {currentInvoice.clientName ? (
            <p className="text-sm text-slate-600">
              {currentInvoice.clientName}
            </p>
          ) : null}
          {dueDateStr ? (
            <p className="text-xs text-slate-500">{dueDateStr}</p>
          ) : null}
        </div>

        <InvoiceQrCode
          invoiceNumber={currentInvoice.invoiceNumber}
          totalAmount={currentInvoice.totalAmount}
          currency={currentInvoice.currency}
          dueDate={dueDateStr}
          issuerName={currentInvoice.issuerName}
          paymentUrl={currentInvoice.paymentUrl}
          locale={resolvedLocale}
          size={128}
        />
      </div>

      <OverdueReminderPanel
        invoice={currentInvoice}
        locale={resolvedLocale}
        onMarkReminderSent={handleReminderSent}
      />

      <div className="flex flex-wrap items-center gap-3 pt-1">
        <WhatsAppShareButton
          invoiceNumber={currentInvoice.invoiceNumber}
          totalAmount={currentInvoice.totalAmount}
          currency={currentInvoice.currency}
          dueDate={dueDateStr}
          clientName={currentInvoice.clientName}
          issuerName={currentInvoice.issuerName}
          paymentUrl={currentInvoice.paymentUrl}
          phone={currentInvoice.clientPhone}
          locale={resolvedLocale}
        />
      </div>
    </section>
  );
}
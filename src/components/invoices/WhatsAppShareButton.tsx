"use client";

import React from "react";
import {
  InvoiceLocale,
  isRtlInvoiceLocale,
  normalizeInvoiceLocale,
} from "@/src/lib/invoices/invoiceQr";
import {
  buildWhatsAppShareUrl,
  WhatsAppInvoiceShareInput,
} from "@/src/lib/invoices/whatsappShare";

interface WhatsAppShareButtonProps extends WhatsAppInvoiceShareInput {
  label?: string;
  className?: string;
}

const SHARE_LABELS: Record<InvoiceLocale, string> = {
  en: "Share on WhatsApp",
  sv: "Dela på WhatsApp",
  ar: "مشاركة عبر واتساب",
  ku: "هاوبەشکردن لە وەتسئەپ",
};

export function WhatsAppShareButton({
  invoiceNumber,
  totalAmount,
  currency,
  dueDate,
  clientName,
  issuerName,
  paymentUrl,
  phone,
  locale,
  label,
  className = "",
}: WhatsAppShareButtonProps) {
  const resolvedLocale = normalizeInvoiceLocale(locale);
  const rtl = isRtlInvoiceLocale(resolvedLocale);
  const buttonText = label ?? SHARE_LABELS[resolvedLocale];

  const shareUrl = buildWhatsAppShareUrl({
    invoiceNumber,
    totalAmount,
    currency,
    dueDate,
    clientName,
    issuerName,
    paymentUrl,
    phone,
    locale: resolvedLocale,
  });

  return (
    <a
      href={shareUrl}
      target="_blank"
      rel="noopener noreferrer"
      dir={rtl ? "rtl" : "ltr"}
      className={`inline-flex items-center justify-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-sm font-medium text-white transition hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 ${className}`}
    >
      <span>{buttonText}</span>
    </a>
  );
}
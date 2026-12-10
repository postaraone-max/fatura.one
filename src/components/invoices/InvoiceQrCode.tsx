"use client";

import React from "react";
import {
  InvoiceLocale,
  isRtlInvoiceLocale,
  normalizeInvoiceLocale,
} from "@/src/lib/invoices/invoiceQr";
import { useInvoiceQrDataUrl } from "@/src/lib/invoices/useInvoiceQrDataUrl";

export interface InvoiceQrCodeProps {
  invoiceNumber: string;
  totalAmount: number | string;
  currency: string;
  dueDate?: string;
  issuerName?: string;
  paymentUrl?: string;
  locale?: string;
  size?: number;
  className?: string;
}

const QR_LABELS: Record<InvoiceLocale, { heading: string; loading: string; alt: string }> = {
  en: {
    heading: "Invoice QR",
    loading: "Generating QR...",
    alt: "QR code for invoice",
  },
  sv: {
    heading: "Faktura-QR",
    loading: "Skapar QR...",
    alt: "QR-kod för faktura",
  },
  ar: {
    heading: "رمز QR للفاتورة",
    loading: "جاري إنشاء الرمز...",
    alt: "رمز QR للفاتورة",
  },
  ku: {
    heading: "کۆدی QR بۆ پسوولە",
    loading: "دروستکردنی QR...",
    alt: "کۆدی QR بۆ پسوولە",
  },
};

export function InvoiceQrCode({
  invoiceNumber,
  totalAmount,
  currency,
  dueDate,
  issuerName,
  paymentUrl,
  locale,
  size = 144,
  className = "",
}: InvoiceQrCodeProps) {
  const resolvedLocale = normalizeInvoiceLocale(locale);
  const rtl = isRtlInvoiceLocale(resolvedLocale);
  const labels = QR_LABELS[resolvedLocale];

  const qrDataUrl = useInvoiceQrDataUrl(
    {
      invoiceNumber,
      totalAmount,
      currency,
      dueDate,
      issuerName,
      paymentUrl,
      locale: resolvedLocale,
    },
    size
  );

  return (
    <div
      dir={rtl ? "rtl" : "ltr"}
      className={`flex flex-col items-center justify-center rounded-lg border border-slate-200 bg-slate-50 p-2.5 text-center ${className}`}
    >
      <span className="mb-1.5 text-xs font-medium text-slate-700">
        {labels.heading} #{invoiceNumber}
      </span>
      {qrDataUrl ? (
        <img
          src={qrDataUrl}
          alt={`${labels.alt} ${invoiceNumber}`}
          width={size}
          height={size}
          className="rounded bg-white p-1"
        />
      ) : (
        <div
          style={{ width: size, height: size }}
          className="flex items-center justify-center rounded bg-white text-xs text-slate-400"
        >
          {labels.loading}
        </div>
      )}
    </div>
  );
}
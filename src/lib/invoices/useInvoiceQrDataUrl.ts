"use client";

import { useEffect, useState } from "react";
import {
  generateInvoiceQrDataUrl,
  InvoiceQrInput,
  normalizeInvoiceLocale,
} from "@/src/lib/invoices/invoiceQr";

export function useInvoiceQrDataUrl(input: InvoiceQrInput, size = 220): string {
  const [qrDataUrl, setQrDataUrl] = useState<string>("");
  const resolvedLocale = normalizeInvoiceLocale(input.locale);

  useEffect(() => {
    let active = true;

    generateInvoiceQrDataUrl(
      {
        invoiceNumber: input.invoiceNumber,
        totalAmount: input.totalAmount,
        currency: input.currency,
        dueDate: input.dueDate,
        issuerName: input.issuerName,
        paymentUrl: input.paymentUrl,
        locale: resolvedLocale,
      },
      size
    )
      .then((url: string) => {
        if (active) {
          setQrDataUrl(url);
        }
      })
      .catch(() => {
        if (active) {
          setQrDataUrl("");
        }
      });

    return () => {
      active = false;
    };
  }, [
    input.invoiceNumber,
    input.totalAmount,
    input.currency,
    input.dueDate,
    input.issuerName,
    input.paymentUrl,
    resolvedLocale,
    size,
  ]);

  return qrDataUrl;
}
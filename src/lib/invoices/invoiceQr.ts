import QRCode from "qrcode";

export type InvoiceLocale = "en" | "sv" | "ar" | "ku";

export interface InvoiceQrInput {
  invoiceNumber: string;
  totalAmount: number | string;
  currency: string;
  dueDate?: string;
  issuerName?: string;
  paymentUrl?: string;
  locale?: InvoiceLocale;
}

export function normalizeInvoiceLocale(locale?: string): InvoiceLocale {
  if (locale === "sv" || locale === "ar" || locale === "ku") {
    return locale;
  }
  return "en";
}

export function isRtlInvoiceLocale(locale?: string): boolean {
  const normalized = normalizeInvoiceLocale(locale);
  return normalized === "ar" || normalized === "ku";
}

export function buildInvoiceQrPayload(input: InvoiceQrInput): string {
  const trimmedUrl = input.paymentUrl?.trim();
  if (trimmedUrl) {
    return trimmedUrl;
  }

  const locale = normalizeInvoiceLocale(input.locale);
  return [
    `INV:${input.invoiceNumber}`,
    `AMT:${input.totalAmount} ${input.currency}`,
    input.dueDate ? `DUE:${input.dueDate}` : "",
    input.issuerName ? `ISSUER:${input.issuerName}` : "",
    `LOCALE:${locale}`,
  ]
    .filter(Boolean)
    .join(" | ");
}

export async function generateInvoiceQrDataUrl(
  input: InvoiceQrInput,
  size = 180
): Promise<string> {
  const payload = buildInvoiceQrPayload(input);
  return QRCode.toDataURL(payload, {
    width: size,
    margin: 1,
    errorCorrectionLevel: "M",
    color: {
      dark: "#0F172A",
      light: "#FFFFFF",
    },
  });
}
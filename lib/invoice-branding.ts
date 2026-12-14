export type InvoiceBrandingLocale = "en" | "sv" | "ar" | "ku";

export interface InvoiceBrandingInput {
  plan?: string | null;
  status?: string | null;
  locale?: string | null;
}

const BRANDING_TEXT: Record<InvoiceBrandingLocale, string> = {
  en: "Generated with fatura.one",
  sv: "Skapad med fatura.one",
  ar: "تم الإنشاء عبر fatura.one",
  ku: "بەرهەمهێنراوە لە ڕێگەی fatura.one",
};

function normalizeBrandingLocale(raw?: string | null): InvoiceBrandingLocale {
  const value = (raw || "en").toLowerCase().trim();
  if (value === "sv" || value === "ar" || value === "ku" || value === "en") {
    return value;
  }
  return "en";
}

export function shouldShowFreeInvoiceBranding(input: InvoiceBrandingInput): boolean {
  const normalizedPlan = (input.plan || "free").toLowerCase().trim();
  const normalizedStatus = (input.status || "DRAFT").toUpperCase().trim();
  return normalizedPlan !== "pro" && normalizedPlan !== "business" && normalizedStatus !== "PAID";
}

export function getFreeInvoiceBrandingText(locale?: string | null): string {
  return BRANDING_TEXT[normalizeBrandingLocale(locale)];
}
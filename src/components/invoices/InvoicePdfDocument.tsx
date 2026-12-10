import React from "react";
import {
  Document,
  Image as PdfImage,
  Page,
  StyleSheet,
  Text,
  View,
} from "@react-pdf/renderer";
import {
  InvoiceLocale,
  isRtlInvoiceLocale,
  normalizeInvoiceLocale,
} from "@/src/lib/invoices/invoiceQr";

export interface InvoicePdfData {
  invoiceNumber: string;
  totalAmount: number | string;
  currency: string;
  dueDate?: string;
  clientName?: string;
  issuerName?: string;
  paymentUrl?: string;
  locale?: string;
  qrDataUrl?: string;
}

const PDF_CAPTIONS: Record<
  InvoiceLocale,
  { title: string; scan: string; due: string; total: string }
> = {
  en: {
    title: "INVOICE",
    scan: "Scan to view or pay invoice",
    due: "Due Date",
    total: "Total",
  },
  sv: {
    title: "FAKTURA",
    scan: "Skanna för att visa eller betala faktura",
    due: "Förfallodatum",
    total: "Totalt",
  },
  ar: {
    title: "فاتورة",
    scan: "امسح الرمز لعرض الفاتورة أو دفعها",
    due: "تاريخ الاستحقاق",
    total: "الإجمالي",
  },
  ku: {
    title: "پسوولە",
    scan: "بۆ بینین یان دانی پسوولە سکانی بکە",
    due: "بەرواری گەیشتن",
    total: "کۆی گشتی",
  },
};

const styles = StyleSheet.create({
  page: {
    padding: 32,
    fontSize: 11,
    color: "#0F172A",
    backgroundColor: "#FFFFFF",
  },
  footerRow: {
    marginTop: 24,
    paddingTop: 14,
    borderTopWidth: 1,
    borderTopColor: "#E2E8F0",
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
  },
  metaBlock: {
    flex: 1,
    gap: 4,
  },
  qrBox: {
    width: 108,
    alignItems: "center",
    padding: 6,
    borderWidth: 1,
    borderColor: "#E2E8F0",
    borderRadius: 6,
    backgroundColor: "#FFFFFF",
  },
  qrImage: {
    width: 88,
    height: 88,
  },
  qrCaption: {
    marginTop: 4,
    fontSize: 8,
    color: "#475569",
    textAlign: "center",
  },
  qrNumber: {
    marginTop: 2,
    fontSize: 8,
    color: "#64748B",
  },
});

export function InvoicePdfDocument({ invoice }: { invoice: InvoicePdfData }) {
  const locale = normalizeInvoiceLocale(invoice.locale);
  const rtl = isRtlInvoiceLocale(locale);
  const t = PDF_CAPTIONS[locale];

  return (
    <Document>
      <Page size="A4" style={styles.page}>
        <View>
          <Text
            style={{
              fontSize: 18,
              fontWeight: 700,
              textAlign: rtl ? "right" : "left",
            }}
          >
            {t.title} #{invoice.invoiceNumber}
          </Text>
          {invoice.issuerName ? (
            <Text
              style={{ marginTop: 4, textAlign: rtl ? "right" : "left" }}
            >
              {invoice.issuerName}
            </Text>
          ) : null}
          {invoice.clientName ? (
            <Text
              style={{ marginTop: 2, textAlign: rtl ? "right" : "left" }}
            >
              {invoice.clientName}
            </Text>
          ) : null}
        </View>

        <View
          style={[
            styles.footerRow,
            rtl ? { flexDirection: "row-reverse" } : {},
          ]}
        >
          <View style={styles.metaBlock}>
            <Text style={{ textAlign: rtl ? "right" : "left" }}>
              {t.total}: {invoice.totalAmount} {invoice.currency}
            </Text>
            {invoice.dueDate ? (
              <Text style={{ textAlign: rtl ? "right" : "left" }}>
                {t.due}: {invoice.dueDate}
              </Text>
            ) : null}
          </View>

          {invoice.qrDataUrl ? (
            <View style={styles.qrBox}>
              <PdfImage src={invoice.qrDataUrl} style={styles.qrImage} />
              <Text style={styles.qrCaption}>{t.scan}</Text>
              <Text style={styles.qrNumber}>#{invoice.invoiceNumber}</Text>
            </View>
          ) : null}
        </View>
      </Page>
    </Document>
  );
}
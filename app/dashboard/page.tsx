"use client";

import { OfflineIndicator } from "@/src/components/OfflineIndicator";
import { UserNav } from "@/src/components/UserNav";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { useLanguage } from "@/context/LanguageContext";
import { InvoiceQrCode } from "@/src/components/invoices/InvoiceQrCode";
import { buildWhatsAppShareUrl } from "@/src/lib/invoices/whatsappShare";

interface InvoiceItem {
  id: string;
  invoiceNumber: string;
  total: number;
  currency: string;
  status: string;
  dueDate: string;
  publicToken?: string;
  viewCount?: number;
  viewedAt?: string | null;
  lastViewedAt?: string | null;
  customerPhone?: string;
  client?: { name: string; phone?: string };
}

interface DashboardProps {
  initialLocale?: string;
}

export default function DashboardPage({ initialLocale }: DashboardProps = {}) {
  const { data: session, status } = useSession();
  const langContext = useLanguage() as any;
  const [activeLang, setActiveLang] = useState<string>(initialLocale || "en");
  const [invoices, setInvoices] = useState<InvoiceItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [activeQrInvoice, setActiveQrInvoice] = useState<InvoiceItem | null>(null);

  useEffect(() => {
    const ctxLang = langContext?.language || langContext?.locale;
    const stored = typeof window !== "undefined" ? localStorage.getItem("fatura_locale") : null;
    const pathLang = typeof window !== "undefined" && window.location.pathname.startsWith("/ar") ? "ar"
      : typeof window !== "undefined" && window.location.pathname.startsWith("/ku") ? "ku"
      : typeof window !== "undefined" && window.location.pathname.startsWith("/sv") ? "sv" : null;
    setActiveLang(initialLocale || pathLang || stored || ctxLang || "en");
  }, [langContext]);

  useEffect(() => {
    if (status === "authenticated") {
      fetch("/api/invoices")
        .then((res) => res.json())
        .then((data) => {
          if (Array.isArray(data)) setInvoices(data);
          setLoading(false);
        })
        .catch((err) => {
          console.error("Dashboard invoices fetch failed:", err);
          setLoading(false);
        });
    } else if (status === "unauthenticated") {
      setLoading(false);
    }
  }, [status]);

  const isRTL = activeLang === "ar" || activeLang === "ku";
  const now = new Date();

  const totalInvoiced = invoices.reduce((acc, curr) => acc + (Number(curr.total) || 0), 0);
  const unpaidCount = invoices.filter((i) => i.status !== "PAID").length;

  return (
    <div dir={isRTL ? "rtl" : "ltr"} className={`min-h-screen p-6 bg-slate-50 text-slate-900 ${isRTL ? "font-arabic" : ""}`}>
      <div className="max-w-6xl mx-auto space-y-6">
        {/* Navigation & User Header */}
              {/* SaaS Global Header */}
{/* Metric Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Total Invoiced</h2>
            <p className="text-2xl font-bold mt-2">{totalInvoiced.toFixed(2)} SEK</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Unpaid Invoices</h2>
            <p className="text-2xl font-bold mt-2 text-amber-600">{unpaidCount}</p>
          </div>
          <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm">
            <h2 className="text-xs uppercase tracking-wider text-slate-500 font-semibold">Total Invoices</h2>
            <p className="text-2xl font-bold mt-2">{invoices.length}</p>
          </div>
        </div>

        {/* Invoice List & Actions */}
        <section className="bg-white rounded-xl border border-slate-200 shadow-sm p-6">
          <h2 className="text-lg font-bold mb-4">Invoices & Actions</h2>
          {loading ? (
            <p className="text-slate-500">Loading invoices...</p>
          ) : invoices.length === 0 ? (
            <div className="text-center py-8 text-slate-500">
              <p>No invoices found.</p>
              <Link href={`/${activeLang}/invoice/new`} className="text-blue-600 hover:underline mt-2 inline-block">
                Create your first invoice
              </Link>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 text-slate-500 font-medium">
                    <th className="py-3 px-2">Invoice #</th>
                    <th className="py-3 px-2">Client</th>
                    <th className="py-3 px-2">Due Date</th>
                    <th className="py-3 px-2">Total</th>
                    <th className="py-3 px-2">Overdue Status</th>
                    <th className="py-3 px-2">Views</th>
                    <th className="py-3 px-2 text-right">Quick Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {invoices.map((inv) => {
                    const isOverdue = inv.dueDate && new Date(inv.dueDate) < now && inv.status !== "PAID";
                    const clientPhone = inv.client?.phone || inv.customerPhone || "";
                    const smartUrl = "https://www.fatura.one/i/" + encodeURIComponent(inv.publicToken || inv.id);
                    const shareUrl = buildWhatsAppShareUrl({
                      phone: clientPhone,
                      invoiceNumber: inv.invoiceNumber,
                      totalAmount: Number(inv.total) || 0,
                      currency: inv.currency || "SEK",
                      dueDate: inv.dueDate,
                      paymentUrl: smartUrl,
                      locale: activeLang as any
                    });

                    return (
                      <tr key={inv.id} className="border-b border-slate-100 hover:bg-slate-50">
                        <td className="py-3 px-2 font-semibold">
                          <Link href={`/invoice/${inv.id}/view`} className="text-blue-600 hover:underline">
                            {inv.invoiceNumber}
                          </Link>
                        </td>
                        <td className="py-3 px-2">{inv.client?.name || "—"}</td>
                        <td className="py-3 px-2">{inv.dueDate ? new Date(inv.dueDate).toLocaleDateString() : "—"}</td>
                        <td className="py-3 px-2 font-bold">{Number(inv.total).toFixed(2)} {inv.currency || "SEK"}</td>
                        <td className="py-3 px-2 text-xs text-slate-600">{(inv.viewCount ?? 0) > 0 ? ("Viewed (" + (inv.viewCount ?? 0) + ")") : "Unopened"}</td>
                        <td className="py-3 px-2">
                          {isOverdue ? (
                            <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-red-100 text-red-700">
                              OVERDUE
                            </span>
                          ) : (
                            <span className="inline-block px-2 py-0.5 rounded text-xs font-semibold bg-emerald-100 text-emerald-700">
                              {inv.status}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-2 text-right space-x-2">
                          {/* WhatsApp Connection */}
                          {shareUrl ? (
                            <a
                              href={shareUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="inline-block px-2 py-1 bg-emerald-600 text-white rounded text-xs hover:bg-emerald-700"
                            >
                              WhatsApp
                            </a>
                          ) : null}

                          {/* QR Code Action */}
                          <button
                            onClick={() => setActiveQrInvoice(inv)}
                            className="inline-block px-2 py-1 bg-slate-800 text-white rounded text-xs hover:bg-slate-900"
                          >
                            QR Code
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        {/* QR Code Modal */}
        {activeQrInvoice && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50">
            <div className="bg-white rounded-xl p-6 max-w-sm w-full shadow-xl relative text-center">
              <h3 className="text-lg font-bold mb-2">Invoice QR Code</h3>
              <p className="text-xs text-slate-500 mb-4">{activeQrInvoice.invoiceNumber}</p>
              <div className="flex justify-center my-4">
                <div className="p-4 bg-slate-100 rounded text-xs break-all">
                  <InvoiceQrCode invoiceNumber={activeQrInvoice.invoiceNumber} totalAmount={Number(activeQrInvoice.total) || 0} currency={activeQrInvoice.currency || "SEK"} dueDate={activeQrInvoice.dueDate} paymentUrl={"https://www.fatura.one/i/" + encodeURIComponent(activeQrInvoice.publicToken || activeQrInvoice.id)} locale={activeLang} size={144} />
                </div>
              </div>
              <button
                onClick={() => setActiveQrInvoice(null)}
                className="w-full mt-4 py-2 bg-slate-200 text-slate-800 rounded-lg text-sm font-medium hover:bg-slate-300"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}









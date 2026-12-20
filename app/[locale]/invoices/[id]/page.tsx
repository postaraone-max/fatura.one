'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { SyncToFortnoxButton } from "@/components/SyncToFortnoxButton";

interface InvoiceItem {
  description: string;
  quantity: number | string;
  price: number | string;
}

interface Invoice {
  id: string;
  senderName?: string;
  senderVatNumber?: string;
  senderAddress?: string;
  senderEmail?: string;
  senderPhone?: string;
  client?: string;
  clientName?: string;
  clientVatNumber?: string;
  clientAddress?: string;
  clientEmail?: string;
  clientPhone?: string;
  bankName?: string;
  bankAccount?: string;
  bankAccountName?: string;
  currency?: string;
  subtotal?: number;
  taxRate?: number;
  vatAmount?: number;
  amount?: number;
  total?: number;
  date?: string;
  dueDate?: string;
  status: string;
  type?: string;
  items: InvoiceItem[];
  createdAt?: string;
}

export default function InvoiceDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { t } = useLanguage();

  const [invoice, setInvoice] = useState<Invoice | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);
  const [locale, setLocale] = useState('en');
  const [invoiceId, setInvoiceId] = useState('');
  const [downloading, setDownloading] = useState(false);

  useEffect(() => {
    const path = typeof window !== 'undefined' ? window.location.pathname : '';
    const segments = path.split('/').filter(Boolean);
    const paramLocale = typeof params?.locale === 'string' ? params.locale : '';
    const paramId = typeof params?.id === 'string' ? params.id : '';

    const resolvedLocale = paramLocale || segments[0] || 'en';
    const resolvedId = paramId || segments[2] || '';

    setLocale(resolvedLocale);
    setInvoiceId(resolvedId);

    try {
      const stored = localStorage.getItem('invoices');
      if (!stored) {
        setError(true);
        setLoading(false);
        return;
      }

      const invoices: Invoice[] = JSON.parse(stored);
      if (!Array.isArray(invoices) || invoices.length === 0) {
        setError(true);
        setLoading(false);
        return;
      }

      const found = invoices.find((inv) => inv.id === resolvedId) || invoices[0];
      if (found) {
        setInvoice(found);
      } else {
        setError(true);
      }
    } catch (err) {
      console.error('Error loading invoice:', err);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, [params]);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'paid':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
      case 'draft':
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300';
    }
  };

  const computeTotals = (inv: Invoice) => {
    const itemsSubtotal = (inv.items || []).reduce((sum, item) => {
      const q = parseFloat(String(item.quantity)) || 0;
      const p = parseFloat(String(item.price)) || 0;
      return sum + q * p;
    }, 0);

    const subtotal =
      typeof inv.subtotal === 'number' && !Number.isNaN(inv.subtotal)
        ? inv.subtotal
        : itemsSubtotal;

    const existingGross =
      typeof inv.total === 'number' && !Number.isNaN(inv.total)
        ? inv.total
        : typeof inv.amount === 'number' && !Number.isNaN(inv.amount)
        ? inv.amount
        : subtotal;

    let taxRate = typeof inv.taxRate === 'number' && !Number.isNaN(inv.taxRate) ? inv.taxRate : 25;
    if ((inv.taxRate === undefined || inv.taxRate === null) && subtotal > 0 && existingGross > subtotal) {
      const inferred = Math.round(((existingGross - subtotal) / subtotal) * 100);
      if ([25, 15, 12, 6, 0].includes(inferred)) {
        taxRate = inferred;
      } else {
        taxRate = Number((((existingGross - subtotal) / subtotal) * 100).toFixed(1));
      }
    }

    const vatAmount =
      typeof inv.vatAmount === 'number' && !Number.isNaN(inv.vatAmount)
        ? inv.vatAmount
        : subtotal * (taxRate / 100);

    const grossTotal =
      typeof inv.total === 'number' || typeof inv.amount === 'number'
        ? existingGross
        : subtotal + vatAmount;

    return { subtotal, taxRate, vatAmount, grossTotal };
  };

  const handleDownloadPDF = async () => {
    if (!invoice) return;
    setDownloading(true);
    const currency = invoice.currency || 'USD';
    const { subtotal, taxRate, vatAmount, grossTotal } = computeTotals(invoice);
    const clientName = invoice.clientName || invoice.client || 'Client';

    try {
      const response = await fetch('/api/invoices/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          locale,
          invoiceNumber: invoice.id,
          date: invoice.date || new Date().toISOString().split('T')[0],
          dueDate: invoice.dueDate || '',
          currency,
          senderName: invoice.senderName || '',
          senderVatNumber: invoice.senderVatNumber || '',
          senderAddress: invoice.senderAddress || '',
          senderEmail: invoice.senderEmail || '',
          senderPhone: invoice.senderPhone || '',
          customerName: clientName,
          customerVatNumber: invoice.clientVatNumber || '',
          customerAddress: invoice.clientAddress || '',
          customerEmail: invoice.clientEmail || '',
          customerPhone: invoice.clientPhone || '',
          bankName: invoice.bankName || '',
          bankAccount: invoice.bankAccount || '',
          bankAccountName: invoice.bankAccountName || '',
          subtotal,
          taxRate,
          vatAmount,
          total: grossTotal,
          items: (invoice.items || []).map((item) => ({
            description: item.description,
            quantity: parseFloat(String(item.quantity)) || 0,
            price: parseFloat(String(item.price)) || 0,
          })),
        }),
      });

      if (response.ok) {
        const blob = await response.blob();
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${invoice.id}.pdf`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
      } else {
        window.print();
      }
    } catch (err) {
      console.error('PDF download failed:', err);
      window.print();
    } finally {
      setDownloading(false);
    }
  };

  const handleWhatsAppShare = () => {
    if (!invoice) return;
    const currency = invoice.currency || 'USD';
    const { grossTotal } = computeTotals(invoice);
    const clientName = invoice.clientName || invoice.client || '';
    const message = `${t('invoice_number')}: ${invoice.id} | ${t('client')}: ${clientName} | ${t('total')}: ${currency} ${grossTotal.toFixed(2)} | ${t('status')}: ${t(invoice.status)}`;
    const url = `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const handleSendEmail = () => {
    if (!invoice?.clientEmail) {
      alert(t('client_email'));
      return;
    }
    alert(`${t('send_email')}: ${invoice.clientEmail}`);
  };

  const handleMarkAsPaid = () => {
    if (!invoice) return;
    const updated: Invoice = { ...invoice, status: 'paid' };
    const stored = localStorage.getItem('invoices');
    if (stored) {
      const invoices: Invoice[] = JSON.parse(stored);
      const index = invoices.findIndex((inv) => inv.id === invoice.id);
      if (index !== -1) {
        invoices[index] = updated;
        localStorage.setItem('invoices', JSON.stringify(invoices));
      }
    }
    setInvoice(updated);
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-gray-500">...</p>
      </div>
    );
  }

  if (!invoice || error) {
    return (
      <div className="text-center py-12">
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
          {t('invoice_number')}
        </h2>
        <p className="text-gray-600 dark:text-gray-400 mb-6">
          ID: <strong>{invoiceId}</strong>
        </p>
        <Link href={`/${locale}/invoices`} className="text-blue-600 hover:underline">
          {t('back_to_invoices')}
        </Link>
      </div>
    );
  }

  const currency = invoice.currency || 'SEK';
  const clientName = invoice.clientName || invoice.client || '';
  const { subtotal, taxRate, vatAmount, grossTotal } = computeTotals(invoice);
  const hasBankDetails = Boolean(invoice.bankName || invoice.bankAccount || invoice.bankAccountName);

  return (
    <div className="max-w-4xl mx-auto">
      <div className="flex flex-wrap justify-between items-start gap-4 mb-8">
        <div>
          <Link href={`/${locale}/invoices`} className="text-blue-600 hover:underline text-sm">
            {t('back_to_invoices')}
          </Link>
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
            {invoice.id}
          </h1>
          {invoice.createdAt && (
            <p className="text-gray-500 dark:text-gray-400 mt-1">
              {t('created')}: {new Date(invoice.createdAt).toLocaleDateString()}
            </p>
          )}
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleDownloadPDF}
            disabled={downloading}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white rounded-lg transition"
          >
            {downloading ? t('downloading') : t('download_pdf')}
          </button>
          <button
            type="button"
            onClick={handleSendEmail}
            className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
          >
            {t('send_email')}
          </button>
          <button
            type="button"
            onClick={handleWhatsAppShare}
            className="px-4 py-2 bg-green-500 hover:bg-green-600 text-white rounded-lg transition"
          >
            {t('share_whatsapp')}
          </button>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="p-6 space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
                {t('from_sender')}
              </h3>
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                {invoice.senderName || t('company_name')}
              </p>
              {invoice.senderVatNumber && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {t('vat_tax_no')}: {invoice.senderVatNumber}
                </p>
              )}
              {invoice.senderAddress && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {invoice.senderAddress}
                </p>
              )}
              {(invoice.senderEmail || invoice.senderPhone) && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {[invoice.senderEmail, invoice.senderPhone].filter(Boolean).join(' | ')}
                </p>
              )}
            </div>

            <div className="p-4 rounded-lg bg-gray-50 dark:bg-gray-700/40 border border-gray-200 dark:border-gray-700">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-gray-500 dark:text-gray-400 mb-2">
                {t('to_client_section')}
              </h3>
              <p className="text-base font-semibold text-gray-900 dark:text-white">
                {clientName}
              </p>
              {invoice.clientVatNumber && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {t('vat_tax_no')}: {invoice.clientVatNumber}
                </p>
              )}
              {invoice.clientAddress && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {invoice.clientAddress}
                </p>
              )}
              {(invoice.clientEmail || invoice.clientPhone) && (
                <p className="text-sm text-gray-600 dark:text-gray-300 mt-1">
                  {[invoice.clientEmail, invoice.clientPhone].filter(Boolean).join(' | ')}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {t('status')}
              </h3>
              <span
                className={`inline-block mt-1 px-3 py-1 text-sm font-medium rounded-full ${getStatusColor(
                  invoice.status
                )}`}
              >
                {t(invoice.status)}
              </span>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {t('issue_date')}
              </h3>
              <p className="text-gray-900 dark:text-white mt-1">{invoice.date}</p>
            </div>
            <div>
              <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400">
                {t('due_date')}
              </h3>
              <p className="text-gray-900 dark:text-white mt-1">{invoice.dueDate}</p>
            </div>
          </div>

          <div>
            <h3 className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-3">
              {t('items')}
            </h3>
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <th className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                      {t('description')}
                    </th>
                    <th className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                      {t('quantity')}
                    </th>
                    <th className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400">
                      {t('price')}
                    </th>
                    <th className="px-4 py-2 text-sm text-gray-500 dark:text-gray-400 text-right">
                      {t('total')}
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                  {(invoice.items || []).map((item, idx) => {
                    const q = parseFloat(String(item.quantity)) || 0;
                    const p = parseFloat(String(item.price)) || 0;
                    return (
                      <tr key={idx}>
                        <td className="px-4 py-2 text-gray-900 dark:text-white">
                          {item.description}
                        </td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">{q}</td>
                        <td className="px-4 py-2 text-gray-600 dark:text-gray-400">
                          {currency} {p.toFixed(2)}
                        </td>
                        <td className="px-4 py-2 text-right font-medium text-gray-900 dark:text-white">
                          {currency} {(q * p).toFixed(2)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot className="bg-gray-50 dark:bg-gray-700/50">
                  <tr>
                    <td colSpan={3} className="px-4 py-2 text-right text-sm text-gray-600 dark:text-gray-300">
                      {t('subtotal')}:
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-gray-900 dark:text-white">
                      {currency} {subtotal.toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="px-4 py-2 text-right text-sm text-gray-600 dark:text-gray-300">
                      {t('vat')} ({taxRate}%):
                    </td>
                    <td className="px-4 py-2 text-right font-medium text-gray-900 dark:text-white">
                      {currency} {vatAmount.toFixed(2)}
                    </td>
                  </tr>
                  <tr>
                    <td colSpan={3} className="px-4 py-3 text-right font-bold text-gray-900 dark:text-white">
                      {t('total')}:
                    </td>
                    <td className="px-4 py-3 text-right font-bold text-2xl text-gray-900 dark:text-white">
                      {currency} {grossTotal.toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          </div>

          <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
            <h3 className="text-sm font-medium text-blue-800 dark:text-blue-400 mb-1">
              {t('bank_details')}
            </h3>
            {hasBankDetails ? (
              <div className="text-sm text-blue-900 dark:text-blue-200 space-y-1">
                {invoice.bankName && <p>{t('bank_label')}: {invoice.bankName}</p>}
                {invoice.bankAccount && <p>{t('account_label')}: {invoice.bankAccount}</p>}
                {invoice.bankAccountName && <p>{t('beneficiary_label')}: {invoice.bankAccountName}</p>}
              </div>
            ) : (
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {t('bank_details_coming_soon')}
              </p>
            )}
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={handleMarkAsPaid}
              className="px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition"
            >
              {t('mark_as_paid')}
            </button>
            <Link
              href={`/invoice/edit/${invoice.id}`}
              className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg transition"
            >
              {t('edit')}
            </Link>
            <button
              type="button"
              onClick={() => {
                if (confirm(`${t('delete')}?`)) {
                  const stored = localStorage.getItem('invoices');
                  if (stored) {
                    const invoices: Invoice[] = JSON.parse(stored);
                    const filtered = invoices.filter((inv) => inv.id !== invoice.id);
                    localStorage.setItem('invoices', JSON.stringify(filtered));
                    router.push(`/${locale}/invoices`);
                  }
                }
              }}
              className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
            >
              {t('delete')}
            </button>
          </div>
        </div>
      </div>
    
      <div className="mt-4">
        <SyncToFortnoxButton
          invoiceId={invoice.id}
          initialDocumentNumber={(invoice as typeof invoice & { fortnoxDocumentNumber?: string | null }).fortnoxDocumentNumber ?? null}
          initialSyncedAt={(invoice as typeof invoice & { fortnoxSyncedAt?: string | Date | null }).fortnoxSyncedAt ?? null}
        />
      </div>
    </div>
  );
}
'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';
import { useParams } from 'next/navigation';

interface Invoice {
id: string;
invoiceNumber?: string;
customerName?: string;
client?: string | { name?: string };
clientEmail?: string;
total?: number;
amount?: number;
date?: string;
dueDate?: string;
status: string;
type?: string;
items?: Array<{ description: string; quantity: number; price: number | string }>;
createdAt: string;
}

export default function InvoicesPage() {
const params = useParams();
const locale = (params?.locale as string) || 'en';
const { t } = useLanguage();

const [invoices, setInvoices] = useState<Invoice[]>([]);
const [loading, setLoading] = useState(true);

useEffect(() => {
try {
  localStorage.removeItem('invoices');
} catch {
  // ignore storage errors
}

fetch('/api/invoices')
  .then(async (res) => {
    if (!res.ok) {
      setInvoices([]);
      return;
    }
    const data = await res.json();
    if (Array.isArray(data)) {
      setInvoices(data);
    }
  })
  .catch((err) => {
    console.error('Error loading invoices:', err);
  })
  .finally(() => {
    setLoading(false);
  });
}, []);

const getStatusColor = (status: string) => {
switch (status?.toLowerCase()) {
  case 'paid':
    return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400';
  case 'pending':
  case 'sent':
  case 'viewed':
    return 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400';
  case 'draft':
    return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400';
  default:
    return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-400';
}
};

if (loading) {
return (
  <div className="flex items-center justify-center min-h-[400px]">
    <p className="text-gray-500">Loading...</p>
  </div>
);
}

return (
<div className="max-w-6xl mx-auto p-6">
  <div className="flex justify-between items-center mb-8">
    <div>
      <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
        {t('invoices')}
      </h1>
      <p className="text-gray-500 dark:text-gray-400 mt-1">
        {t('manage_invoices')} ({invoices.length} total)
      </p>
    </div>
    <Link
      href={`/${locale}/invoice/new`}
      className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition flex items-center gap-2"
    >
      <span>+</span> {t('create_invoice')}
    </Link>
  </div>

  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
      <p className="text-sm text-gray-500 dark:text-gray-400">{t('total')}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white">{invoices.length}</p>
    </div>
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
      <p className="text-sm text-gray-500 dark:text-gray-400">{t('paid')}</p>
      <p className="text-2xl font-bold text-green-600 dark:text-green-400">
        {invoices.filter((i) => i.status?.toLowerCase() === 'paid').length}
      </p>
    </div>
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-4 border border-gray-200 dark:border-gray-700">
      <p className="text-sm text-gray-500 dark:text-gray-400">{t('draft')}</p>
      <p className="text-2xl font-bold text-gray-600 dark:text-gray-400">
        {invoices.filter((i) => i.status?.toLowerCase() === 'draft').length}
      </p>
    </div>
  </div>

  {invoices.length === 0 ? (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm p-12 text-center border border-gray-200 dark:border-gray-700">
      <p className="text-gray-500 dark:text-gray-400 mb-4">{t('no_invoices')}</p>
      <Link
        href={`/${locale}/invoice/new`}
        className="inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
      >
        {t('create_first_invoice')}
      </Link>
    </div>
  ) : (
    <div className="bg-white dark:bg-gray-800 rounded-lg shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-200 dark:border-gray-700">
          <tr>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('invoice_number')}</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('client')}</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('amount')}</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('status')}</th>
            <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 dark:text-gray-400 uppercase">{t('date')}</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
          {invoices.map((invoice) => {
            const clientLabel =
              invoice.customerName ||
              (typeof invoice.client === 'string' ? invoice.client : invoice.client?.name) ||
              '-';
            const amountVal = Number(invoice.total ?? invoice.amount ?? 0);
            return (
              <tr key={invoice.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                  {invoice.invoiceNumber || invoice.id}
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-600 dark:text-gray-300">
                  {clientLabel}
                </td>
                <td className="px-6 py-4 whitespace-nowrap font-medium text-gray-900 dark:text-white">
                  {amountVal.toFixed(2)}
                </td>
                <td className="px-6 py-4 whitespace-nowrap">
                  <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(invoice.status)}`}>
                    {invoice.status}
                  </span>
                </td>
                <td className="px-6 py-4 whitespace-nowrap text-gray-500 dark:text-gray-400 text-sm">
                  {invoice.createdAt ? new Date(invoice.createdAt).toLocaleDateString() : '-'}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  )}
</div>
);
}
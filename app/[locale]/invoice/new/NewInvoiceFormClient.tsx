'use client';

import { useState, useEffect, useRef } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';
import { InvoiceQrCode } from '@/src/components/invoices/InvoiceQrCode';
import { buildWhatsAppShareUrl } from '@/src/lib/invoices/whatsappShare';

interface InvoiceItem {
  description: string;
  quantity: number;
  price: string;
}

function buildDirectWhatsAppUrl(params: {
  phone?: string;
  invoiceNumber: string;
  totalAmount: number;
  currency: string;
  dueDate: string;
  url: string;
}) {
  const digits = (params.phone || '').replace(/[^\d]/g, '');
  const text = encodeURIComponent(
    `Invoice ${params.invoiceNumber} — ${params.currency} ${params.totalAmount.toFixed(2)} (Due: ${params.dueDate})\n${params.url}`
  );
  return digits ? `https://wa.me/${digits}?text=${text}` : `https://wa.me/?text=${text}`;
}

export default function NewInvoicePage() {
  const router = useRouter();
  const params = useParams();
  const locale = (params?.locale as string) || 'en';
  const { t } = useLanguage();

  const [isDownloading, setIsDownloading] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const [createdInvoice, setCreatedInvoice] = useState<{
    id: string;
    total: number;
    currency: string;
    dueDate: string;
    clientPhone: string;
  } | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  const [formData, setFormData] = useState({
    senderName: '',
    senderVatNumber: '',
    senderAddress: '',
    senderEmail: '',
    senderPhone: '',
    clientName: '',
    clientVatNumber: '',
    clientAddress: '',
    clientEmail: '',
    clientPhone: '',
    bankName: '',
    bankAccount: '',
    bankAccountName: '',
    currency: 'SEK',
    taxRate: 25,
    issueDate: new Date().toISOString().split('T')[0],
    dueDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
    status: 'draft',
    items: [{ description: '', quantity: 1, price: '' }] as InvoiceItem[],
  });


  const prefilledFromQueryRef = useRef(false);

  useEffect(() => {
    if (prefilledFromQueryRef.current || typeof window === 'undefined') return;
    const sp = new URLSearchParams(window.location.search);
    const qName = sp.get('clientName') || '';
    const qEmail = sp.get('clientEmail') || '';
    const qPhone = sp.get('clientPhone') || '';
    const qAddress = sp.get('clientAddress') || '';
    const qVat = sp.get('clientVatNumber') || '';

    if (qName || qEmail || qPhone || qAddress || qVat) {
      prefilledFromQueryRef.current = true;
      setFormData((prev) => ({
        ...prev,
        clientName: qName || prev.clientName,
        clientEmail: qEmail || prev.clientEmail,
        clientPhone: qPhone || prev.clientPhone,
        clientAddress: qAddress || prev.clientAddress,
        clientVatNumber: qVat || prev.clientVatNumber,
      }));
    }
  }, []);

  const addItem = () => {
    setFormData((prev) => ({
      ...prev,
      items: [...prev.items, { description: '', quantity: 1, price: '' }],
    }));
  };

  const removeItem = (index: number) => {
    if (formData.items.length > 1) {
      setFormData((prev) => ({
        ...prev,
        items: prev.items.filter((_, i) => i !== index),
      }));
    }
  };

  const handleItemChange = (
    index: number,
    field: keyof InvoiceItem,
    value: string | number
  ) => {
    setFormData((prev) => {
      const updated = prev.items.map((item, i) =>
        i === index ? { ...item, [field]: value } : item
      );
      return { ...prev, items: updated };
    });
  };

  const calculateSubtotal = () => {
    return formData.items.reduce((sum, item) => {
      const price = parseFloat(item.price) || 0;
      const quantity = parseInt(String(item.quantity), 10) || 0;
      return sum + price * quantity;
    }, 0);
  };

  const subtotal = calculateSubtotal();
  const taxRate = Number(formData.taxRate ?? 25);
  const vatAmount = subtotal * (taxRate / 100);
  const grossTotal = subtotal + vatAmount;
  const draftInvoiceNumber = createdInvoice?.id || `INV-${formData.issueDate.replace(/-/g, '')}`;
  const draftShareUrl = `https://www.fatura.one/${locale}/invoices?invoice=${encodeURIComponent(draftInvoiceNumber)}`;
  const actionBarWhatsAppUrl = buildDirectWhatsAppUrl({
    phone: formData.clientPhone,
    invoiceNumber: draftInvoiceNumber,
    totalAmount: grossTotal,
    currency: formData.currency,
    dueDate: formData.dueDate,
    url: draftShareUrl,
  });

  const buildPdfPayload = () => ({
    locale,
    invoiceNumber: `INV-${Date.now().toString().slice(-6)}`,
    date: formData.issueDate,
    dueDate: formData.dueDate,
    currency: formData.currency,
    senderName: formData.senderName,
    senderVatNumber: formData.senderVatNumber,
    senderAddress: formData.senderAddress,
    senderEmail: formData.senderEmail,
    senderPhone: formData.senderPhone,
    customerName: formData.clientName,
    customerVatNumber: formData.clientVatNumber,
    customerAddress: formData.clientAddress,
    customerEmail: formData.clientEmail,
    customerPhone: formData.clientPhone,
    bankName: formData.bankName,
    bankAccount: formData.bankAccount,
    bankAccountName: formData.bankAccountName,
    subtotal,
    taxRate,
    vatAmount,
    total: grossTotal,
    items: formData.items.map((item) => ({
      description: item.description,
      quantity: parseInt(String(item.quantity), 10) || 0,
      price: parseFloat(item.price) || 0,
    })),
  });

  const handleCreatePdf = async () => {
    setIsDownloading(true);
    setStatusMessage(t('generating_pdf'));
    try {
      const response = await fetch('/api/invoices/download', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...buildPdfPayload(), locale }),
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      const safeName = (formData.clientName || 'invoice').replace(/[^a-zA-Z0-9_-]/g, '_');
      link.download = `invoice-${safeName}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      setStatusMessage(t('pdf_downloaded'));
    } catch (err) {
      console.error('PDF download error:', err);
      setStatusMessage(t('pdf_download_failed'));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const newInvoice = {
      id: `INV-${Date.now().toString().slice(-6)}`,
      senderName: formData.senderName,
      senderVatNumber: formData.senderVatNumber,
      senderAddress: formData.senderAddress,
      senderEmail: formData.senderEmail,
      senderPhone: formData.senderPhone,
      client: formData.clientName,
      clientName: formData.clientName,
      clientVatNumber: formData.clientVatNumber,
      clientAddress: formData.clientAddress,
      clientEmail: formData.clientEmail,
      clientPhone: formData.clientPhone,
      bankName: formData.bankName,
      bankAccount: formData.bankAccount,
      bankAccountName: formData.bankAccountName,
      currency: formData.currency,
      subtotal,
      taxRate,
      vatAmount,
      amount: grossTotal,
      total: grossTotal,
      date: formData.issueDate,
      dueDate: formData.dueDate,
      status: formData.status,
      type: 'invoice',
      items: formData.items,
      createdAt: new Date().toISOString(),
    };

    const existingInvoices = JSON.parse(localStorage.getItem('invoices') || '[]');
    existingInvoices.push(newInvoice);
    localStorage.setItem('invoices', JSON.stringify(existingInvoices));

    router.push(`/${locale}/invoices`);
  };

  return (
    <div className="max-w-4xl mx-auto">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
          {t('create_invoice')}
        </h1>
        <p className="text-gray-500 dark:text-gray-400 mt-1">
          {t('fill_invoice_details')}
        </p>
      </div>

      {statusMessage && (
        <div className="mb-6 px-4 py-3 rounded-lg bg-blue-50 text-blue-800 text-sm">
          {statusMessage}
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('from_company')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('company_name')}
              </label>
              <input
                type="text"
                value={formData.senderName}
                onChange={(e) => setFormData({ ...formData, senderName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('vat_org_number')}
              </label>
              <input
                type="text"
                value={formData.senderVatNumber}
                onChange={(e) => setFormData({ ...formData, senderVatNumber: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('company_address')}
              </label>
              <input
                type="text"
                value={formData.senderAddress}
                onChange={(e) => setFormData({ ...formData, senderAddress: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('company_email_phone')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={formData.senderEmail}
                  onChange={(e) => setFormData({ ...formData, senderEmail: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={formData.senderPhone}
                  onChange={(e) => setFormData({ ...formData, senderPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('to_client_section')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('client_name')} *
              </label>
              <input
                type="text"
                required
                value={formData.clientName}
                onChange={(e) => setFormData({ ...formData, clientName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                placeholder={t('enter_client_name')}
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('client_vat_number')}
              </label>
              <input
                type="text"
                value={formData.clientVatNumber}
                onChange={(e) => setFormData({ ...formData, clientVatNumber: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('client_address')}
              </label>
              <input
                type="text"
                value={formData.clientAddress}
                onChange={(e) => setFormData({ ...formData, clientAddress: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('client_email_phone')}
              </label>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="email"
                  value={formData.clientEmail}
                  onChange={(e) => setFormData({ ...formData, clientEmail: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
                <input
                  type="text"
                  value={formData.clientPhone}
                  onChange={(e) => setFormData({ ...formData, clientPhone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('invoice_details')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('vat_rate')}
              </label>
              <select
                value={taxRate}
                onChange={(e) => setFormData({ ...formData, taxRate: Number(e.target.value) })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value={25}>{t('vat_25')}</option>
                <option value={15}>{t('vat_15')}</option>
                <option value={12}>{t('vat_12')}</option>
                <option value={6}>{t('vat_6')}</option>
                <option value={0}>{t('vat_0')}</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('currency')}
              </label>
              <select
                value={formData.currency}
                onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              >
                <option value="SEK">SEK</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="IQD">IQD</option>
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('issue_date')}
              </label>
              <input
                type="date"
                value={formData.issueDate}
                onChange={(e) => setFormData({ ...formData, issueDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('due_date')}
              </label>
              <input
                type="date"
                value={formData.dueDate}
                onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
              {t('items')}
            </h2>
            <button
              type="button"
              onClick={addItem}
              className="px-4 py-2 text-sm bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
            >
              + {t('add_item')}
            </button>
          </div>

          <div className="space-y-4">
            {formData.items.map((item, index) => (
              <div
                key={index}
                className="grid grid-cols-12 gap-3 items-end p-4 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
              >
                <div className="col-span-5">
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('description')}
                  </label>
                  <input
                    type="text"
                    value={item.description}
                    onChange={(e) => handleItemChange(index, 'description', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                    placeholder={t('item_description')}
                  />
                </div>
                <div className="col-span-2">
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('quantity')}
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) =>
                      handleItemChange(index, 'quantity', parseInt(e.target.value, 10) || 1)
                    }
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                <div className="col-span-3">
                  <label className="block text-xs font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {t('price')}
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={item.price}
                    onChange={(e) => handleItemChange(index, 'price', e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white text-sm focus:ring-2 focus:ring-blue-500"
                    placeholder="0.00"
                  />
                </div>
                <div className="col-span-2">
                  <button
                    type="button"
                    onClick={() => removeItem(index)}
                    className="w-full px-3 py-2 text-sm bg-red-600 hover:bg-red-700 text-white rounded-lg transition"
                    disabled={formData.items.length === 1}
                  >
                    x
                  </button>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 flex justify-end">
            <div className="text-right space-y-1">
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t('subtotal')}: {formData.currency} {subtotal.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">
                {t('vat')} ({taxRate}%): {formData.currency} {vatAmount.toFixed(2)}
              </p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{t('total')}</p>
              <p className="text-2xl font-bold text-gray-900 dark:text-white">
                {formData.currency} {grossTotal.toFixed(2)}
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-sm p-6 border border-gray-200 dark:border-gray-700">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4">
            {t('payment_bank_details')}
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('bank_name')}
              </label>
              <input
                type="text"
                value={formData.bankName}
                onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('bank_account')}
              </label>
              <input
                type="text"
                value={formData.bankAccount}
                onChange={(e) => setFormData({ ...formData, bankAccount: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                {t('bank_account_name')}
              </label>
              <input
                type="text"
                value={formData.bankAccountName}
                onChange={(e) => setFormData({ ...formData, bankAccountName: e.target.value })}
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-white dark:bg-gray-700 text-gray-900 dark:text-white focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>
        </div>

        <div className="flex flex-wrap justify-end gap-4">
          <button
            type="button"
            onClick={() => router.push(`/${locale}`)}
            className="px-6 py-2 border border-gray-300 dark:border-gray-600 rounded-lg text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 transition"
          >
            {t('cancel')}
          </button>
          <button
            type="button"
            onClick={handleCreatePdf}
            disabled={isDownloading}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 disabled:opacity-50 text-white rounded-lg transition"
          >
            {isDownloading ? t('generating_pdf') : t('create_download_pdf')}
          </button>
          <button
            type="submit"
            className="px-6 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition"
          >
            {t('create_invoice')}
          </button>
          <a
            href={actionBarWhatsAppUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-lg transition inline-flex items-center font-medium"
          >
            WhatsApp
          </a>
        </div>
      </form>

      {createdInvoice && (() => {
        const shareTargetUrl = `https://www.fatura.one/${locale}/invoices?invoice=${encodeURIComponent(createdInvoice.id)}`;
        const whatsappHref = buildWhatsAppShareUrl({
          phone: createdInvoice.clientPhone,
          invoiceNumber: createdInvoice.id,
          totalAmount: createdInvoice.total,
          currency: createdInvoice.currency,
          dueDate: createdInvoice.dueDate,
          paymentUrl: shareTargetUrl,
          locale: locale as any,
        });

        return (
          <div className="mt-8 rounded-xl border border-emerald-200 bg-white p-6 shadow-sm dark:border-emerald-800 dark:bg-gray-800">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-gray-900 dark:text-white">
                  {createdInvoice.id} — {createdInvoice.currency} {createdInvoice.total.toFixed(2)}
                </h2>
                <p className="text-sm text-gray-500 dark:text-gray-400 break-all">
                  {shareTargetUrl}
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                {(whatsappHref || actionBarWhatsAppUrl) ? (
                  <a
                    href={whatsappHref || actionBarWhatsAppUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white hover:bg-emerald-700 transition"
                  >
                    WhatsApp
                  </a>
                ) : null}
                <button
                  type="button"
                  onClick={() => {
                    navigator.clipboard?.writeText(shareTargetUrl).catch(() => {});
                    setCopiedLink(true);
                    setTimeout(() => setCopiedLink(false), 2000);
                  }}
                  className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-100 dark:border-gray-600 dark:text-gray-200 dark:hover:bg-gray-700 transition"
                >
                  {copiedLink ? 'Copied' : 'Copy Link'}
                </button>
                <button
                  type="button"
                  onClick={() => router.push(`/${locale}/invoices`)}
                  className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-700 transition"
                >
                  {t('invoices') || 'Invoices'}
                </button>
              </div>
            </div>

            <div className="mt-5 flex items-center gap-4 border-t border-gray-100 pt-5 dark:border-gray-700">
              <div className="rounded-lg bg-slate-100 p-3">
                <InvoiceQrCode
                  invoiceNumber={createdInvoice.id}
                  totalAmount={createdInvoice.total}
                  currency={createdInvoice.currency}
                  dueDate={createdInvoice.dueDate}
                  paymentUrl={shareTargetUrl}
                  locale={locale}
                  size={120}
                />
              </div>
              <p className="text-xs text-gray-500 dark:text-gray-400">
                QR Code &amp; WhatsApp share ready for {createdInvoice.id}.
              </p>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
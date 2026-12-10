'use client';

import { useState } from 'react';
import { useI18n } from '@/lib/i18n/provider';

import { InvoiceQrCode } from '@/src/components/invoices/InvoiceQrCode';
import { buildWhatsAppShareUrl } from '@/src/lib/invoices/whatsappShare';
interface Step3PreviewProps {
  data: {
    senderName?: string;
    senderEmail?: string;
    senderPhone?: string;
    senderAddress?: string;
    senderVatNumber?: string;
    customerName?: string;
    customerEmail?: string;
    customerPhone?: string;
    customerAddress?: string;
    customerVatNumber?: string;
    taxRate?: number;
    items?: { description: string; quantity: number; price: number }[];
    bankName?: string;
    bankAccount?: string;
    bankAccountName?: string;
    currency?: string;
    template?: string;
  };
  onSend?: () => void;
  onDownload?: () => void;
  onShare?: () => void;
  onCreate?: () => void;
}

export default function Step3Preview({
  data,
  onSend,
  onDownload,
  onShare,
  onCreate
}: Step3PreviewProps) {
  const { locale, t } = useI18n();
  const [selectedTemplate, setSelectedTemplate] = useState(data?.template || 'professional');
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('');

  const validItems = data?.items?.filter(item => item.description.trim() !== '') || [];
  const subtotal = validItems.reduce(
    (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
    0
  );
  const taxRate = Number(data?.taxRate ?? 25);
  const vatAmount = subtotal * (taxRate / 100);
  const total = subtotal + vatAmount;
  const currency = data?.currency || 'SEK';
  const smartToken = (data as any)?.publicToken || (data as any)?.id || 'INV-001';
  const smartUrl = 'https://www.fatura.one/i/' + encodeURIComponent(smartToken);

  const handleSend = async () => {
    setIsLoading(true);
    setMessage('Sending invoice...');
    try {
      await new Promise(resolve => setTimeout(resolve, 1000));
      setMessage('[OK] Invoice ready to send.');
      if (onSend) onSend();
    } catch {
      setMessage('[!] Failed to send invoice');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDownload = async () => {
    setIsLoading(true);
    setMessage('Generating PDF...');

    try {
      const response = await fetch('/api/invoices/download', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...data,
          template: selectedTemplate,
          subtotal,
          taxRate,
          vatAmount,
          total,
          currency,
          locale,
          invoiceNumber: 'INV-001',
          date: new Date().toISOString().slice(0, 10),
        }),
      });

      if (!response.ok) {
        throw new Error('Failed to generate PDF');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `invoice-${data?.customerName || 'invoice'}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);

      setMessage('[OK] PDF downloaded!');
      if (onDownload) onDownload();
    } catch (error) {
      console.error('Download error:', error);
      setMessage('[!] Failed to download PDF');
    } finally {
      setIsLoading(false);
    }
  };

  const handleShare = async () => {
    const shareUrl = buildWhatsAppShareUrl({
      invoiceNumber: 'INV-001',
      totalAmount: total.toFixed(2),
      subtotalAmount: subtotal.toFixed(2),
      vatAmount: vatAmount.toFixed(2),
      taxRate,
      currency,
      issueDate: new Date().toISOString().slice(0, 10),
      dueDate: (data as any)?.dueDate || new Date().toISOString().slice(0, 10),
      clientName: data?.customerName || '',
      clientVat: (data as any)?.customerVatNumber || '',
      issuerName: data?.senderName || '',
      issuerVat: data?.senderVatNumber || '',
      bankName: data?.bankName || '',
      bankAccount: data?.bankAccount || '',
      bankAccountName: data?.bankAccountName || '',
      items: Array.isArray(data?.items) ? data.items : [],
      paymentUrl: smartUrl,
      phone: data?.customerPhone || '',
      locale,
    });
    const win = window.open(shareUrl, '_blank', 'noopener,noreferrer');
    if (!win && shareUrl) {
      window.location.href = shareUrl;
    }
    setMessage('[OK] WhatsApp share opened!');
  };

  const handleCreate = () => {
    setIsLoading(true);
    setMessage('Saving invoice...');
    try {
      setTimeout(() => {
        setIsLoading(false);
        if (onCreate) onCreate();
      }, 500);
    } catch {
      setMessage('[!] Failed to save invoice');
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h2 className="text-xl font-bold">{t('step3')}</h2>
        <div className="flex items-center gap-2">
          <label className="text-sm font-medium">{t('template')}:</label>
          <select
            value={selectedTemplate}
            onChange={(e) => setSelectedTemplate(e.target.value)}
            className="border rounded-lg px-3 py-1 text-sm"
          >
            <option value="minimal">{t('minimal')}</option>
            <option value="professional">{t('professional')}</option>
            <option value="modern">{t('modern')}</option>
            <option value="executive">{t('executive')}</option>
            <option value="creative">{t('creative')}</option>
          </select>
        </div>
      </div>

      {message && (
        <div className="p-3 rounded-lg bg-blue-50 text-blue-800 text-sm">
          {message}
        </div>
      )}

      {/* Preview Card */}
      <div className="border rounded-lg p-6 bg-white shadow-sm space-y-5">
        <div className="flex justify-between items-start border-b pb-4">
          <div>
            <h3 className="text-lg font-bold">{t('invoice')}</h3>
            <p className="text-sm text-gray-500">{t('invoiceNumber')}: #INV-001</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-500">
              {t('date')}: {new Date().toISOString().slice(0, 10)}
            </p>
          </div>
        </div>

        {/* From & To */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 border-b pb-4">
          <div className="space-y-1">
            <h4 className="text-xs font-semibold uppercase text-gray-500">
              {t('fromCompany', 'From (Your Company)')}
            </h4>
            <p className="font-semibold text-gray-900">{data?.senderName || '-'}</p>
            <p className="text-sm text-gray-600">{data?.senderAddress || '-'}</p>
            <p className="text-sm text-gray-600">
              {t('companyVat', 'VAT / Tax ID')}: {data?.senderVatNumber || '-'}
            </p>
            <p className="text-sm text-gray-600">
              {[data?.senderEmail, data?.senderPhone].filter(Boolean).join(' | ') || '-'}
            </p>
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-semibold uppercase text-gray-500">
              {t('billToClient', 'To (Client / Customer)')}
            </h4>
            <p className="font-semibold text-gray-900">{data?.customerName || '-'}</p>
            <p className="text-sm text-gray-600">{data?.customerAddress || '-'}</p>
            <p className="text-sm text-gray-600">
              {t('clientVat', 'VAT / Tax ID')}: {data?.customerVatNumber || '-'}
            </p>
            <p className="text-sm text-gray-600">
              {[data?.customerEmail, data?.customerPhone].filter(Boolean).join(' | ') || '-'}
            </p>
          </div>
        </div>

        {/* Items */}
        <div className="border-b pb-4">
          <h4 className="text-sm font-semibold text-gray-500 mb-2">{t('items')}</h4>
          {validItems.length > 0 ? (
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b">
                  <th className="text-left py-1">{t('description')}</th>
                  <th className="text-right py-1">{t('quantity')}</th>
                  <th className="text-right py-1">{t('price')}</th>
                  <th className="text-right py-1">{t('total')}</th>
                </tr>
              </thead>
              <tbody>
                {validItems.map((item, index) => (
                  <tr key={index} className="border-b">
                    <td className="py-1">{item.description}</td>
                    <td className="text-right py-1">{item.quantity}</td>
                    <td className="text-right py-1">{Number(item.price).toFixed(2)}</td>
                    <td className="text-right py-1">
                      {(Number(item.price) * Number(item.quantity)).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p className="text-gray-500 text-center py-2">{t('noData')}</p>
          )}
        </div>

        {/* Bank Details & Totals */}
        <div className="flex flex-col md:flex-row justify-between gap-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 flex-1">
            <div>
              <h4 className="text-xs font-semibold text-gray-500">{t('bankName')}</h4>
              <p className="text-sm">{data?.bankName || '-'}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-gray-500">{t('bankAccount')}</h4>
              <p className="text-sm">{data?.bankAccount || '-'}</p>
            </div>
            <div>
              <h4 className="text-xs font-semibold text-gray-500">{t('bankAccountName')}</h4>
              <p className="text-sm">{data?.bankAccountName || '-'}</p>
            </div>
          </div>

          <div className="text-right space-y-1 min-w-[220px]">
            <p className="text-sm text-gray-600">
              {t('subtotalLabel', 'Subtotal')}: {currency} {subtotal.toFixed(2)}
            </p>
            <p className="text-sm text-gray-600">
              {t('vatLabel', 'VAT')} ({taxRate}%): {currency} {vatAmount.toFixed(2)}
            </p>
            <p className="text-xl font-bold text-blue-600 pt-1 border-t">
              {currency} {total.toFixed(2)}
            </p>
          <div className="pt-2">
            <InvoiceQrCode
              invoiceNumber="INV-001"
              totalAmount={Number(total.toFixed(2))}
              currency={currency}
              dueDate={(data as any)?.dueDate || new Date().toISOString().slice(0, 10)}
              issuerName={data?.senderName || ''}
              locale={locale}
              size={112}
            />
          </div>
          </div>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex flex-wrap gap-4 justify-end">
        <button
          type="button"
          onClick={handleSend}
          disabled={isLoading}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 disabled:opacity-50 transition-colors"
        >
          {isLoading ? '...' : (locale === 'ar' ? 'إرسال (بريد / API)' : locale === 'sv' ? 'Skicka (E-post / API)' : locale === 'ku' ? 'ناردن (ئیمەیڵ / API)' : 'Send (Email / API)')}
        </button>
        <button
          type="button"
          onClick={handleDownload}
          disabled={isLoading}
          className="bg-green-500 text-white px-6 py-2 rounded-lg hover:bg-green-600 disabled:opacity-50 transition-colors"
        >
          {isLoading ? '...' : (locale === 'ar' ? 'تحميل ملف PDF' : locale === 'sv' ? 'Ladda ner PDF-fil' : locale === 'ku' ? 'داگرتنی فایلی PDF' : 'Download PDF File')}
        </button>
        <button
          type="button"
          onClick={handleShare}
          disabled={isLoading}
          className="bg-purple-500 text-white px-6 py-2 rounded-lg hover:bg-purple-600 disabled:opacity-50 transition-colors"
        >
          {isLoading ? '...' : (locale === 'ar' ? 'مشاركة عبر واتساب' : locale === 'sv' ? 'Dela på WhatsApp' : locale === 'ku' ? 'هاوبەشکردن لە وەتسئەپ' : 'Share on WhatsApp')}
        </button>
        <button
          type="button"
          onClick={handleCreate}
          disabled={isLoading}
          className="bg-green-600 text-white px-6 py-2 rounded-lg hover:bg-green-700 disabled:opacity-50 transition-colors"
        >
          {isLoading ? '...' : (locale === 'ar' ? 'حفظ وإنشاء الفاتورة' : locale === 'sv' ? 'Spara och skapa faktura' : locale === 'ku' ? 'پاشەکەوت و دروستکردنی پسوولە' : 'Save & Create Invoice')}
        </button>
      </div>
    </div>
  );
}
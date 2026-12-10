'use client';

import { useState, useEffect } from 'react';
import { useRouter, useParams } from 'next/navigation';
import { useI18n } from '@/lib/i18n/provider';
import Step2_Details from '@/app/invoice/new/Step2_Details';

export default function EditInvoicePage() {
  const { t } = useI18n();
  const router = useRouter();
  const params = useParams();
  const invoiceId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [formData, setFormData] = useState({
    senderName: '',
    senderEmail: '',
    senderPhone: '',
    senderAddress: '',
    senderVatNumber: '',
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    customerAddress: '',
    customerVatNumber: '',
    taxRate: 25,
    items: [{ description: '', quantity: 1, price: 0 }],
    bankName: '',
    bankAccount: '',
    bankAccountName: '',
    currency: 'SEK',
    template: 'professional',
  });

  useEffect(() => {
    if (invoiceId) {
      fetchInvoice();
    }
  }, [invoiceId]);

  const fetchInvoice = async () => {
    try {
      const response = await fetch(`/api/invoices/${invoiceId}`);
      if (!response.ok) throw new Error('Invoice not found');

      const invoice = await response.json();
      setFormData({
        senderName: invoice.senderName || '',
        senderEmail: invoice.senderEmail || '',
        senderPhone: invoice.senderPhone || '',
        senderAddress: invoice.senderAddress || '',
        senderVatNumber: invoice.senderVatNumber || '',
        customerName: invoice.customerName || '',
        customerEmail: invoice.customerEmail || '',
        customerPhone: invoice.customerPhone || '',
        customerAddress: invoice.customerAddress || '',
        customerVatNumber: invoice.customerVatNumber || '',
        taxRate: Number(invoice.taxRate ?? 25),
        items:
          Array.isArray(invoice.items) && invoice.items.length > 0
            ? invoice.items
            : [{ description: '', quantity: 1, price: 0 }],
        bankName: invoice.bankName || '',
        bankAccount: invoice.bankAccount || '',
        bankAccountName: invoice.bankAccountName || '',
        currency: invoice.currency || 'SEK',
        template: invoice.template || 'professional',
      });
    } catch (error) {
      console.error('Error fetching invoice:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async () => {
    try {
      const subtotal = formData.items.reduce(
        (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
        0
      );
      const rate = Number(formData.taxRate ?? 25);
      const total = subtotal + subtotal * (rate / 100);

      const response = await fetch(`/api/invoices/${invoiceId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...formData,
          total,
        }),
      });

      if (!response.ok) throw new Error('Failed to update invoice');

      alert('Invoice updated successfully!');
      router.push('/invoices');
    } catch (error) {
      console.error('Error updating invoice:', error);
      alert('Failed to update invoice');
    }
  };

  if (loading) {
    return <div className="p-6">{t('loading')}</div>;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6">{t('editInvoice') || 'Edit Invoice'}</h1>

      <Step2_Details formData={formData} setFormData={setFormData} />

      <div className="flex justify-end gap-4 mt-6">
        <button
          type="button"
          onClick={() => router.back()}
          className="bg-gray-200 px-6 py-2 rounded-lg hover:bg-gray-300"
        >
          {t('cancel') || 'Cancel'}
        </button>
        <button
          type="button"
          onClick={handleUpdate}
          className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
        >
          {t('save') || 'Save Changes'}
        </button>
      </div>
    </div>
  );
}
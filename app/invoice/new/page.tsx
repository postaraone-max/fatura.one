'use client';
import { useEffect, useRef } from 'react';
import { useSession } from 'next-auth/react';
import Link from "next/link";
import { useState } from 'react';
import { useI18n } from '@/lib/i18n/provider';
import Step1_Type from './Step1_Type';
import Step2_Details from './Step2_Details';
import Step3_Preview from './Step3_Preview';
import { useRouter } from 'next/navigation';

export default function InvoiceNew() {
  const { t } = useI18n();
  const router = useRouter();

  const { status } = useSession();

  useEffect(() => {
    if (status === 'unauthenticated') {
      router.replace('/login?callbackUrl=' + encodeURIComponent('/invoice/new'));
    }
  }, [status, router]);
  const [step, setStep] = useState(1);
  const [dueDate, setDueDate] = useState<string>('');
  const [selectedType, setSelectedType] = useState('invoice');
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
        customerName: qName || prev.customerName,
        customerEmail: qEmail || prev.customerEmail,
        customerPhone: qPhone || prev.customerPhone,
        customerAddress: qAddress || prev.customerAddress,
        customerVatNumber: qVat || prev.customerVatNumber,
      }));
    }
  }, []);

  const computeGrossTotal = () => {
    const subtotal = formData.items.reduce(
      (sum, item) => sum + (Number(item.price) || 0) * (Number(item.quantity) || 0),
      0
    );
    const rate = Number(formData.taxRate ?? 25);
    return subtotal + subtotal * (rate / 100);
  };

  const handleNext = () => {
    if (step === 1 && !selectedType) {
      alert(t('failedCreateInvoice', 'Failed to create invoice. Please try again.'));
      return;
    }
    setStep(step + 1);
  };

  const handleBack = () => {
    setStep(step - 1);
  };

  const handleCreate = async () => {
    try {
      const invoiceData = {
        ...formData,
        type: selectedType,
        total: computeGrossTotal(),
        dueDate: dueDate || null,
      };

      const response = await fetch('/api/invoices/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoiceData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      router.push('/invoices');
    } catch (error) {
      console.error('Error creating invoice:', error);
      alert(t('failedCreateInvoice', 'Failed to create invoice. Please try again.'));
    }
  };

  const handleSend = async () => {
    try {
      const invoiceData = {
        ...formData,
        type: selectedType,
        total: computeGrossTotal(),
        dueDate: dueDate || null,
      };

      const response = await fetch('/api/invoices/create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(invoiceData),
      });

      if (!response.ok) {
        const error = await response.text();
        throw new Error(error);
      }

      router.push('/invoices');
    } catch (error) {
      console.error('Error sending invoice:', error);
      alert(t('failedCreateInvoice', 'Failed to create invoice. Please try again.'));
    }
  };

  if (status === 'loading') {
    return <div className="max-w-4xl mx-auto p-6 text-sm text-slate-600">Checking session...</div>;
  }

  if (status !== 'authenticated') {
    return null;
  }

  return (
    <div className="max-w-4xl mx-auto p-6">
      {/* Sticky Top Navigation & Back Button */}
      <header className="sticky top-0 z-40 w-full bg-white/95 backdrop-blur border-b border-slate-200 px-4 py-3 mb-6 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <Link
            href="/dashboard"
            className="inline-flex items-center gap-2 text-sm font-semibold text-slate-700 hover:text-blue-600 transition-colors"
          >
            <span aria-hidden="true">&larr;</span> {t('backToDashboard', 'Back to Dashboard')}
          </Link>
          <span className="text-xs font-semibold uppercase tracking-wider px-2.5 py-1 rounded-full bg-slate-100 text-slate-700">
            {t('createInvoiceBtn', 'Create Invoice')}
          </span>
        </div>
      </header>

      <h1 className="text-2xl font-bold mb-6">{t('createInvoice')}</h1>

      <div className="flex items-center gap-4 mb-8">
        <div className={`flex-1 h-2 rounded ${step >= 1 ? 'bg-blue-500' : 'bg-gray-200'}`} />
        <div className={`flex-1 h-2 rounded ${step >= 2 ? 'bg-blue-500' : 'bg-gray-200'}`} />
        <div className={`flex-1 h-2 rounded ${step >= 3 ? 'bg-blue-500' : 'bg-gray-200'}`} />
      </div>

      {step === 1 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">{t('step1')}</h2>
          <Step1_Type selectedType={selectedType} onSelect={setSelectedType} />
          <div className="flex justify-end mt-6">
            <button
              type="button"
              onClick={handleNext}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
            >
              {t('next') || 'Next'}
            </button>
          </div>
        </div>
      )}

      {step === 2 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">{t('step2')}</h2>
          <Step2_Details formData={formData} setFormData={setFormData} />
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={handleBack}
              className="bg-gray-200 px-6 py-2 rounded-lg hover:bg-gray-300"
            >
              {t('back') || 'Back'}
            </button>
            <button
              type="button"
              onClick={handleNext}
              className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600"
            >
              {t('next') || 'Next'}
            </button>
          </div>
        </div>
      )}

      {step === 3 && (
        <div>
          <h2 className="text-lg font-semibold mb-4">{t('step3')}</h2>
          <Step3_Preview
            data={formData}
            onSend={handleSend}
            onCreate={handleCreate}
          />
          <div className="flex justify-between mt-6">
            <button
              type="button"
              onClick={handleBack}
              className="bg-gray-200 px-6 py-2 rounded-lg hover:bg-gray-300"
            >
              {t('back') || 'Back'}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

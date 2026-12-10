'use client';
import { useI18n } from '@/lib/i18n/provider';

interface InvoiceItemInput {
  description: string;
  quantity: number;
  price: number;
}

interface Step2DetailsProps {
  formData: {
    senderName?: string;
    senderEmail?: string;
    senderPhone?: string;
    senderAddress?: string;
    senderVatNumber?: string;
    customerName: string;
    customerEmail: string;
    customerPhone: string;
    customerAddress?: string;
    customerVatNumber?: string;
    taxRate?: number;
    bankName: string;
    bankAccount: string;
    bankAccountName: string;
    currency: string;
    template?: string;
    items?: InvoiceItemInput[];
  };
  setFormData: (data: any) => void;
}

export default function Step2Details({ formData, setFormData }: Step2DetailsProps) {
  const { t } = useI18n();
  const items: InvoiceItemInput[] =
    formData.items && formData.items.length > 0
      ? formData.items
      : [{ description: '', quantity: 1, price: 0 }];

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;
    if (name === 'taxRate') {
      setFormData((prev: any) => ({ ...prev, taxRate: Number(value) }));
      return;
    }
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleItemChange = (
    index: number,
    field: keyof InvoiceItemInput,
    value: string
  ) => {
    const updated = items.map((item, idx) => {
      if (idx !== index) return item;
      if (field === 'description') {
        return { ...item, description: value };
      }
      const num = Number(value);
      return {
        ...item,
        [field]: Number.isNaN(num) ? 0 : Math.max(0, num),
      };
    });
    setFormData((prev: any) => ({ ...prev, items: updated }));
  };

  const addItem = () => {
    setFormData((prev: any) => ({
      ...prev,
      items: [...items, { description: '', quantity: 1, price: 0 }],
    }));
  };

  const removeItem = (index: number) => {
    if (items.length <= 1) return;
    setFormData((prev: any) => ({
      ...prev,
      items: items.filter((_, idx) => idx !== index),
    }));
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-semibold text-gray-800">
        {t('step2Subtitle', 'From, To, VAT & Payment Details')}
      </h2>

      {/* From Company */}
      <div className="border-b pb-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          {t('fromCompany', 'From (Your Company)')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('companyName', 'Company Name *')}
            </label>
            <input
              type="text"
              name="senderName"
              value={formData.senderName || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('companyNamePh', 'e.g. Global Factory Brand AB')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('companyVat', 'VAT / Org / Tax Number')}
            </label>
            <input
              type="text"
              name="senderVatNumber"
              value={formData.senderVatNumber || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('companyVatPh', 'e.g. SE559123456701')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('companyAddress', 'Company Address')}
            </label>
            <input
              type="text"
              name="senderAddress"
              value={formData.senderAddress || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('companyAddressPh', 'e.g. Svetsarvagen 12, 171 41 Solna')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('companyContact', 'Company Email & Phone')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="email"
                name="senderEmail"
                value={formData.senderEmail || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={t('companyEmailPh', 'billing@company.se')}
              />
              <input
                type="text"
                name="senderPhone"
                value={formData.senderPhone || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={t('companyPhonePh', '+46 8 123 456')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* To Customer */}
      <div className="border-b pb-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          {t('billToClient', 'To (Client / Customer)')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('clientName', 'Client / Company Name *')}
            </label>
            <input
              type="text"
              name="customerName"
              value={formData.customerName || ''}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('clientNamePh', 'e.g. Nordic Client AB')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('clientVat', 'Client VAT / Tax Number')}
            </label>
            <input
              type="text"
              name="customerVatNumber"
              value={formData.customerVatNumber || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('clientVatPh', 'e.g. SE556987654301')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('clientAddress', 'Client Address')}
            </label>
            <input
              type="text"
              name="customerAddress"
              value={formData.customerAddress || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('clientAddressPh', 'e.g. Sveavagen 44, 111 34 Stockholm')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('clientContact', 'Client Email & Phone')}
            </label>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="email"
                name="customerEmail"
                value={formData.customerEmail || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={t('clientEmailPh', 'ap@client.se')}
              />
              <input
                type="text"
                name="customerPhone"
                value={formData.customerPhone || ''}
                onChange={handleChange}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                placeholder={t('clientPhonePh', '+46 70 123 45 67')}
              />
            </div>
          </div>
        </div>
      </div>

      {/* VAT Rate & Currency */}
      <div className="border-b pb-5">
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          {t('vatAndCurrency', 'VAT Rate & Currency')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('vatRateLabel', 'VAT Rate (%)')}
            </label>
            <select
              name="taxRate"
              value={formData.taxRate ?? 25}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value={25}>{t('vatStandard25', '25% (Standard VAT)')}</option>
              <option value={15}>15% (Reduced / Custom VAT)</option>
              <option value={12}>12% (Food / Catering VAT)</option>
              <option value={6}>6% (Books / Transport / Culture VAT)</option>
              <option value={0}>0% (VAT Exempt / Reverse Charge)</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('currencyLabel', 'Currency *')}
            </label>
            <select
              name="currency"
              value={formData.currency || 'SEK'}
              onChange={handleChange}
              required
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="SEK">{t('currencySek', 'SEK - Swedish Krona')}</option>
              <option value="EUR">EUR - Euro</option>
              <option value="USD">USD - US Dollar</option>
              <option value="IQD">IQD - Iraqi Dinar</option>
            </select>
          </div>
        </div>
      </div>

      {/* Line Items */}
      <div className="border-b pb-5">
        <div className="flex justify-between items-center mb-3">
          <h3 className="text-sm font-semibold text-gray-700">{t('invoiceItemsTitle', 'Invoice Items')}</h3>
          <button
            type="button"
            onClick={addItem}
            className="text-sm bg-blue-50 text-blue-600 px-3 py-1 rounded-lg hover:bg-blue-100"
          >
            {t('addItemBtn', '+ Add Item')}
          </button>
        </div>
        <div className="space-y-3">
          {items.map((item, idx) => (
            <div key={idx} className="grid grid-cols-1 md:grid-cols-12 gap-2 items-center">
              <input
                type="text"
                value={item.description}
                onChange={(e) => handleItemChange(idx, 'description', e.target.value)}
                placeholder={t('itemDescPh', 'Item description')}
                className="md:col-span-6 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="number"
                min={1}
                step="any"
                value={item.quantity}
                onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                placeholder={t('qtyPh', 'Qty')}
                className="md:col-span-2 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <input
                type="number"
                min={0}
                step="any"
                value={item.price}
                onChange={(e) => handleItemChange(idx, 'price', e.target.value)}
                placeholder={t('unitPricePh', 'Unit Price')}
                className="md:col-span-3 px-3 py-2 border border-gray-300 rounded-lg"
              />
              <button
                type="button"
                onClick={() => removeItem(idx)}
                disabled={items.length <= 1}
                className="md:col-span-1 text-red-600 hover:bg-red-50 py-2 rounded-lg disabled:opacity-30 text-sm"
              >
                {t('removeItemBtn', 'Del')}
              </button>
            </div>
          ))}
        </div>
      </div>

      {/* Bank Details */}
      <div>
        <h3 className="text-sm font-semibold text-gray-700 mb-3">
          {t('bankDetailsTitle', 'Bank Details (for payment)')}
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('bankNameLabel', 'Bank Name')}
            </label>
            <input
              type="text"
              name="bankName"
              value={formData.bankName || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('bankNamePh', 'e.g. SEB')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('bankAccountLabel', 'Account / IBAN / Bankgiro')}
            </label>
            <input
              type="text"
              name="bankAccount"
              value={formData.bankAccount || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('bankAccountPh', 'e.g. SE45 5000 0000 0583 9825 7466')}
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">
              {t('beneficiaryNameLabel', 'Beneficiary Name')}
            </label>
            <input
              type="text"
              name="bankAccountName"
              value={formData.bankAccountName || ''}
              onChange={handleChange}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              placeholder={t('companyNamePh', 'e.g. Global Factory Brand AB')}
            />
          </div>
        </div>
      </div>

      {/* Live Total & VAT Summary */}
      {(() => {
        const s2Subtotal = items.reduce(
          (sum, it) => sum + (Number(it.quantity) || 0) * (Number(it.price) || 0),
          0
        );
        const s2VatRate = Number(formData.taxRate ?? 25);
        const s2Vat = s2Subtotal * (s2VatRate / 100);
        const s2Total = s2Subtotal + s2Vat;
        const s2Curr = formData.currency || 'SEK';
        return (
          <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 flex flex-col items-end space-y-1">
            <div className="text-sm text-gray-600">
              {t('subtotalLabel', 'Subtotal')}: {s2Curr} {s2Subtotal.toFixed(2)}
            </div>
            <div className="text-sm text-gray-600">
              {t('vatLabel', 'VAT')} ({s2VatRate}%): {s2Curr} {s2Vat.toFixed(2)}
            </div>
            <div className="text-lg font-bold text-blue-600 pt-1 border-t border-gray-300 min-w-[180px] text-right">
              {t('total', 'Total')}: {s2Curr} {s2Total.toFixed(2)}
            </div>
          </div>
        );
      })()}
    </div>
  );
}
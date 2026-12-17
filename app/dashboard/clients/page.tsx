'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useLanguage } from '@/context/LanguageContext';

interface Client {
  id: string;
  name: string;
  phone: string;
  email: string;
  vatNumber: string;
}

const CLIENT_TEXT = {
  en: {
    title: 'Clients',
    addClient: '+ Add Client',
    name: 'Name',
    phone: 'Phone',
    email: 'Email',
    taxId: 'Tax ID',
    actions: 'Actions',
    noClients: 'No clients found',
    loading: 'Loading...',
    deleteConfirm: 'Delete this client?',
    deleteLabel: 'Delete',
    useClientLabel: 'Create Invoice',
    loadError: 'Could not load clients',
  },
  sv: {
    title: 'Kunder',
    addClient: '+ Lägg till kund',
    name: 'Namn',
    phone: 'Telefon',
    email: 'E-post',
    taxId: 'Org.nr / Momsnr',
    actions: 'Åtgärder',
    noClients: 'Inga kunder hittades',
    loading: 'Laddar...',
    deleteConfirm: 'Ta bort denna kund?',
    deleteLabel: 'Ta bort',
    useClientLabel: 'Skapa faktura',
    loadError: 'Kunde inte hämta kunder',
  },
  ar: {
    title: 'العملاء',
    addClient: '+ إضافة عميل',
    name: 'الاسم',
    phone: 'الهاتف',
    email: 'البريد الإلكتروني',
    taxId: 'الرقم الضريبي',
    actions: 'الإجراءات',
    noClients: 'لا يوجد عملاء',
    loading: 'جاري التحميل...',
    deleteConfirm: 'هل تريد حذف هذا العميل؟',
    deleteLabel: 'حذف',
    useClientLabel: 'إنشاء فاتورة',
    loadError: 'تعذر تحميل العملاء',
  },
  ku: {
    title: 'کڕیاران',
    addClient: '+ زیادکردنی کڕیار',
    name: 'ناو',
    phone: 'تەلەفۆن',
    email: 'ئیمەیڵ',
    taxId: 'ژمارەی باج',
    actions: 'کردارەکان',
    noClients: 'هیچ کڕیارێک نەدۆزرایەوە',
    loading: 'بارکردن...',
    deleteConfirm: 'ئەم کڕیارە بسڕیتەوە؟',
    deleteLabel: 'سڕینەوە',
    useClientLabel: 'دروستکردنی پسوولە',
    loadError: 'نەتوانرا کڕیارەکان بار بکرێن',
  },
} as const;

type SupportedLocale = keyof typeof CLIENT_TEXT;

export default function ClientsPage() {
  const { locale } = useLanguage();
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [storedLocale, setStoredLocale] = useState<SupportedLocale | null>(null);

  useEffect(() => {
    try {
      const savedLang = localStorage.getItem('fatura_locale') as SupportedLocale | null;
      if (savedLang && savedLang in CLIENT_TEXT) {
        setStoredLocale(savedLang);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const activeLocale: SupportedLocale =
    locale && locale in CLIENT_TEXT
      ? (locale as SupportedLocale)
      : storedLocale && storedLocale in CLIENT_TEXT
      ? storedLocale
      : 'en';

  const text = CLIENT_TEXT[activeLocale];
  const isRtl = activeLocale === 'ar' || activeLocale === 'ku';

  useEffect(() => {
    fetch('/api/clients')
      .then((res) => {
        if (!res.ok) throw new Error('Failed to fetch clients');
        return res.json();
      })
      .then((data) => {
        if (Array.isArray(data)) {
          setClients(data);
        } else {
          setClients([]);
        }
        setLoading(false);
      })
      .catch((err) => {
        console.error('Client fetch error:', err);
        setError(text.loadError);
        setClients([]);
        setLoading(false);
      });
  }, [text.loadError]);

  async function deleteClient(id: string) {
    if (!confirm(text.deleteConfirm)) return;
    try {
      await fetch(`/api/clients/${id}`, { method: 'DELETE' });
      setClients(clients.filter((c) => c.id !== id));
    } catch (err) {
      console.error('Delete client error:', err);
    }
  }

  return (
    <div className="space-y-6" dir={isRtl ? 'rtl' : 'ltr'}>
      <div className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          {text.title}
        </h1>
        <Link
          href="/dashboard/clients/new"
          className="px-4 py-2 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold transition"
        >
          {text.addClient}
        </Link>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 text-red-700 text-sm border border-red-200">
          {error}
        </div>
      )}

      <div className="overflow-x-auto bg-white dark:bg-slate-900 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
        <table className="w-full text-start border-collapse">
          <thead>
            <tr className="border-b border-slate-200 dark:border-slate-800 text-xs uppercase text-slate-500 dark:text-slate-400">
              <th className="py-3 px-4 text-start">{text.name}</th>
              <th className="py-3 px-4 text-start">{text.phone}</th>
              <th className="py-3 px-4 text-start">{text.email}</th>
              <th className="py-3 px-4 text-start">{text.taxId}</th>
              <th className="py-3 px-4 text-start">{text.actions}</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={5} className="py-6 px-4 text-center text-sm text-slate-500">
                  {text.loading}
                </td>
              </tr>
            ) : clients.length === 0 ? (
              <tr>
                <td colSpan={5} className="py-6 px-4 text-center text-sm text-slate-500">
                  {text.noClients}
                </td>
              </tr>
            ) : (
              clients.map((client) => (
                <tr
                  key={client.id}
                  className="border-b last:border-b-0 border-slate-100 dark:border-slate-800 text-sm"
                >
                  <td className="py-3 px-4">{client.name}</td>
                  <td className="py-3 px-4">{client.phone}</td>
                  <td className="py-3 px-4">{client.email}</td>
                  <td className="py-3 px-4">{client.vatNumber}</td>
                  <td className="py-3 px-4">
                    <div className="flex items-center gap-3"><Link href={`/${activeLocale}/invoice/new?clientName=${encodeURIComponent(client.name || '')}&clientPhone=${encodeURIComponent(client.phone || '')}&clientEmail=${encodeURIComponent(client.email || '')}&clientVatNumber=${encodeURIComponent(client.vatNumber || '')}`} className="text-blue-600 hover:underline text-xs font-medium">{text.useClientLabel}</Link><button
                      type="button"
                      onClick={() => deleteClient(client.id)}
                      className="text-red-600 hover:underline text-xs font-medium"
                    >
                      {text.deleteLabel}
                    </button></div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}

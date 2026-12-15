'use client';

import React, { Suspense, useCallback, useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter, useSearchParams } from 'next/navigation';
import LocaleHeader from '@/components/LocaleHeader';
import { useSession } from 'next-auth/react';
import { useLanguage } from '@/context/LanguageContext';

type LocaleKey = 'en' | 'sv' | 'ar' | 'ku';
type PlanKey = 'starter' | 'pro' | 'business';

interface PlanCardItem {
  key: PlanKey;
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  cta: string;
  paidPlan?: 'pro' | 'business';
  highlighted?: boolean;
}

interface LocalePricingContent {
  title: string;
  subtitle: string;
  plans: PlanCardItem[];
}

function toSafeText(value: unknown, fallback = ''): string {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' || typeof value === 'boolean') return String(value);
  return fallback;
}

const CONTENT: Record<LocaleKey, LocalePricingContent> = {
  en: {
    title: 'Simple, Transparent Pricing',
    subtitle: 'Start free and upgrade when your invoicing volume grows.',
    plans: [
      {
        key: 'starter',
        name: 'Starter',
        price: '$0',
        period: '/ month',
        description: 'Essential PDF invoicing with offline support.',
        features: ['Create and download PDF invoices', 'Multilingual support', 'QR payment codes'],
        cta: 'Start Free',
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '$19',
        period: '/ month',
        description: 'For freelancers and growing businesses.',
        features: ['Everything in Starter', 'Unlimited invoices and clients', 'Overdue tracking and reminders'],
        cta: 'Upgrade to Pro',
        paidPlan: 'pro',
        highlighted: true,
      },
      {
        key: 'business',
        name: 'Business',
        price: '$49',
        period: '/ month',
        description: 'For teams needing custom branding and priority support.',
        features: ['Everything in Pro', 'Priority support', 'Custom branding and templates', 'Add your company logo and custom branding'],
        cta: 'Upgrade to Business',
        paidPlan: 'business',
      },
    ],
  },
  sv: {
    title: 'Enkel och tydlig prissättning',
    subtitle: 'Börja gratis och uppgradera när behovet växer.',
    plans: [
      {
        key: 'starter',
        name: 'Start',
        price: '$0',
        period: '/ månad',
        description: 'Grundläggande PDF-fakturering med offlinestöd.',
        features: ['Skapa och ladda ner PDF-fakturor', 'Flerspråkigt stöd', 'QR-betalkoder'],
        cta: 'Börja gratis',
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '$19',
        period: '/ månad',
        description: 'För frilansare och växande företag.',
        features: ['Allt i Start', 'Obegränsat antal fakturor och kunder', 'Påminnelser och förfallokoll'],
        cta: 'Uppgradera till Pro',
        paidPlan: 'pro',
        highlighted: true,
      },
      {
        key: 'business',
        name: 'Företag',
        price: '$49',
        period: '/ månad',
        description: 'För team som behöver egen profil och prioriterad support.',
        features: ['Allt i Pro', 'Prioriterad support', 'Egen varumärkesprofil'],
        cta: 'Uppgradera till Företag',
        paidPlan: 'business',
      },
    ],
  },
  ar: {
    title: 'أسعار واضحة وبسيطة',
    subtitle: 'ابدأ مجاناً وقم بالترقية عندما تتوسع أعمالك.',
    plans: [
      {
        key: 'starter',
        name: 'البداية',
        price: '$0',
        period: '/ شهرياً',
        description: 'إنشاء فواتير PDF أساسية مع دعم العمل دون اتصال.',
        features: ['إنشاء وتنزيل فواتير PDF', 'دعم متعدد اللغات', 'رموز QR للدفع'],
        cta: 'ابدأ مجاناً',
      },
      {
        key: 'pro',
        name: 'احترافي',
        price: '$19',
        period: '/ شهرياً',
        description: 'للمستقلين والشركات النامية.',
        features: ['كل مزايا البداية', 'فواتير وعملاء غير محدودين', 'متابعة الفواتير المتأخرة'],
        cta: 'الترقية إلى Pro',
        paidPlan: 'pro',
        highlighted: true,
      },
      {
        key: 'business',
        name: 'أعمال',
        price: '$49',
        period: '/ شهرياً',
        description: 'للفرق التي تحتاج هوية مخصصة ودعماً أسرع.',
        features: ['كل مزايا احترافي', 'دعم فني ذو أولوية', 'هوية وعلامة تجارية مخصصة'],
        cta: 'الترقية إلى Business',
        paidPlan: 'business',
      },
    ],
  },
  ku: {
    title: 'نرخی ڕوون و ئاسان',
    subtitle: 'بەخۆڕایی دەست پێ بکە و کاتێک پێویستت بوو بەرز بکەرەوە.',
    plans: [
      {
        key: 'starter',
        name: 'دەستپێک',
        price: '$0',
        period: '/ مانگانە',
        description: 'دروستکردنی پسووڵەی PDF بە پشتگیری ئۆفلاین.',
        features: ['دروستکردن و داگرتنی پسووڵەی PDF', 'پشتگیری فرەزمان', 'کۆدی QR بۆ پارەدان'],
        cta: 'بەخۆڕایی دەست پێ بکە',
      },
      {
        key: 'pro',
        name: 'پرۆ',
        price: '$19',
        period: '/ مانگانە',
        description: 'بۆ فریلانسەر و کارە گەشەسەندووەکان.',
        features: ['هەموو تایبەتمەندییەکانی دەستپێک', 'پسووڵە و کڕیاری بێسنوور', 'بەدواداچوونی دواکەوتووەکان'],
        cta: 'بەرزکردنەوە بۆ Pro',
        paidPlan: 'pro',
        highlighted: true,
      },
      {
        key: 'business',
        name: 'بزنس',
        price: '$49',
        period: '/ مانگانە',
        description: 'بۆ تیمەکان کە براندی تایبەت و پشتگیری خێرایان دەوێت.',
        features: ['هەموو تایبەتمەندییەکانی پرۆ', 'پشتگیری لەپێشینە', 'براند و دیزاینی تایبەت'],
        cta: 'بەرزکردنەوە بۆ Business',
        paidPlan: 'business',
      },
    ],
  },
};

function normalizeLocale(val: string | null | undefined): LocaleKey | null {
  if (!val) return null;
  const base = val.trim().toLowerCase().split('-')[0];
  return base === 'en' || base === 'sv' || base === 'ar' || base === 'ku' ? base : null;
}

function PricingContentInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { status } = useSession();
  const { locale, setLocale } = useLanguage();
  const [resolvedLocale, setResolvedLocale] = useState<LocaleKey>('en');
  const [busyPlan, setBusyPlan] = useState<PlanKey | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  useEffect(() => {
    const readStored = (): LocaleKey | null => {
      try {
        return normalizeLocale(
          window.localStorage.getItem('fatura_locale') ||
            window.localStorage.getItem('locale') ||
            window.localStorage.getItem('language')
        );
      } catch {
        return null;
      }
    };

    const syncLocale = () => {
      const stored = readStored();
      const query = normalizeLocale(searchParams?.get('lang'));
      const currentCtx = normalizeLocale(locale);
      const nextLocale: LocaleKey = stored || currentCtx || query || 'en';

      setResolvedLocale((prev) => (prev === nextLocale ? prev : nextLocale));
      if (currentCtx !== nextLocale) {
        setLocale(nextLocale);
      }
    };

    syncLocale();

    const onLocaleChanged = () => syncLocale();
    const onStorage = (event: StorageEvent) => {
      if (
        !event.key ||
        event.key === 'fatura_locale' ||
        event.key === 'locale' ||
        event.key === 'language'
      ) {
        syncLocale();
      }
    };

    window.addEventListener('fatura:locale-changed', onLocaleChanged);
    window.addEventListener('storage', onStorage);
    return () => {
      window.removeEventListener('fatura:locale-changed', onLocaleChanged);
      window.removeEventListener('storage', onStorage);
    };
  }, [locale, searchParams, setLocale]);

  const safeLocale: LocaleKey = resolvedLocale;
  const isRtl = safeLocale === 'ar' || safeLocale === 'ku';
  const currentContent = useMemo(() => CONTENT[safeLocale] || CONTENT.en, [safeLocale]);

  const startStripeCheckout = useCallback(async (plan: 'pro' | 'business') => {
    setBusyPlan(plan);
    setErrorMsg('');
    try {
      const res = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || !data?.url) {
        setErrorMsg(toSafeText(data?.error, 'Unable to start Stripe checkout.'));
        setBusyPlan(null);
        return;
      }
      window.location.href = String(data.url);
    } catch (err) {
      setErrorMsg(toSafeText(err, 'Checkout failed. Please try again.'));
      setBusyPlan(null);
    }
  }, []);

  const handlePlanClick = useCallback(
    async (plan: PlanCardItem) => {
      if (!plan.paidPlan) {
        const targetPrefix = `/${safeLocale}`;
        router.push(status === 'authenticated' ? `${targetPrefix}/invoice/new` : `${targetPrefix}/login`);
        return;
      }
      await startStripeCheckout(plan.paidPlan);
    },
    [router, safeLocale, startStripeCheckout, status]
  );

  return (
    <>
      <LocaleHeader />
      <main
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-slate-50 dark:bg-slate-950 text-slate-900 dark:text-slate-100 py-16 px-4"
    >
      <div className="max-w-5xl mx-auto">
        <div className="mb-6">
          <Link
            data-pricing-back="true"
            href={`/${safeLocale}`}
            className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 dark:text-slate-300 hover:text-blue-600 dark:hover:text-blue-400 transition"
          >
            <span>{isRtl ? '→' : '←'}</span>
            <span>
              {safeLocale === 'sv'
                ? 'Tillbaka till startsidan'
                : safeLocale === 'ar'
                ? 'العودة إلى الرئيسية'
                : safeLocale === 'ku'
                ? 'گەڕانەوە بۆ سەرەکی'
                : 'Back to Home'}
            </span>
          </Link>
        </div>
        <div className="text-center mb-12">
          <h1 className="text-3xl sm:text-4xl font-bold tracking-tight">
            {toSafeText(currentContent.title)}
          </h1>
          <p className="mt-3 text-slate-600 dark:text-slate-400">
            {toSafeText(currentContent.subtitle)}
          </p>
        </div>

        {errorMsg ? (
          <div className="mb-8 rounded-lg border border-red-300 bg-red-50 px-4 py-3 text-sm text-red-800">
            {toSafeText(errorMsg)}
          </div>
        ) : null}

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {currentContent.plans.map((plan) => {
            const isBusy = busyPlan === plan.paidPlan;
            return (
              <div
                key={plan.key}
                className={`rounded-2xl border p-6 flex flex-col justify-between bg-white dark:bg-slate-900 ${
                  plan.highlighted
                    ? 'border-blue-600 ring-2 ring-blue-600/20'
                    : 'border-slate-200 dark:border-slate-800'
                }`}
              >
                <div>
                  <h2 className="text-xl font-semibold">{toSafeText(plan.name)}</h2>
                  <div className="mt-4 flex items-baseline gap-1">
                    <span className="text-3xl font-bold">{toSafeText(plan.price)}</span>
                    <span className="text-sm text-slate-500">{toSafeText(plan.period)}</span>
                  </div>
                  <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">
                    {toSafeText(plan.description)}
                  </p>
                  <ul className="mt-6 space-y-2.5 text-sm">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-start gap-2">
                        <span>&#10003;</span>
                        <span>{toSafeText(feature)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={Boolean(busyPlan)}
                  onClick={() => handlePlanClick(plan)}
                  className="mt-8 w-full rounded-lg bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-medium py-2.5 px-4 transition"
                >
                  {isBusy ? '...' : toSafeText(plan.cta)}
                </button>
              </div>
            );
          })}
        </div>
      </div>
      </main>
    </>
  );
}

export default function PricingPage() {
  return (
    <Suspense fallback={<div className="min-h-screen p-8 text-center">Loading...</div>}>
      <PricingContentInner />
    </Suspense>
  );
}
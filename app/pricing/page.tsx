'use client';

import React, { Suspense, useEffect, useState, useCallback } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { useSession } from 'next-auth/react';
import LocaleHeader from '@/components/LocaleHeader';
import { useLanguage } from '@/context/LanguageContext';

type PlanKey = 'free' | 'pro' | 'business';
type LocaleKey = 'en' | 'sv' | 'ar' | 'ku';

function toSafeText(value: unknown, fallback = ''): string {
  if (typeof value === 'string' || typeof value === 'number') return String(value);
  if (value && typeof value === 'object') {
    const record = value as Record<string, unknown>;
    if (typeof record.message === 'string') return record.message;
    if (typeof record.name === 'string') return record.name;
    try {
      return JSON.stringify(value);
    } catch {
      return fallback;
    }
  }
  return fallback;
}

const CONTENT: Record<
  LocaleKey,
  {
    title: string;
    subtitle: string;
    redirecting: string;
    rtl: boolean;
    plans: Array<{
      key: PlanKey;
      name: string;
      price: string;
      period: string;
      description: string;
      features: string[];
      cta: string;
      highlight?: boolean;
    }>;
  }
> = {
  en: {
    title: 'Simple, transparent pricing',
    subtitle: 'Start free with 2 invoices per month, or upgrade anytime for unlimited invoicing.',
    redirecting: 'Redirecting to checkout...',
    rtl: false,
    plans: [
      {
        key: 'free',
        name: 'Free',
        price: '$0',
        period: '/month',
        description: 'For freelancers getting started.',
        features: ['Up to 2 invoices per month', 'PDF export & public share links', '4 languages (EN, SV, AR, KU)'],
        cta: 'Start Free',
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '$9',
        period: '/month',
        description: 'For active freelancers and consultants.',
        features: ['Unlimited invoices', 'QR payment codes & overdue tracking', 'WhatsApp & direct link sharing'],
        cta: 'Upgrade to Pro',
        highlight: true,
      },
      {
        key: 'business',
        name: 'Business',
        price: '$29',
        period: '/month',
        description: 'For growing businesses and teams.',
        features: ['Everything in Pro', 'Priority support', 'Multi-currency & custom branding'],
        cta: 'Upgrade to Business',
      },
    ],
  },
  sv: {
    title: 'Enkla och tydliga priser',
    subtitle: 'Börja gratis med 2 fakturor per månad, eller uppgradera för obegränsad fakturering.',
    redirecting: 'Omdirigerar till betalning...',
    rtl: false,
    plans: [
      {
        key: 'free',
        name: 'Gratis',
        price: '0 kr',
        period: '/mån',
        description: 'För frilansare som vill komma igång.',
        features: ['Upp till 2 fakturor per månad', 'PDF-export & delbara länkar', '4 språk (EN, SV, AR, KU)'],
        cta: 'Börja gratis',
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '99 kr',
        period: '/mån',
        description: 'För aktiva frilansare och konsulter.',
        features: ['Obegränsat antal fakturor', 'QR-betalkoder & förfallospårning', 'Delning via WhatsApp & direktlänk'],
        cta: 'Uppgradera till Pro',
        highlight: true,
      },
      {
        key: 'business',
        name: 'Företag',
        price: '299 kr',
        period: '/mån',
        description: 'För växande företag och team.',
        features: ['Allt i Pro', 'Prioriterad support', 'Flera valutor & egen profil'],
        cta: 'Uppgradera till Företag',
      },
    ],
  },
  ar: {
    title: 'أسعار بسيطة وواضحة',
    subtitle: 'ابدأ مجاناً بفاتورتين شهرياً، أو قم بالترقية في أي وقت لفواتير غير محدودة.',
    redirecting: 'جارٍ التحويل إلى الدفع...',
    rtl: true,
    plans: [
      {
        key: 'free',
        name: 'مجاني',
        price: '$0',
        period: '/شهرياً',
        description: 'للمستقلين في بداية الطريق.',
        features: ['حتى فاتورتين شهرياً', 'تصدير PDF وروابط مشاركة عامة', '4 لغات (EN, SV, AR, KU)'],
        cta: 'ابدأ مجاناً',
      },
      {
        key: 'pro',
        name: 'احترافي (Pro)',
        price: '$9',
        period: '/شهرياً',
        description: 'للمستقلين والاستشاريين النشطين.',
        features: ['فواتير غير محدودة', 'رموز دفع QR وتتبع التأخير', 'مشاركة عبر واتساب وروابط مباشرة'],
        cta: 'الترقية إلى Pro',
        highlight: true,
      },
      {
        key: 'business',
        name: 'أعمال (Business)',
        price: '$29',
        period: '/شهرياً',
        description: 'للشركات والفرق المتنامية.',
        features: ['جميع مزايا Pro', 'دعم فني ذو أولوية', 'عملات متعددة وهوية مخصصة'],
        cta: 'الترقية إلى Business',
      },
    ],
  },
  ku: {
    title: 'نرخی سادە و ڕوون',
    subtitle: 'بە خۆڕایی دەست پێبکە بە ٢ پسوولە لە مانگێکدا، یان لە هەر کاتێکدا بەرزبکەرەوە بۆ پسوولەی بێسنوور.',
    redirecting: 'گواستنەوە بۆ پارەدان...',
    rtl: true,
    plans: [
      {
        key: 'free',
        name: 'خۆڕایی',
        price: '$0',
        period: '/مانگانە',
        description: 'بۆ سەربەخۆکارەکان لە سەرەتادا.',
        features: ['تا ٢ پسوولە لە مانگێکدا', 'دەرکردنی PDF و بەستەری گشتی', '٤ زمان (EN, SV, AR, KU)'],
        cta: 'بە خۆڕایی دەست پێبکە',
      },
      {
        key: 'pro',
        name: 'پڕۆ (Pro)',
        price: '$9',
        period: '/مانگانە',
        description: 'بۆ سەربەخۆکار و ڕاوێژکارە چالاکەکان.',
        features: ['پسوولەی بێسنوور', 'کۆدی پارەدانی QR و شوێنکەوتنی دواکەوتن', 'هاوبەشکردن بە واتسئەپ و بەستەر'],
        cta: 'بەرزکردنەوە بۆ Pro',
        highlight: true,
      },
      {
        key: 'business',
        name: 'بازرگانی (Business)',
        price: '$29',
        period: '/مانگانە',
        description: 'بۆ کۆمپانیا و تیمە گەشەسەندووەکان.',
        features: ['هەموو تایبەتمەندییەکانی Pro', 'پشتگیری لەپێشینە', 'دراوی جۆراوجۆر و براندی تایبەت'],
        cta: 'بەرزکردنەوە بۆ Business',
      },
    ],
  },
};

function PricingContentInner() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { data: session, status } = useSession();
  const { locale, setLocale } = useLanguage();
  const [resolvedLocale, setResolvedLocale] = useState<LocaleKey>('en');

  useEffect(() => {
    const queryLang = searchParams?.get('lang');
    let savedLang: string | null = null;
    try {
      savedLang =
        window.localStorage.getItem('fatura_locale') ||
        window.localStorage.getItem('locale');
    } catch {
      savedLang = null;
    }

    const candidate =
      (queryLang && ['en', 'sv', 'ar', 'ku'].includes(queryLang) ? queryLang : null) ||
      (savedLang && ['en', 'sv', 'ar', 'ku'].includes(savedLang) ? savedLang : null) ||
      (['en', 'sv', 'ar', 'ku'].includes(locale) ? locale : 'en');

    const nextLocale = candidate as LocaleKey;
    setResolvedLocale(nextLocale);
    if (nextLocale !== locale) {
      setLocale(nextLocale);
    }
  }, [locale, searchParams, setLocale]);

  const safeLocale: LocaleKey = resolvedLocale;
  const currentContent = CONTENT[safeLocale];

  const [busyPlan, setBusyPlan] = useState<PlanKey | null>(null);
  const [errorMsg, setErrorMsg] = useState<string>('');

  const startStripeCheckout = useCallback(async (plan: 'pro' | 'business') => {
    setBusyPlan(plan);
    setErrorMsg('');
    try {
      const res = await fetch('/api/stripe/checkout', {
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

  useEffect(() => {
    const checkoutPlan = searchParams?.get('checkout');
    if (
      status === 'authenticated' &&
      (checkoutPlan === 'pro' || checkoutPlan === 'business') &&
      !busyPlan
    ) {
      startStripeCheckout(checkoutPlan);
    }
  }, [status, searchParams, busyPlan, startStripeCheckout]);

  const handleSelectPlan = (plan: PlanKey) => {
    if (plan === 'free') {
      router.push(`/${safeLocale}/invoice/new`);
      return;
    }
    if (status !== 'authenticated' || !session?.user) {
      router.push(`/signup?plan=${plan}`);
      return;
    }
    startStripeCheckout(plan);
  };

  return (
    <div dir={currentContent.rtl ? 'rtl' : 'ltr'} className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <LocaleHeader />
      <main className="mx-auto max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-2xl text-center">
          <h1 className="text-3xl font-extrabold tracking-tight text-slate-900 dark:text-white sm:text-4xl">
            {toSafeText(currentContent.title)}
          </h1>
          <p className="mt-4 text-base text-slate-600 dark:text-slate-300">
            {toSafeText(currentContent.subtitle)}
          </p>
          {errorMsg ? (
            <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
              {toSafeText(errorMsg)}
            </div>
          ) : null}
        </div>

        <div className="mt-12 grid gap-8 md:grid-cols-3">
          {currentContent.plans.map((plan) => {
            const isBusy = busyPlan === plan.key;
            return (
              <div
                key={plan.key}
                className={`flex flex-col justify-between rounded-2xl border p-8 shadow-sm ${
                  plan.highlight
                    ? 'border-blue-600 bg-white ring-2 ring-blue-600 dark:bg-slate-900'
                    : 'border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900'
                }`}
              >
                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                    {toSafeText(plan.name)}
                  </h2>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    {toSafeText(plan.description)}
                  </p>
                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold text-slate-900 dark:text-white">
                      {toSafeText(plan.price)}
                    </span>
                    <span className="text-sm font-medium text-slate-500">
                      {toSafeText(plan.period)}
                    </span>
                  </div>
                  <ul className="mt-6 space-y-3 text-sm text-slate-700 dark:text-slate-300">
                    {plan.features.map((feature, idx) => (
                      <li key={idx} className="flex items-baseline gap-2">
                        <span className="shrink-0 font-bold text-blue-600">&#10003; {toSafeText(feature)}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <button
                  type="button"
                  disabled={Boolean(busyPlan)}
                  onClick={() => handleSelectPlan(plan.key)}
                  className={`mt-8 w-full rounded-xl px-4 py-3 text-sm font-semibold transition disabled:opacity-50 ${
                    plan.highlight
                      ? 'bg-blue-600 text-white hover:bg-blue-700'
                      : 'bg-slate-900 text-white hover:bg-slate-800 dark:bg-slate-800 dark:hover:bg-slate-700'
                  }`}
                >
                  {isBusy ? toSafeText(currentContent.redirecting) : toSafeText(plan.cta)}
                </button>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}

export default function PricingPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
          <LocaleHeader />
          <div className="mx-auto max-w-6xl px-4 py-16 text-center text-slate-600">
            Loading pricing...
          </div>
        </div>
      }
    >
      <PricingContentInner />
    </Suspense>
  );
}
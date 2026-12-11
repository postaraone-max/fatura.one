'use client';

import { useState } from 'react';
import { useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { CheckIcon } from '@heroicons/react/24/outline';
import { useLanguage } from '@/context/LanguageContext';
import LocaleHeader from '@/components/LocaleHeader';

type PlanKey = 'free' | 'pro' | 'business';

interface PlanContent {
  key: PlanKey;
  name: string;
  price: string;
  period?: string;
  description: string;
  features: string[];
  cta: string;
  popular?: boolean;
}

const PRICING_CONTENT: Record<string, { title: string; subtitle: string; plans: PlanContent[] }> = {
  en: {
    title: 'Simple, Transparent Pricing',
    subtitle: 'Choose the plan that fits your business needs. Upgrade or downgrade anytime.',
    plans: [
      {
        key: 'free',
        name: 'Free',
        price: '$0',
        description: 'Perfect for getting started',
        features: [
          '2 invoices per month',
          '2 templates',
          'Basic PDF export',
          'Email support',
        ],
        cta: 'Current Plan',
        popular: false,
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '$19',
        period: '/month',
        description: 'For growing businesses',
        features: [
          'Unlimited invoices',
          '5 professional templates',
          'Logo upload',
          'Send via email',
          'WhatsApp sharing',
          'View tracking',
          'Priority support',
        ],
        cta: 'Upgrade to Pro',
        popular: true,
      },
      {
        key: 'business',
        name: 'Business',
        price: '$49',
        period: '/month',
        description: 'For established companies with complex needs',
        features: [
          'Everything in Pro',
          'Custom VAT configurations',
          'Multi-currency support',
          'Team members & roles',
          'Dedicated account manager',
        ],
        cta: 'Upgrade to Business',
        popular: false,
      },
    ],
  },
  ar: {
    title: 'أسعار بسيطة وشفافة',
    subtitle: 'اختر الخطة التي تناسب احتياجات عملك. يمكنك الترقية أو التخفيض في أي وقت.',
    plans: [
      {
        key: 'free',
        name: 'المجانية',
        price: '0$',
        description: 'مثالية للبدء واستكشاف المنصة',
        features: [
          'فاتورتان شهرياً',
          'قالَبان متاحان',
          'تصدير أساسي بصيغة PDF',
          'دعم عبر البريد الإلكتروني',
        ],
        cta: 'الخطة الحالية',
        popular: false,
      },
      {
        key: 'pro',
        name: 'المحترفة (Pro)',
        price: '19$',
        period: '/شهرياً',
        description: 'للأعمال والشركات النامية',
        features: [
          'فواتير غير محدودة',
          '5 قوالب احترافية',
          'إمكانية رفع الشعار',
          'إرسال الفواتير عبر البريد',
          'مشاركة الفواتير عبر واتساب',
          'تتبع مشاهدات الفواتير',
          'أولوية في الدعم الفني',
        ],
        cta: 'الترقية إلى Pro',
        popular: true,
      },
      {
        key: 'business',
        name: 'الشركات (Business)',
        price: '49$',
        period: '/شهرياً',
        description: 'للشركات والمؤسسات ذات الاحتياجات المتقدمة',
        features: [
          'جميع ميزات Pro',
          'تخصيص متقدم لضريبة القيمة المضافة',
          'دعم متعدد للعملات',
          'إدارة فريق العمل والأدوار',
          'مدير حساب مخصص',
        ],
        cta: 'الترقية إلى Business',
        popular: false,
      },
    ],
  },
  sv: {
    title: 'Enkel och tydlig prissättning',
    subtitle: 'Välj den plan som passar ditt företag bäst. Uppgradera eller ändra när du vill.',
    plans: [
      {
        key: 'free',
        name: 'Gratis',
        price: '0 kr',
        description: 'Perfekt för att komma igång',
        features: [
          '2 fakturor per månad',
          '2 mallar',
          'Standard PDF-export',
          'E-postsupport',
        ],
        cta: 'Nuvarande plan',
        popular: false,
      },
      {
        key: 'pro',
        name: 'Pro',
        price: '199 kr',
        period: '/månad',
        description: 'För växande företag och entreprenörer',
        features: [
          'Obegränsat antal fakturor',
          '5 professionella mallar',
          'Logotypuppladdning',
          'Skicka via e-post',
          'Dela via WhatsApp',
          'Visningsspårning',
          'Prioriterad support',
        ],
        cta: 'Uppgradera till Pro',
        popular: true,
      },
      {
        key: 'business',
        name: 'Business',
        price: '499 kr',
        period: '/månad',
        description: 'För etablerade bolag med större behov',
        features: [
          'Allt som ingår i Pro',
          'Svensk moms (25%, 12%, 6%, 0%)',
          'Stöd för flera valutor (SEK, EUR, USD)',
          'Bankgiro & IBAN-fält',
          'Dedikerad kontakperson',
        ],
        cta: 'Uppgradera till Business',
        popular: false,
      },
    ],
  },
  ku: {
    title: 'نرخی سادە و ڕوون',
    subtitle: 'ئەو پلانە هەڵبژێرە کە لەگەڵ کارەکەت دەگونجێت. هەرکاتێک بتەوێت دەتوانیت پلانی کارەکەت بگۆڕیت.',
    plans: [
      {
        key: 'free',
        name: 'بێبەرامبەر',
        price: '$0',
        description: 'گونجاوە بۆ دەستپێکردن',
        features: [
          '٢ پسوولە لە مانگێکدا',
          '٢ شێوازی پسوولە',
          'دەرکردنی PDF',
          'پشتیوانی ئیمەیڵ',
        ],
        cta: 'پلانی ئێستا',
        popular: false,
      },
      {
        key: 'pro',
        name: 'پڕۆ (Pro)',
        price: '$19',
        period: '/مانگانە',
        description: 'بۆ کار و کۆمپانیا گەشەسەندووەکان',
        features: [
          'پسوولەی بێسنوور',
          '٥ شێوازی پرۆفیشناڵ',
          'دانانی لۆگۆ',
          'ناردن لە ڕێگەی ئیمەیڵ',
          'هاوبەشکردن بە واتسئەپ',
          'پشتیوانی خێرا',
        ],
        cta: 'نوێکردنەوە بۆ پڕۆ',
        popular: true,
      },
      {
        key: 'business',
        name: 'بزنس (Business)',
        price: '$49',
        period: '/مانگانە',
        description: 'بۆ کۆمپانیا گەورەکان بە پێداویستی تایبەت',
        features: [
          'هەموو تایبەتمەندییەکانی پڕۆ',
          'پشتیوانی چەندین دراو',
          'تیمی کار و بەڕێوەبردن',
          'بەڕێوەبەری تایبەت بۆ هەژمارەکەت',
        ],
        cta: 'نوێکردنەوە بۆ بزنس',
        popular: false,
      },
    ],
  },
};

export default function PricingPage() {
  const { data: session, status } = useSession();
  const router = useRouter();
  const { locale } = useLanguage();
  const [loadingPlan, setLoadingPlan] = useState<PlanKey | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const activeLocale = (locale && PRICING_CONTENT[locale]) ? locale : 'en';
  const currentContent = PRICING_CONTENT[activeLocale];

  const handleCheckout = async (planKey: PlanKey) => {
    setErrorMsg(null);

    if (planKey === 'free') {
      router.push(session ? '/invoices' : '/register');
      return;
    }

    if (status !== 'authenticated' || !session?.user) {
      router.push(`/login?callbackUrl=${encodeURIComponent('/pricing')}`);
      return;
    }

    try {
      setLoadingPlan(planKey);
      const res = await fetch('/api/payment/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ plan: planKey }),
      });

      const data = await res.json();
      if (!res.ok || !data?.url) {
        throw new Error(data?.error || 'Could not start Stripe checkout');
      }

      window.location.href = data.url;
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Checkout failed';
      setErrorMsg(msg);
      setLoadingPlan(null);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-950">
      <LocaleHeader />
      <main className="py-12 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto" dir={activeLocale === 'ar' || activeLocale === 'ku' ? 'rtl' : 'ltr'}>
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h1 className="text-3xl font-extrabold text-slate-900 dark:text-white sm:text-4xl">
            {currentContent.title}
          </h1>
          <p className="mt-4 text-lg text-slate-600 dark:text-slate-300">
            {currentContent.subtitle}
          </p>
          {errorMsg && (
            <p className="mt-4 inline-block rounded-lg border border-red-200 bg-red-50 px-4 py-2 text-sm text-red-700">
              {errorMsg}
            </p>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">
          {currentContent.plans.map((plan) => {
            const isBusy = loadingPlan === plan.key;
            return (
              <div
                key={plan.name}
                className={`flex flex-col justify-between rounded-2xl border p-8 shadow-sm transition relative ${
                  plan.popular
                    ? 'border-blue-600 ring-2 ring-blue-600 bg-white dark:bg-slate-800'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white shadow-sm">
                    {activeLocale === 'ar' ? 'الأكثر طلباً' : activeLocale === 'sv' ? 'Mest populär' : activeLocale === 'ku' ? 'زۆرترین داواکاری' : 'Most Popular'}
                  </span>
                )}

                <div>
                  <h2 className="text-xl font-bold text-slate-900 dark:text-white">{plan.name}</h2>
                  <p className="mt-2 text-sm text-slate-500 dark:text-slate-400 min-h-[40px]">
                    {plan.description}
                  </p>

                  <div className="mt-6 flex items-baseline gap-1">
                    <span className="text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                      {plan.price}
                    </span>
                    {plan.period && (
                      <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
                        {plan.period}
                      </span>
                    )}
                  </div>

                  <ul className="mt-6 space-y-3">
                    {plan.features.map((feature) => (
                      <li key={feature} className="flex items-start gap-3 text-sm text-slate-600 dark:text-slate-300">
                        <CheckIcon className="h-5 w-5 text-blue-600 shrink-0 mt-0.5" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-8 pt-4">
                  {plan.key === 'free' ? (
                    <Link
                      href={session ? '/invoices' : '/register'}
                      className="w-full block text-center py-2.5 px-4 rounded-lg text-sm font-semibold transition bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100"
                    >
                      {plan.cta}
                    </Link>
                  ) : (
                    <button
                      type="button"
                      disabled={loadingPlan !== null}
                      onClick={() => handleCheckout(plan.key)}
                      className={`w-full block text-center py-2.5 px-4 rounded-lg text-sm font-semibold transition disabled:opacity-60 ${
                        plan.popular
                          ? 'bg-blue-600 hover:bg-blue-700 text-white shadow-sm'
                          : 'bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-100'
                      }`}
                    >
                      {isBusy ? 'Redirecting to Stripe...' : plan.cta}
                    </button>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </main>
    </div>
  );
}
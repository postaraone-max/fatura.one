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

const PRICING_CONTENT: Record<string, { title: string; subtitle: string; popularBadge: string; redirecting: string; plans: PlanContent[] }> = {
  en: {
    title: 'Simple, Transparent Pricing',
    subtitle: 'Choose the plan that fits your business needs. Upgrade or downgrade anytime.',
    popularBadge: 'Most Popular',
    redirecting: 'Redirecting to Stripe...',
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
  sv: {
    title: 'Enkel och tydlig priss\u00e4ttning',
    subtitle: 'V\u00e4lj den plan som passar ditt f\u00f6retag b\u00e4st. Uppgradera eller \u00e4ndra n\u00e4r du vill.',
    popularBadge: 'Mest popul\u00e4r',
    redirecting: 'Omdirigerar till Stripe...',
    plans: [
      {
        key: 'free',
        name: 'Gratis',
        price: '0 kr',
        description: 'Perfekt f\u00f6r att komma ig\u00e5ng',
        features: [
          '2 fakturor per m\u00e5nad',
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
        period: '/m\u00e5nad',
        description: 'F\u00f6r v\u00e4xande f\u00f6retag och entrepren\u00f6rer',
        features: [
          'Obegr\u00e4nsat antal fakturor',
          '5 professionella mallar',
          'Logotypuppladdning',
          'Skicka via e-post',
          'Dela via WhatsApp',
          'Visningssp\u00e5rning',
          'Prioriterad support',
        ],
        cta: 'Uppgradera till Pro',
        popular: true,
      },
      {
        key: 'business',
        name: 'Business',
        price: '499 kr',
        period: '/m\u00e5nad',
        description: 'F\u00f6r etablerade bolag med st\u00f6rre behov',
        features: [
          'Allt som ing\u00e5r i Pro',
          'Anpassade momsinst\u00e4llningar',
          'St\u00f6d f\u00f6r flera valutor',
          'Teammedlemmar och roller',
          'Dedikerad kontoansvarig',
        ],
        cta: 'Uppgradera till Business',
        popular: false,
      },
    ],
  },
  ar: {
    title: '\u0623\u0633\u0639\u0627\u0631 \u0628\u0633\u064a\u0637\u0629 \u0648\u0634\u0641\u0627\u0641\u0629',
    subtitle: '\u0627\u062e\u062a\u0631 \u0627\u0644\u062e\u0637\u0629 \u0627\u0644\u062a\u064a \u062a\u0646\u0627\u0633\u0628 \u0627\u062d\u062a\u064a\u0627\u062c\u0627\u062a \u0639\u0645\u0644\u0643. \u064a\u0645\u0643\u0646\u0643 \u0627\u0644\u062a\u0631\u0642\u064a\u0629 \u0623\u0648 \u0627\u0644\u062a\u062e\u0641\u064a\u0636 \u0641\u064a \u0623\u064a \u0648\u0642\u062a.',
    popularBadge: '\u0627\u0644\u0623\u0643\u062b\u0631 \u0637\u0644\u0628\u0627\u064b',
    redirecting: '\u062c\u0627\u0631\u064a \u0627\u0644\u062a\u062d\u0648\u064a\u0644 \u0625\u0644\u0649 Stripe...',
    plans: [
      {
        key: 'free',
        name: '\u0627\u0644\u0645\u062c\u0627\u0646\u064a\u0629',
        price: '0$',
        description: '\u0645\u062b\u0627\u0644\u064a\u0629 \u0644\u0644\u0628\u062f\u0621 \u0648\u0627\u0633\u062a\u0643\u0634\u0627\u0641 \u0627\u0644\u0645\u0646\u0635\u0629',
        features: [
          '\u0641\u0627\u062a\u0648\u0631\u062a\u0627\u0646 \u0634\u0647\u0631\u064a\u0627\u064b',
          '\u0642\u0627\u0644\u0628\u0627\u0646 \u0645\u062a\u0627\u062d\u0627\u0646',
          '\u062a\u0635\u062f\u064a\u0631 \u0623\u0633\u0627\u0633\u064a \u0628\u0635\u064a\u063a\u0629 PDF',
          '\u062f\u0639\u0645 \u0639\u0628\u0631 \u0627\u0644\u0628\u0631\u064a\u062f \u0627\u0644\u0625\u0644\u0643\u062a\u0631\u0648\u0646\u064a',
        ],
        cta: '\u0627\u0644\u062e\u0637\u0629 \u0627\u0644\u062d\u0627\u0644\u064a\u0629',
        popular: false,
      },
      {
        key: 'pro',
        name: '\u0627\u0644\u0645\u062d\u062a\u0631\u0641\u0629 (Pro)',
        price: '19$',
        period: '/\u0634\u0647\u0631\u064a\u0627\u064b',
        description: '\u0644\u0644\u0623\u0639\u0645\u0627\u0644 \u0648\u0627\u0644\u0634\u0631\u0643\u0627\u062a \u0627\u0644\u0646\u0627\u0645\u064a\u0629',
        features: [
          '\u0641\u0648\u0627\u062a\u064a\u0631 \u063a\u064a\u0631 \u0645\u062d\u062f\u0648\u062f\u0629',
          '5 \u0642\u0648\u0627\u0644\u0628 \u0627\u062d\u062a\u0631\u0627\u0641\u064a\u0629',
          '\u0625\u0645\u0643\u0627\u0646\u064a\u0629 \u0631\u0641\u0639 \u0627\u0644\u0634\u0639\u0627\u0631',
          '\u0625\u0631\u0633\u0627\u0644 \u0627\u0644\u0641\u0648\u0627\u062a\u064a\u0631 \u0639\u0628\u0631 \u0627\u0644\u0628\u0631\u064a\u062f',
          '\u0645\u0634\u0627\u0631\u0643\u0629 \u0627\u0644\u0641\u0648\u0627\u062a\u064a\u0631 \u0639\u0628\u0631 \u0648\u0627\u062a\u0633\u0627\u0628',
          '\u062a\u062a\u0628\u0639 \u0645\u0634\u0627\u0647\u062f\u0627\u062a \u0627\u0644\u0641\u0648\u0627\u062a\u064a\u0631',
          '\u0623\u0648\u0644\u0648\u064a\u0629 \u0641\u064a \u0627\u0644\u062f\u0639\u0645 \u0627\u0644\u0641\u0646\u064a',
        ],
        cta: '\u0627\u0644\u062a\u0631\u0642\u064a\u0629 \u0625\u0644\u0649 Pro',
        popular: true,
      },
      {
        key: 'business',
        name: '\u0627\u0644\u0634\u0631\u0643\u0627\u062a (Business)',
        price: '49$',
        period: '/\u0634\u0647\u0631\u064a\u0627\u064b',
        description: '\u0644\u0644\u0634\u0631\u0643\u0627\u062a \u0648\u0627\u0644\u0645\u0624\u0633\u0633\u0627\u062a \u0630\u0627\u062a \u0627\u0644\u0627\u062d\u062a\u064a\u0627\u062c\u0627\u062a \u0627\u0644\u0645\u062a\u0642\u062f\u0645\u0629',
        features: [
          '\u062c\u0645\u064a\u0639 \u0645\u064a\u0632\u0627\u062a Pro',
          '\u062a\u062e\u0635\u064a\u0635 \u0645\u062a\u0642\u062f\u0645 \u0644\u0636\u0631\u064a\u0628\u0629 \u0627\u0644\u0642\u064a\u0645\u0629 \u0627\u0644\u0645\u0636\u0627\u0641\u0629',
          '\u062f\u0639\u0645 \u0645\u062a\u0639\u062f\u062f \u0644\u0644\u0639\u0645\u0644\u0627\u062a',
          '\u0625\u062f\u0627\u0631\u0629 \u0641\u0631\u064a\u0642 \u0627\u0644\u0639\u0645\u0644 \u0648\u0627\u0644\u0623\u062f\u0648\u0627\u0631',
          '\u0645\u062f\u064a\u0631 \u062d\u0633\u0627\u0628 \u0645\u062e\u0635\u0635',
        ],
        cta: '\u0627\u0644\u062a\u0631\u0642\u064a\u0629 \u0625\u0644\u0649 Business',
        popular: false,
      },
    ],
  },
  ku: {
    title: '\u0646\u0631\u062e\u06cc \u0633\u0627\u062f\u06d5 \u0648 \u0695\u0648\u0648\u0646',
    subtitle: '\u0626\u06d5\u0648 \u067e\u0644\u0627\u0646\u06d5 \u0647\u06d5\u06b5\u0628\u0698\u06ce\u0631\u06d5 \u06a9\u06d5 \u0644\u06d5\u06af\u06d5\u06b5 \u06a9\u0627\u0631\u06d5\u06a9\u06d5\u062a \u062f\u06d5\u06af\u0648\u0646\u062c\u06ce\u062a. \u0647\u06d5\u0631\u06a9\u0627\u062a\u06ce\u06a9 \u0628\u062a\u06d5\u0648\u06ce\u062a \u062f\u06d5\u062a\u0648\u0627\u0646\u06cc\u062a \u067e\u0644\u0627\u0646\u06cc \u06a9\u0627\u0631\u06d5\u06a9\u06d5\u062a \u0628\u06af\u06c6\u0695\u06cc\u062a.',
    popularBadge: '\u0632\u06c6\u0631\u062a\u0631\u06cc\u0646 \u062f\u0627\u0648\u0627\u06a9\u0627\u0631\u06cc',
    redirecting: '\u0626\u0627\u0631\u0627\u0633\u062a\u06d5\u06a9\u0631\u062f\u0646 \u0628\u06c6 Stripe...',
    plans: [
      {
        key: 'free',
        name: '\u0628\u06ce\u0628\u06d5\u0631\u0627\u0645\u0628\u06d5\u0631',
        price: '$0',
        description: '\u06af\u0648\u0646\u062c\u0627\u0648\u06d5 \u0628\u06c6 \u062f\u06d5\u0633\u062a\u067e\u06ce\u06a9\u0631\u062f\u0646',
        features: [
          '\u0662 \u067e\u0633\u0648\u0648\u0644\u06d5 \u0644\u06d5 \u0645\u0627\u0646\u06af\u06ce\u06a9\u062f\u0627',
          '\u0662 \u0634\u06ce\u0648\u0627\u0632\u06cc \u067e\u0633\u0648\u0648\u0644\u06d5',
          '\u062f\u06d5\u0631\u06a9\u0631\u062f\u0646\u06cc PDF',
          '\u067e\u0634\u062a\u06af\u06cc\u0631\u06cc \u0626\u06cc\u0645\u06d5\u06cc\u06b5',
        ],
        cta: '\u067e\u0644\u0627\u0646\u06cc \u0626\u06ce\u0633\u062a\u0627',
        popular: false,
      },
      {
        key: 'pro',
        name: '\u067e\u0695\u06c6 (Pro)',
        price: '$19',
        period: '/\u0645\u0627\u0646\u06af\u0627\u0646\u06d5',
        description: '\u0628\u06c6 \u06a9\u0627\u0631 \u0648 \u06a9\u06c6\u0645\u067e\u0627\u0646\u06cc\u0627 \u06af\u06d5\u0634\u06d5\u0633\u06d5\u0646\u062f\u0648\u0648\u06d5\u06a9\u0627\u0646',
        features: [
          '\u067e\u0633\u0648\u0648\u0644\u06d5\u06cc \u0628\u06ce\u0633\u0646\u0648\u0648\u0631',
          '\u0665 \u0634\u06ce\u0648\u0627\u0632\u06cc \u067e\u0631\u06c6\u0641\u06cc\u0634\u0646\u0627\u06b5',
          '\u062f\u0627\u0646\u0627\u0646\u06cc \u0644\u06c6\u06af\u06c6',
          '\u0646\u0627\u0631\u062f\u0646 \u0644\u06d5 \u0695\u06ce\u06af\u06d5\u06cc \u0626\u06cc\u0645\u06d5\u06cc\u06b5',
          '\u0647\u0627\u0648\u0628\u06d5\u0634\u06a9\u0631\u062f\u0646 \u0628\u06d5 \u0648\u0627\u062a\u0633\u0626\u06d5\u067e',
          '\u0634\u0648\u06ce\u0646\u06a9\u06d5\u0648\u062a\u0646\u06cc \u0628\u06cc\u0646\u06cc\u0646\u06cc \u067e\u0633\u0648\u0648\u0644\u06d5',
          '\u067e\u0634\u062a\u06af\u06cc\u0631\u06cc \u062e\u06ce\u0631\u0627',
        ],
        cta: '\u0646\u0648\u06ce\u06a9\u0631\u062f\u0646\u06d5\u0648\u06d5 \u0628\u06c6 \u067e\u0695\u06c6',
        popular: true,
      },
      {
        key: 'business',
        name: '\u0628\u0632\u0646\u0633 (Business)',
        price: '$49',
        period: '/\u0645\u0627\u0646\u06af\u0627\u0646\u06d5',
        description: '\u0628\u06c6 \u06a9\u06c6\u0645\u067e\u0627\u0646\u06cc\u0627 \u06af\u06d5\u0648\u0631\u06d5\u06a9\u0627\u0646 \u0628\u06d5 \u067e\u06ce\u062f\u0627\u0648\u06cc\u0633\u062a\u06cc \u062a\u0627\u06cc\u0628\u06d5\u062a',
        features: [
          '\u0647\u06d5\u0645\u0648\u0648 \u062a\u0627\u06cc\u0628\u06d5\u062a\u0645\u06d5\u0646\u062f\u06cc\u06cc\u06d5\u06a9\u0627\u0646\u06cc \u067e\u0695\u06c6',
          '\u0695\u06ce\u06a9\u062e\u0633\u062a\u0646\u06cc \u062a\u0627\u06cc\u0628\u06d5\u062a\u06cc \u0628\u0627\u062c (VAT)',
          '\u067e\u0634\u062a\u06af\u06cc\u0631\u06cc \u0686\u06d5\u0646\u062f\u06cc\u0646 \u062f\u0631\u0627\u0648',
          '\u0626\u06d5\u0646\u062f\u0627\u0645\u0627\u0646\u06cc \u062a\u06cc\u0645 \u0648 \u0695\u06c6\u06b5\u06d5\u06a9\u0627\u0646',
          '\u0628\u06d5\u0695\u06ce\u0648\u06d5\u0628\u06d5\u0631\u06cc \u062a\u0627\u06cc\u0628\u06d5\u062a \u0628\u06c6 \u0647\u06d5\u0698\u0645\u0627\u0631\u06d5\u06a9\u06d5\u062a',
        ],
        cta: '\u0646\u0648\u06ce\u06a9\u0631\u062f\u0646\u06d5\u0648\u06d5 \u0628\u06c6 \u0628\u0632\u0646\u0633',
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
                key={plan.key}
                className={`flex flex-col justify-between rounded-2xl border p-8 shadow-sm transition relative ${
                  plan.popular
                    ? 'border-blue-600 ring-2 ring-blue-600 bg-white dark:bg-slate-800'
                    : 'border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900'
                }`}
              >
                {plan.popular && (
                  <span className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-3 py-1 rounded-full text-xs font-semibold bg-blue-600 text-white shadow-sm">
                    {currentContent.popularBadge}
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
                      {isBusy ? currentContent.redirecting : plan.cta}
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
'use client';

import { useRouter, usePathname } from 'next/navigation';
function ChevronDown({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className={className} aria-hidden="true">
      <path fillRule="evenodd" d="M5.23 7.21a.75.75 0 011.06.02L10 11.168l3.71-3.938a.75.75 0 111.08 1.04l-4.25 4.5a.75.75 0 01-1.08 0l-4.25-4.5a.75.75 0 01.02-1.06z" clipRule="evenodd" />
    </svg>
  );
}
import { useState, useEffect } from 'react';
import { useLanguage, languages } from '@/context/LanguageContext';

export default function LanguageSwitcher() {
  const router = useRouter();
  const pathname = usePathname();
  const { locale, setLocale } = useLanguage();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  const switchLanguage = (newLocale: keyof typeof languages) => {
    setLocale(newLocale);

    try {
      localStorage.setItem('fatura_locale', newLocale);
      localStorage.setItem('locale', newLocale);
      localStorage.setItem('language', newLocale);
      window.dispatchEvent(new Event('fatura:locale-changed'));
    } catch {
      // ignore storage errors
    }

    if (!pathname) return;

    // Routes outside [locale] like /dashboard/*, /pricing, or /invoice/* stay on the same path
    const isUnlocalizedRoute =
      pathname.startsWith('/dashboard') ||
      pathname.startsWith('/pricing') ||
      pathname.startsWith('/invoice');

    if (isUnlocalizedRoute) {
      router.refresh();
      return;
    }

    // Localized routes: replace leading locale segment or prepend it
    const pathWithoutLocale = pathname.replace(/^\/(en|sv|ku|ar)/, '') || '';
    const newPath =
      pathWithoutLocale === '' || pathWithoutLocale === '/'
        ? `/${newLocale}`
        : `/${newLocale}${pathWithoutLocale}`;

    router.push(newPath);
  };

  if (!mounted) {
    return (
      <div className="flex items-center gap-1 px-3 py-2 rounded-lg text-sm text-slate-500">
        <span>🌐</span>
        <span className="hidden sm:inline">Loading...</span>
      </div>
    );
  }

  const currentFlag = languages[locale]?.flag || '🌐';
  const currentName = languages[locale]?.name || locale;

  return (
    <div className="relative group">
      <button
        type="button"
        className="flex items-center gap-1.5 px-3 py-2 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 transition text-sm font-medium text-slate-700 dark:text-slate-200"
      >
        <span>{currentFlag}</span>
        <span className="hidden sm:inline">{currentName}</span>
        <ChevronDown className="w-4 h-4 text-slate-500" />
      </button>

      <div className="absolute right-0 mt-1 w-44 bg-white dark:bg-slate-900 rounded-lg shadow-lg border border-slate-200 dark:border-slate-800 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-150 z-50 py-1">
        {Object.entries(languages).map(([code, { name, flag }]) => (
          <button
            key={code}
            type="button"
            onClick={() => switchLanguage(code as keyof typeof languages)}
            className={`w-full px-3.5 py-2 text-left hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-2.5 text-sm transition ${
              locale === code
                ? 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 font-semibold'
                : 'text-slate-700 dark:text-slate-200'
            }`}
          >
            <span>{flag}</span>
            <span>{name}</span>
            {locale === code && <span className="ml-auto text-blue-600 dark:text-blue-400">✓</span>}
          </button>
        ))}
      </div>
    </div>
  );
}
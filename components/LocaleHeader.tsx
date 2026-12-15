'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useSession, signOut } from "next-auth/react";
import LanguageSwitcher from '@/components/LanguageSwitcher';
import { useLanguage } from '@/context/LanguageContext';

const LABELS = {
  en: {
    home: 'Home',
    invoices: 'Invoices',
    createInvoice: 'Create Free Invoice',
    clients: 'Clients',
    pricing: 'Pricing',
    login: 'Login',
    signUp: 'Sign Up',
    logout: 'Logout',
  },
  sv: {
    home: 'Hem',
    invoices: 'Fakturor',
    createInvoice: 'Skapa gratis faktura',
    clients: 'Kunder',
    pricing: 'Priser',
    login: 'Logga in',
    signUp: 'Skapa konto',
    logout: 'Logga ut',
  },
  ar: {
    home: 'الرئيسية',
    invoices: 'الفواتير',
    createInvoice: 'إنشاء فاتورة مجانية',
    clients: 'العملاء',
    pricing: 'الأسعار',
    login: 'تسجيل الدخول',
    signUp: 'إنشاء حساب',
    logout: 'تسجيل الخروج',
  },
  ku: {
    home: 'سەرەکی',
    invoices: 'پسوولەکان',
    createInvoice: 'دروستكردنی پسوولە',
    clients: 'کڕیاران',
    pricing: 'نرخەکان',
    login: 'چوونەژوورەوە',
    signUp: 'خۆتۆمارکردن',
    logout: 'چوونەدەرەوە',
  },
} as const;

type SupportedLocale = keyof typeof LABELS;

function readSavedLocale(): SupportedLocale | null {
  if (typeof window === 'undefined') return null;
  try {
    const saved =
      window.localStorage.getItem('fatura_locale') ||
      window.localStorage.getItem('locale');
    if (saved && saved in LABELS) {
      return saved as SupportedLocale;
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export default function LocaleHeader() {
  const { data: session } = useSession();
  const pathname = usePathname();
  const { locale } = useLanguage();
  const [user, setUser] = useState<{ name?: string; email?: string } | null>(null);
  const [storedLocale, setStoredLocale] = useState<SupportedLocale | null>(null);

  useEffect(() => {
    const savedLang = readSavedLocale();
    if (savedLang) {
      setStoredLocale(savedLang);
    }

    try {
      const stored =
        localStorage.getItem('user') ||
        localStorage.getItem('fatura_user') ||
        localStorage.getItem('auth_user');
      if (stored) {
        try {
          const parsed = JSON.parse(stored);
          if (parsed && typeof parsed === 'object') {
            setUser(parsed);
            return;
          }
        } catch {
          setUser({ email: stored });
          return;
        }
      }
      setUser(null);
    } catch {
      setUser(null);
    }
  }, [pathname, locale]);

  const pathSegment = pathname?.split('/')[1] as SupportedLocale | undefined;
  const isUnlocalizedRoute =
    Boolean(pathname?.startsWith('/pricing')) || Boolean(pathname?.startsWith('/dashboard'));

  const activeLocale: SupportedLocale = isUnlocalizedRoute
    ? storedLocale && storedLocale in LABELS
      ? storedLocale
      : locale && locale in LABELS
      ? (locale as SupportedLocale)
      : 'en'
    : pathSegment && pathLocaleInLabels(pathSegment)
    ? pathSegment
    : locale && locale in LABELS
    ? (locale as SupportedLocale)
    : storedLocale && storedLocale in LABELS
    ? storedLocale
    : 'en';

  function pathLocaleInLabels(seg: string): seg is SupportedLocale {
    return seg in LABELS;
  }

  const handleLogout = () => {
    try {
      localStorage.clear();
      sessionStorage.clear();
    } catch (e) {}
    signOut({ callbackUrl: `/${activeLocale}/login`, redirect: true });
  };

  const text = LABELS[activeLocale];
  const isLoggedIn = Boolean(user);
  const rawDisplay = user?.name || user?.email || ''; const displayName = typeof rawDisplay === 'string' ? rawDisplay : '';

  const navLinks = [
    { href: `/${activeLocale}/invoice/new`, label: text?.createInvoice || "Create Free Invoice" },

    { href: `/${activeLocale}`, label: text.home },
    { href: `/${activeLocale}/dashboard`, label: text.invoices },
    { href: '/dashboard/clients', label: text.clients },
    { href: '/pricing', label: text.pricing },
  ];

  return (
    <header className="bg-white/95 dark:bg-gray-900/95 backdrop-blur shadow-sm border-b border-gray-200 dark:border-gray-800 sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-20">
          <div className="flex items-center gap-8">
            <Link href={`/${activeLocale}`} aria-label="Home" className="flex items-center shrink-0">
              <Image
                src="/logo.png"
                alt="Fatura Logo"
                width={64}
                height={64}
                className="w-16 h-16 object-contain rounded-lg"
              />
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              {navLinks.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    className={`text-sm font-medium transition ${
                      isActive
                        ? 'text-blue-600 dark:text-blue-400 font-semibold'
                        : 'text-slate-600 dark:text-slate-300 hover:text-slate-900 dark:hover:text-white'
                    }`}
                  >
                    {item.label}
                  </Link>
                );
              })}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <LanguageSwitcher />

            {isLoggedIn ? (
              <>
                {displayName && (
                  <span className="hidden sm:inline-block px-3 py-1.5 rounded-full bg-slate-100 dark:bg-slate-800 text-xs font-medium text-slate-700 dark:text-slate-200">
                    {displayName}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleLogout}
                  className="px-3.5 py-1.5 rounded-lg border border-slate-300 dark:border-slate-700 text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 text-sm font-medium transition"
                >
                  {text.logout}
                </button>
              </>
            ) : (
              <>
                {session?.user ? (
              <div className="flex items-center gap-2.5 rounded-full border border-blue-200 bg-blue-50/80 px-2.5 py-1">
                <span
                  className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-extrabold uppercase text-white shadow-2xs"
                  title={session.user.email || session.user.name || "User"}
                >
                  {((session.user.name || session.user.email || "U").trim().charAt(0) || "U").toUpperCase()}
                </span>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="text-xs font-semibold text-slate-700 hover:text-rose-600 transition-colors cursor-pointer"
                >
                  {text.logout}
                </button>
              </div>
            ) : (
              <>
                <Link
                  href={`/${activeLocale}/login`}
                  className="px-3.5 py-1.5 text-sm font-medium text-slate-700 dark:text-slate-200 hover:text-blue-600 transition"
                >
                  {text.login}
                </Link>
                <Link
                  href={`/${activeLocale}/register`}
                  className="px-3.5 py-1.5 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg transition"
                >
                  {text.signUp}
                </Link>
              </>
            )}
              </>
            )}
          </div>
        </div>
      </div>
    </header>
  );
}

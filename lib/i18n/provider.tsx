'use client';

import React, { createContext, useContext, useEffect, useState, useCallback } from 'react';
import { translations, defaultLocale, Locale } from './translations';

const VALID_LOCALES: Locale[] = ['en', 'sv', 'ku', 'ar'];

function normalizeLocale(val: unknown): Locale | null {
  if (typeof val !== 'string') return null;
  const clean = val.trim().toLowerCase() as Locale;
  return VALID_LOCALES.includes(clean) ? clean : null;
}

function readStoredLocale(): Locale | null {
  if (typeof window === 'undefined') return null;
  try {
    for (const key of ['fatura_locale', 'locale', 'language']) {
      const found = normalizeLocale(window.localStorage.getItem(key));
      if (found) return found;
    }
  } catch {
    // ignore storage access issues
  }
  return null;
}

type I18nContextType = {
  locale: Locale;
  setLocale: (locale: Locale) => void;
  t: (key: string, fallback?: string) => string;
  dir: 'ltr' | 'rtl';
};

const I18nContext = createContext<I18nContextType | undefined>(undefined);

export function I18nProvider({ children, initialLocale }: { children: React.ReactNode; initialLocale?: Locale }) {
  const [locale, setLocaleState] = useState<Locale>(normalizeLocale(initialLocale) || defaultLocale);

  const applyLocale = useCallback((next: Locale, persist = true, reloadPage = false) => {
    setLocaleState((prev) => {
      const changed = prev !== next;
      if (persist && typeof window !== 'undefined') {
        try {
          window.localStorage.setItem('fatura_locale', next);
          window.localStorage.setItem('locale', next);
          window.localStorage.setItem('language', next);
        } catch {
          // ignore storage errors
        }
      }
      if (typeof document !== 'undefined') {
        document.documentElement.lang = next;
      }
      if (reloadPage && changed && typeof window !== 'undefined') {
        window.location.reload();
      }
      return next;
    });
  }, []);

  useEffect(() => {
    const stored = readStoredLocale();
    if (stored) {
      applyLocale(stored, false, false);
    }

    const handleStorage = (e: StorageEvent) => {
      if (!e.key || ['fatura_locale', 'locale', 'language'].includes(e.key)) {
        const next = readStoredLocale();
        if (next) applyLocale(next, false, false);
      }
    };

    const handleLocaleSync = () => {
      const next = readStoredLocale();
      if (next) applyLocale(next, false, false);
    };

    window.addEventListener('storage', handleStorage);
    window.addEventListener('fatura:locale-changed', handleLocaleSync);

    const intervalId = window.setInterval(() => {
      const polled = readStoredLocale();
      if (polled) {
        setLocaleState((curr) => (curr === polled ? curr : polled));
      }
    }, 400);

    return () => {
      window.removeEventListener('storage', handleStorage);
      window.removeEventListener('fatura:locale-changed', handleLocaleSync);
      window.clearInterval(intervalId);
    };
  }, [applyLocale]);

  const setLocale = useCallback(
    (newLocale: Locale) => {
      const valid = normalizeLocale(newLocale) || defaultLocale;
      applyLocale(valid, true, true);
    },
    [applyLocale]
  );

  const t = useCallback(
    (key: string, fallback?: string): string => {
      const keys = key.split('.');
      let result: unknown = translations[locale];
      for (const k of keys) {
        if (result && typeof result === 'object' && k in result) {
          result = (result as Record<string, unknown>)[k];
        } else {
          return fallback ?? key;
        }
      }
      return typeof result === 'string' ? result : (fallback ?? key);
    },
    [locale]
  );

  const dir: 'ltr' | 'rtl' = locale === 'ar' ? 'rtl' : 'ltr';

  return (
    <I18nContext.Provider value={{ locale, setLocale, t, dir }}>
      {children}
    </I18nContext.Provider>
  );
}

export function useI18n() {
  const context = useContext(I18nContext);
  if (!context) throw new Error('useI18n must be used within I18nProvider');
  return context;
}
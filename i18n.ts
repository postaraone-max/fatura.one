import { getRequestConfig } from 'next-intl/server';
import { notFound } from 'next/navigation';

export const locales = ['en', 'sv', 'ku', 'ar'];
export const defaultLocale = 'en';

export default getRequestConfig(async ({ locale }) => {
  if (!locales.includes(locale as any)) notFound();

  // ✅ FIXED: Added 'locale' property
  return {
    locale: locale,
    messages: (await import(`./messages/${locale}.json`)).default,
  };
});
import ContactModal from "@/components/ContactModal";
'use client';

import { usePathname } from 'next/navigation';
import { useLanguage } from '@/context/LanguageContext';

const SUPPORT_EMAIL = 'support@fatura.one';

const FOOTER_TEXT = {
  en: {
    needHelp: 'Need help with login, billing, or an invoice?',
    contactLabel: 'Contact Support',
    subject: 'Fatura.one Support Request',
  },
  sv: {
    needHelp: 'Behöver du hjälp med inloggning, betalning eller en faktura?',
    contactLabel: 'Kontakta support',
    subject: 'Fatura.one Supportärende',
  },
  ar: {
    needHelp: 'هل تحتاج إلى مساعدة في تسجيل الدخول أو الدفع أو الفواتير؟',
    contactLabel: 'تواصل مع الدعم',
    subject: 'طلب دعم Fatura.one',
  },
  ku: {
    needHelp: 'پێویستت بە یارمەتی هەیە بۆ چوونەژوورەوە، پارەدان یان پسوولە؟',
    contactLabel: 'پەیوەندی بە پشتگیری بکە',
    subject: 'داواکاری پشتگیری Fatura.one',
  },
} as const;

type FooterLocale = keyof typeof FOOTER_TEXT;

export default function SupportFooter() {
  const pathname = usePathname();
  const { locale } = useLanguage();

  const seg = pathname?.split('/')[1] as FooterLocale | undefined;
  const activeLocale: FooterLocale =
    seg && seg in FOOTER_TEXT
      ? seg
      : locale && locale in FOOTER_TEXT
      ? (locale as FooterLocale)
      : 'en';

  const t = FOOTER_TEXT[activeLocale];
  const isRtl = activeLocale === 'ar' || activeLocale === 'ku';
  const mailHref = `mailto:${SUPPORT_EMAIL}?subject=${encodeURIComponent(t.subject)}`;

  return (
    <footer
      dir={isRtl ? 'rtl' : 'ltr'}
      className="border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-gray-900 mt-12"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm text-slate-600 dark:text-slate-300">
        <p>© {new Date().getFullYear()} Fatura.one — Global Factory Brand AB</p>
        <div className="flex items-center gap-2">
          <span>{t.needHelp}</span>
          <a
            href={mailHref}
            className="font-semibold text-blue-600 dark:text-blue-400 hover:underline"
          >
            {t.contactLabel} ({SUPPORT_EMAIL})
          </a>
        </div>
      </div>
    </footer>
  );
}
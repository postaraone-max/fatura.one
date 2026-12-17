'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { usePathname } from 'next/navigation';
import {
  AppWindow,
  ArrowRight,
  Building2,
  Calculator,
  CheckCircle2,
  FileCheck2,
  Landmark,
  LayoutDashboard,
  ShieldCheck,
  Sparkles,
  Users,
} from 'lucide-react';
import { useLanguage } from '@/context/LanguageContext';

type SupportedLocale = 'en' | 'sv' | 'ar' | 'ku';

interface BentoCardItem {
  title: string;
  description: string;
  span: 'darkWide' | 'standard' | 'half';
  icon: 'vat' | 'ai' | 'tax' | 'bank' | 'clients' | 'doc' | 'app';
  showVatPills?: boolean;
}

interface HomeLocaleCopy {
  tag: string;
  headlineStart: string;
  headlineAccent: string;
  headlineEnd: string;
  lead: string;
  primaryCta: string;
  webAppCta: string;
  pricingCta: string;
  proofItems: string[];
  mockBadgeLabel: string;
  mockTopBadge: string;
  mockInvoiceLabel: string;
  mockFromLabel: string;
  mockFromCompany: string;
  mockFromId: string;
  mockToLabel: string;
  mockToCompany: string;
  mockToId: string;
  mockLine1: string;
  mockLine1Amount: string;
  mockLine2: string;
  mockLine2Amount: string;
  mockVatRow: string;
  mockVatAmount: string;
  mockTotalMeta: string;
  mockTotalValue: string;
  mockActionLabel: string;
  mockBottomBadge: string;
  stripItems: string[];
  eyebrow: string;
  bentoTitle: string;
  bentoSubtitle: string;
  bentoCards: BentoCardItem[];
  stepsEyebrow: string;
  stepsTitle: string;
  steps: { title: string; description: string }[];
  ctaTitle: string;
  ctaSubtitle: string;
  ctaPrimary: string;
  ctaWebApp: string;
  footerNote: string;
}

const CONTENT: Record<SupportedLocale, HomeLocaleCopy> = {
  en: {
    tag: 'Built for Sweden · Ready for the world',
    headlineStart: 'Free Invoices that look ',
    headlineAccent: 'sharp',
    headlineEnd: ' and get paid faster.',
    lead: 'Start free with no credit card or time-limited trial. Create tax-ready PDF invoices with automatic VAT, QR payment codes, and 4 languages—unpaid Free invoices carry a subtle fatura.one stamp, while Business ($49/mo) unlocks your own company logo.',
    primaryCta: 'Create Free Invoice',
    webAppCta: 'Open Web App',
    pricingCta: 'View Pricing',
    proofItems: ['No credit card', '25 · 15 · 12 · 6 · 0% VAT', '4 languages'],
    mockBadgeLabel: 'AI filled the lines',
    mockTopBadge: '● Paid',
    mockInvoiceLabel: 'INVOICE · #2026-0148',
    mockFromLabel: 'From',
    mockFromCompany: 'Nordlys Studio AB',
    mockFromId: 'Org.nr 559012-3456',
    mockToLabel: 'To',
    mockToCompany: 'Vega Consulting AB',
    mockToId: 'VAT SE5560987654',
    mockLine1: 'Brand identity system',
    mockLine1Amount: '24 000 kr',
    mockLine2: 'Web app interface',
    mockLine2Amount: '38 500 kr',
    mockVatRow: 'VAT 25%',
    mockVatAmount: '15 625 kr',
    mockTotalMeta: 'Total due · IBAN & Bankgiro ready',
    mockTotalValue: '78 125 kr',
    mockActionLabel: 'Web App Ready',
    mockBottomBadge: 'VAT calculated instantly',
    stripItems: [
      '25% · 15% · 12% · 6% · 0% VAT',
      'IBAN & bank details',
      'Clean client & invoice flow',
      'Web app workspace',
      'SV · EN · AR · KU',
    ],
    eyebrow: 'Platform & Web App',
    bentoTitle: 'Everything an invoice needs. Nothing it doesn’t.',
    bentoSubtitle: 'Free offline PDF invoice generator for freelancers and small businesses. Calculate VAT automatically, add QR codes, and share invoices via WhatsApp across web and mobile.',
    bentoCards: [
      {
        title: 'Automatic VAT, zero mistakes',
        description: 'Pick a rate and every line and total updates with precision for domestic and cross-border billing.',
        span: 'darkWide',
        icon: 'vat',
        showVatPills: true,
      },
      {
        title: 'Structured line items',
        description: 'Build clear scopes and totals without spreadsheet friction.',
        span: 'standard',
        icon: 'ai',
      },
      {
        title: 'Tax & org IDs',
        description: 'Keep sender and client company numbers and VAT IDs organized and ready to reuse.',
        span: 'standard',
        icon: 'tax',
      },
      {
        title: 'Bank & payout details',
        description: 'Include IBAN, account numbers, and payment terms cleanly on every invoice.',
        span: 'standard',
        icon: 'bank',
      },
      {
        title: 'Client directory',
        description: 'Manage recurring B2B clients and jump straight into billing from one workspace.',
        span: 'standard',
        icon: 'clients',
      },
      {
        title: 'Clean, structured documents',
        description: 'Produce sharp, easy-to-read invoice layouts that reflect an established business.',
        span: 'half',
        icon: 'doc',
      },
      {
        title: 'Responsive Web App experience',
        description: 'Switch smoothly between marketing overview and active invoice and client management.',
        span: 'half',
        icon: 'app',
      },
    ],
    stepsEyebrow: 'How it works',
    stepsTitle: 'From blank page to sent in three steps.',
    steps: [
      {
        title: 'Set company & bank details',
        description: 'Add your business identity, tax IDs, and bank details once so every invoice starts accurate.',
      },
      {
        title: 'Add client & VAT rate',
        description: 'Select your client, enter line items, and apply 25%, 15%, 12%, 6%, or 0% VAT.',
      },
      {
        title: 'Launch & manage in Web App',
        description: 'Review totals, export clean invoice documents, and track records inside the web app.',
      },
    ],
    ctaTitle: 'Run your invoicing from a cleaner workspace.',
    ctaSubtitle: 'Start in the web app or compare plans built for independent founders and growing teams.',
    ctaPrimary: 'Launch Web App',
    ctaWebApp: 'See Pricing',
    footerNote: 'Fatura.one · B2B invoicing & web app for Sweden and global teams',
  },
  sv: {
    tag: 'Byggt för Sverige · Redo för världen',
    headlineStart: 'Gratis fakturor som ser ',
    headlineAccent: 'skarpa',
    headlineEnd: ' ut och får betalt snabbare.',
    lead: 'Börja gratis utan kreditkort eller tidsbegränsad provperiod. Skapa momsriktiga PDF-fakturor med automatisk moms, QR-betalkoder och 4 språk – obetalda gratisfakturor har en diskret fatura.one-stämpel medan Business (49 $/mån) låser upp din egen företagslogotyp.',
    primaryCta: 'Skapa gratis faktura',
    webAppCta: 'Öppna webbapp',
    pricingCta: 'Se priser',
    proofItems: ['Inget kort krävs', '25 · 15 · 12 · 6 · 0% moms', '4 språk'],
    mockBadgeLabel: 'Snabb ifyllnad',
    mockTopBadge: '● Betald',
    mockInvoiceLabel: 'FAKTURA · #2026-0148',
    mockFromLabel: 'Från',
    mockFromCompany: 'Nordlys Studio AB',
    mockFromId: 'Org.nr 559012-3456',
    mockToLabel: 'Till',
    mockToCompany: 'Vega Consulting AB',
    mockToId: 'Moms SE5560987654',
    mockLine1: 'Visuell identitet',
    mockLine1Amount: '24 000 kr',
    mockLine2: 'Webbapp & gränssnitt',
    mockLine2Amount: '38 500 kr',
    mockVatRow: 'Moms 25%',
    mockVatAmount: '15 625 kr',
    mockTotalMeta: 'Att betala · Bank & IBAN redo',
    mockTotalValue: '78 125 kr',
    mockActionLabel: 'Webbapp',
    mockBottomBadge: 'Moms beräknad direkt',
    stripItems: [
      '25% · 15% · 12% · 6% · 0% moms',
      'Bankgiro, konto & IBAN',
      'Smidig kund- & fakturahantering',
      'Aktiv webbapp',
      'SV · EN · AR · KU',
    ],
    eyebrow: 'Plattform & webbapp',
    bentoTitle: 'Allt en faktura behöver. Inget onödigt.',
    bentoSubtitle: 'Enkelt och gratis faktureringsprogram för småföretag och frilansare. Skapa PDF-faktura med moms och QR-kod offline och skicka direkt via WhatsApp.',
    bentoCards: [
      {
        title: 'Automatisk moms utan fel',
        description: 'Välj momssats så uppdateras rader och summor direkt för svensk och internationell fakturering.',
        span: 'darkWide',
        icon: 'vat',
        showVatPills: true,
      },
      {
        title: 'Tydliga fakturarader',
        description: 'Bygg rena uppställningar och delsummor utan krångel.',
        span: 'standard',
        icon: 'ai',
      },
      {
        title: 'Org.nr & momsnummer',
        description: 'Håll avsändarens och kundens organisations- och momsnummer samlade.',
        span: 'standard',
        icon: 'tax',
      },
      {
        title: 'Bank- & betaluppgifter',
        description: 'Visa betalningsinformation, konto och IBAN tydligt på varje faktura.',
        span: 'standard',
        icon: 'bank',
      },
      {
        title: 'Kundregister',
        description: 'Samla dina företagskunder och gå direkt till fakturering i webbappen.',
        span: 'standard',
        icon: 'clients',
      },
      {
        title: 'Strukturerade fakturor',
        description: 'Skapa prydliga och lättlästa fakturor som stärker ditt varumärke.',
        span: 'half',
        icon: 'doc',
      },
      {
        title: 'Responsiv webbapp',
        description: 'Arbeta smidigt med fakturor och kunder direkt i webbläsaren.',
        span: 'half',
        icon: 'app',
      },
    ],
    stepsEyebrow: 'Så fungerar det',
    stepsTitle: 'Från start till skickad faktura i tre steg.',
    steps: [
      {
        title: 'Fyll i företags- & bankdata',
        description: 'Spara bolagsuppgifter, skattenummer och betalinfo en gång.',
      },
      {
        title: 'Välj kund & momssats',
        description: 'Lägg till kund och rader och tillämpa 25%, 15%, 12%, 6% eller 0% moms.',
      },
      {
        title: 'Hantera i webbappen',
        description: 'Granska totalbelopp, ladda ned färdig faktura och följ upp i webbappen.',
      },
    ],
    ctaTitle: 'Driv faktureringen i ett renare arbetsflöde.',
    ctaSubtitle: 'Öppna webbappen direkt eller jämför planerna för frilansare och bolag.',
    ctaPrimary: 'Öppna webbapp',
    ctaWebApp: 'Se priser',
    footerNote: 'Fatura.one · B2B-fakturering & webbapp för svenska och globala företag',
  },
  ar: {
    tag: 'مصمم للسوق السويدي · وجاهز للعالم',
    headlineStart: 'فواتير مجانية ',
    headlineAccent: 'واضحة',
    headlineEnd: ' وتحصيل أسرع للمستحقات.',
    lead: 'ابدأ مجاناً بدون بطاقة ائتمان أو فترة تجريبية محدودة. أنشئ فواتير PDF جاهزة للضريبة مع ضريبة تلقائية ورموز QR و4 لغات — تحمل فواتير الخطة المجانية غير المدفوعة ختم fatura.one خفيفاً بينما تتيح خطة Business (49$/شهر) شعار شركتك الخاص.',
    primaryCta: 'إنشاء فاتورة مجانية',
    webAppCta: 'دخول تطبيق الويب',
    pricingCta: 'عرض الأسعار',
    proofItems: ['بدون بطاقة بنكية', 'ضرائب 25 · 15 · 12 · 6 · 0%', '4 لغات'],
    mockBadgeLabel: 'تعبئة سريعة للبنود',
    mockTopBadge: '● مدفوعة',
    mockInvoiceLabel: 'فاتورة · #2026-0148',
    mockFromLabel: 'من',
    mockFromCompany: 'نوردليس ستوديو AB',
    mockFromId: 'سجل 559012-3456',
    mockToLabel: 'إلى',
    mockToCompany: 'فيغا للاستشارات AB',
    mockToId: 'ضريبة SE5560987654',
    mockLine1: 'تصميم الهوية التجارية',
    mockLine1Amount: '24 000 kr',
    mockLine2: 'تطوير واجهة تطبيق الويب',
    mockLine2Amount: '38 500 kr',
    mockVatRow: 'ضريبة 25%',
    mockVatAmount: '15 625 kr',
    mockTotalMeta: 'الإجمالي المستحق · جاهز للتحويل البنكي',
    mockTotalValue: '78 125 kr',
    mockActionLabel: 'تطبيق الويب',
    mockBottomBadge: 'حساب فوري للضريبة',
    stripItems: [
      'ضرائب 25% · 15% · 12% · 6% · 0%',
      'بيانات الحساب والبنك',
      'إدارة العملاء والفواتير',
      'تطبيق ويب متكامل',
      'عربي · سويدي · إنجليزي · كردي',
    ],
    eyebrow: 'المنصة وتطبيق الويب',
    bentoTitle: 'كل ما تحتاجه الفاتورة. بلا تعقيد.',
    bentoSubtitle: 'برنامج فواتير مجاني وسريع لإنشاء فاتورة PDF ضريبية بدون إنترنت مع رمز QR وإرسالها مباشرة عبر واتساب للشركات الصغيرة والمستقلين.',
    bentoCards: [
      {
        title: 'حساب تلقائي للضريبة بلا أخطاء',
        description: 'اختر النسبة لتتحدث البنود والإجماليات فوراً بدقة للفواتير المحلية والدولية.',
        span: 'darkWide',
        icon: 'vat',
        showVatPills: true,
      },
      {
        title: 'بنود منظمة وواضحة',
        description: 'أضف الخدمات والكميات واحسب المجاميع بوضوح تام.',
        span: 'standard',
        icon: 'ai',
      },
      {
        title: 'أرقام الضريبة والشركات',
        description: 'احفظ أرقام الضريبة وسجلات المرسل والعميل لاستخدامها بسهولة.',
        span: 'standard',
        icon: 'tax',
      },
      {
        title: 'البيانات البنكية والسداد',
        description: 'أدرج بيانات الحساب البنكي وطرق الدفع بوضوح في كل فاتورة.',
        span: 'standard',
        icon: 'bank',
      },
      {
        title: 'سجل العملاء',
        description: 'نظّم بيانات عملائك وانتقل مباشرة إلى إصدار الفواتير من مكان واحد.',
        span: 'standard',
        icon: 'clients',
      },
      {
        title: 'مستندات مرتبة وجاهزة',
        description: 'أخرج فواتير بتصميم مهني يليق بشركتك أمام العملاء.',
        span: 'half',
        icon: 'doc',
      },
      {
        title: 'تجربة تطبيق ويب سلسة',
        description: 'انتقل بمرونة بين الصفحة التعريفية ولوحة الفواتير والعملاء.',
        span: 'half',
        icon: 'app',
      },
    ],
    stepsEyebrow: 'خطوات العمل',
    stepsTitle: 'من البداية إلى الفاتورة الجاهزة في ثلاث خطوات.',
    steps: [
      {
        title: 'أدخل بيانات الشركة والبنك',
        description: 'سجّل بيانات المنشأة والرقم الضريبي والحساب البنكي مرة واحدة.',
      },
      {
        title: 'حدد العميل ونسبة الضريبة',
        description: 'اختر العميل وأضف البنود مع نسب 25% أو 15% أو 12% أو 6% أو 0%.',
      },
      {
        title: 'تابع وأدر عبر تطبيق الويب',
        description: 'راجع الإجماليات ونزّل الفاتورة وتابع سجلاتك داخل تطبيق الويب.',
      },
    ],
    ctaTitle: 'أدِر فواتيرك من مساحة عمل أكثر تنظيماً.',
    ctaSubtitle: 'ابدأ مباشرة في تطبيق الويب أو استعرض الباقات المناسبة لأعمالك.',
    ctaPrimary: 'افتح تطبيق الويب',
    ctaWebApp: 'عرض الأسعار',
    footerNote: 'Fatura.one · فوترة B2B وتطبيق ويب للشركات في السويد وحول العالم',
  },
  ku: {
    tag: 'بۆ بازاڕی سوید · ئامادە بۆ جیهان',
    headlineStart: 'پسوولەی بێبەرامبەری ',
    headlineAccent: 'ڕێک و ڕوون',
    headlineEnd: ' و وەرگرتنەوەی خێراتری پارە.',
    lead: 'بێبەرامبەر دەست پێ بکە بەبێ کارتی بانکی یان ماوەی تاقیکردنەوەی سنووردار. پسوولەی PDF بە باجی خۆکار، کۆدی QR و 4 زمان دروست بکە — پسوولە نەدراوەکانی بێبەرامبەر مۆرێکی بچووکی fatura.one لەسەرە و پلانی Business ($49/مانگ) لۆگۆی کۆمپانیاکەت چالاک دەکات.',
    primaryCta: 'دروستکردنی پسوولەی بێبەرامبەر',
    webAppCta: 'کردنەوەی وێب ئەپ',
    pricingCta: 'بینینی نرخەکان',
    proofItems: ['بێ کارتی بانکی', 'باجی 25 · 15 · 12 · 6 · 0%', '4 زمان'],
    mockBadgeLabel: 'پڕکردنەوەی خێرا',
    mockTopBadge: '● دراوە',
    mockInvoiceLabel: 'پسوولە · #2026-0148',
    mockFromLabel: 'لە',
    mockFromCompany: 'نۆردلیس ستۆدیۆ AB',
    mockFromId: 'تۆمار 559012-3456',
    mockToLabel: 'بۆ',
    mockToCompany: 'ڤێگا بۆ ڕاوێژکاری AB',
    mockToId: 'باج SE5560987654',
    mockLine1: 'دیزاینی ناسنامەی بازرگانی',
    mockLine1Amount: '24 000 kr',
    mockLine2: 'ڕووکاری وێب ئەپ',
    mockLine2Amount: '38 500 kr',
    mockVatRow: 'باجی 25%',
    mockVatAmount: '15 625 kr',
    mockTotalMeta: 'کۆی گشتی · ئامادە بۆ حەواڵەی بانک',
    mockTotalValue: '78 125 kr',
    mockActionLabel: 'وێب ئەپ',
    mockBottomBadge: 'باج بە خێرایی هەژمار کراوە',
    stripItems: [
      'باجی 25% · 15% · 12% · 6% · 0%',
      'زانیاری هەژمار و بانک',
      'بەڕێوەبردنی کڕیار و پسوولە',
      'وێب ئەپی چالاک',
      'کوردی · سویدی · ئینگلیزی · عەرەبی',
    ],
    eyebrow: 'سیستەم و وێب ئەپ',
    bentoTitle: 'هەموو شتێک بۆ پسوولەیەکی ڕێک. بێ زیادەڕەوی.',
    bentoSubtitle: 'بەرنامەی دروستکردنی پسووڵە و فاتوورە بەخۆڕایی، کارکردن بەبێ ئینتەرنێت، هەژمارکردنی باج و QR کۆد لەگەڵ ناردنی ڕاستەوخۆ بە وەتسئەپ.',
    bentoCards: [
      {
        title: 'هەژمارکردنی خۆکاری باج بێ هەڵە',
        description: 'ڕێژەی باج هەڵبژێرە و هەموو بڕەکان و کۆی گشتی بە دروستی نوێ دەبنەوە.',
        span: 'darkWide',
        icon: 'vat',
        showVatPills: true,
      },
      {
        title: 'بڕگەی ڕێک و ڕوون',
        description: 'خزمەتگوزاری و بڕەکان بە ئاسانی و ڕێکوپێکی ڕێکبخە.',
        span: 'standard',
        icon: 'ai',
      },
      {
        title: 'ژمارەی باج و کۆمپانیا',
        description: 'زانیاری باج و تۆماری نێرەر و کڕیار بە پارێزراوی هەڵبگرە.',
        span: 'standard',
        icon: 'tax',
      },
      {
        title: 'زانیاری بانک و پارەدان',
        description: 'هەژماری بانک و زانیاری پارەدان بە ڕوونی لە پسوولەدا دابنێ.',
        span: 'standard',
        icon: 'bank',
      },
      {
        title: 'تۆماری کڕیاران',
        description: 'کڕیارەکانت ڕێکبخە و راستەوخۆ بچۆ ناو دروستکردنی پسوولەی بێبەرامبەر لە وێب ئەپ.',
        span: 'standard',
        icon: 'clients',
      },
      {
        title: 'پسوولەی ڕێکخراو و جوان',
        description: 'پسوولەیەکی ڕێک و پڕ متمانە دروست بکە کە شایستەی کارەکەت بێت.',
        span: 'half',
        icon: 'doc',
      },
      {
        title: 'ئەزموونی گونجاوی وێب ئەپ',
        description: 'بە ئاسانی لە نێوان لاپەڕەی سەرەکی و بەشی پسوولە و کڕیاران هاتوچۆ بکە.',
        span: 'half',
        icon: 'app',
      },
    ],
    stepsEyebrow: 'چۆن کار دەکات',
    stepsTitle: 'لە سەرەتاوە تا پسوولەی ئامادە بە سێ هەنگاو.',
    steps: [
      {
        title: 'زانیاری کۆمپانیا و بانک بنووسە',
        description: 'زانیاری کۆمپانیا، ژمارەی باج و هەژماری بانک تەنها یەکجار تۆمار بکە.',
      },
      {
        title: 'کڕیار و ڕێژەی باج دیاری بکە',
        description: 'کڕیار هەڵبژێرە، بڕگەکان زیاد بکە و باجی 25%، 15%، 12%، 6% یان 0% دابنێ.',
      },
      {
        title: 'لە وێب ئەپ بەڕێوەی ببە',
        description: 'کۆی گشتی ببینە، پسوولە ئامادە بکە و لە ناو وێب ئەپدا بەدواداچوونی بۆ بکە.',
      },
    ],
    ctaTitle: 'کاروباری پسوولەکانت لە شوێنێکی ڕێکتردا بەڕێوە ببە.',
    ctaSubtitle: 'راستەوخۆ وێب ئەپ بکەرەوە یان پلانەکان ببینە بۆ کار و کۆمپانیاکان.',
    ctaPrimary: 'کردنەوەی وێب ئەپ',
    ctaWebApp: 'بینینی نرخەکان',
    footerNote: 'Fatura.one · سیستەمی پسوولەی B2B و وێب ئەپ بۆ سوید و جیهان',
  },
};

function CardGlyph({ kind, isDark }: { kind: BentoCardItem['icon']; isDark?: boolean }) {
  const tone = isDark ? 'text-teal-300' : 'text-teal-700 dark:text-teal-300';
  switch (kind) {
    case 'vat':
      return <Calculator className={`w-5 h-5 ${tone}`} />;
    case 'ai':
      return <Sparkles className={`w-5 h-5 ${tone}`} />;
    case 'tax':
      return <ShieldCheck className={`w-5 h-5 ${tone}`} />;
    case 'bank':
      return <Landmark className={`w-5 h-5 ${tone}`} />;
    case 'clients':
      return <Users className={`w-5 h-5 ${tone}`} />;
    case 'app':
      return <AppWindow className={`w-5 h-5 ${tone}`} />;
    case 'doc':
    default:
      return <FileCheck2 className={`w-5 h-5 ${tone}`} />;
  }
}

export default function LocaleHomePage() {
  const pathname = usePathname();
  const { locale } = useLanguage();
  const [savedLocale, setSavedLocale] = useState<SupportedLocale | null>(null);

  useEffect(() => {
    try {
      const fromStorage =
        window.localStorage.getItem('fatura_locale') || window.localStorage.getItem('locale');
      if (fromStorage && fromStorage in CONTENT) {
        setSavedLocale(fromStorage as SupportedLocale);
      }
    } catch {
      // ignore storage errors
    }
  }, [pathname, locale]);

  const pathLocale = pathname?.split('/')[1] as SupportedLocale | undefined;
  const activeLocale: SupportedLocale =
    pathLocale && pathLocale in CONTENT
      ? pathLocale
      : locale && locale in CONTENT
      ? (locale as SupportedLocale)
      : savedLocale && savedLocale in CONTENT
      ? savedLocale
      : 'en';

  const copy = CONTENT[activeLocale];
  const isRtl = activeLocale === 'ar' || activeLocale === 'ku';

  return (
    <div
      dir={isRtl ? 'rtl' : 'ltr'}
      className="min-h-screen bg-[#f7f6f2] dark:bg-[#08121c] text-[#0b1b2b] dark:text-[#eef3f7] selection:bg-teal-500/20"
    >
      {/* Editorial Split Hero */}
      <section className="relative overflow-hidden border-b border-[#e5e3dc] dark:border-[#1c2d3d] bg-gradient-to-b from-[#eef7f4] via-[#f4f7f5] to-[#f7f6f2] dark:from-[#0b1a26] dark:via-[#0a1621] dark:to-[#08121c] pt-10 pb-16 sm:pt-14 sm:pb-20">
        <div className="pointer-events-none absolute -top-32 right-0 h-[420px] w-[420px] rounded-full bg-teal-400/15 blur-3xl" />

        <div className="relative max-w-6xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Left Narrative & Web App Actions */}
          <div className="lg:col-span-6 space-y-6">
            <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full bg-white/90 dark:bg-[#0f1d2b] border border-[#e5e3dc] dark:border-[#1c2d3d] text-xs sm:text-sm font-semibold text-[#5b6b7a] dark:text-[#93a4b3] shadow-2xs">
              <span className="h-2 w-2 rounded-full bg-teal-500 ring-4 ring-teal-500/20" />
              <span>{copy.tag}</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold tracking-tight leading-[1.08]">
              {copy.headlineStart}
              <span className="text-[#0f7b6c] dark:text-[#2dd4bf]">{copy.headlineAccent}</span>
              {copy.headlineEnd}
            </h1>

            <p className="text-base sm:text-lg leading-relaxed text-[#5b6b7a] dark:text-[#93a4b3] max-w-xl">
              {copy.lead}
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-3">
              <Link
                href={`/${activeLocale}/dashboard`}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#0f7b6c] hover:bg-[#0c6659] dark:bg-[#14b8a6] dark:hover:bg-[#0d9488] dark:text-[#04211d] text-white text-sm sm:text-base font-bold shadow-lg shadow-teal-900/10 transition"
              >
                <span>{copy.primaryCta}</span>
                <ArrowRight className={`w-4 h-4 ${isRtl ? 'rotate-180' : ''}`} />
              </Link>

              <Link
                href={`/${activeLocale}/dashboard`}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl bg-[#0b1b2b] hover:bg-[#132c45] dark:bg-white/10 dark:hover:bg-white/15 text-white text-sm sm:text-base font-semibold transition"
              >
                <LayoutDashboard className="w-4 h-4 text-teal-300" />
                <span>{copy.webAppCta}</span>
              </Link>

              <Link
                href="/pricing"
                className="inline-flex items-center justify-center px-4 py-3 rounded-xl border border-[#e5e3dc] dark:border-[#1c2d3d] bg-white dark:bg-[#0f1d2b] hover:border-[#0f7b6c] dark:hover:border-[#2dd4bf] text-sm sm:text-base font-semibold transition"
              >
                {copy.pricingCta}
              </Link>
            </div>

            <div className="pt-2 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs sm:text-sm font-medium text-[#5b6b7a] dark:text-[#93a4b3]">
              {copy.proofItems.map((item) => (
                <span key={item} className="inline-flex items-center gap-1.5">
                  <CheckCircle2 className="w-4 h-4 text-[#0f7b6c] dark:text-[#2dd4bf] shrink-0" />
                  <span>{item}</span>
                </span>
              ))}
            </div>
          </div>

          {/* Right Live Invoice & Web App Card */}
          <div className="lg:col-span-6 relative">
            <div className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1d2b] border border-[#e5e3dc] dark:border-[#1c2d3d] text-xs font-semibold shadow-md mb-3 lg:mb-0 lg:absolute lg:-top-4 lg:right-2 z-10">
              <Sparkles className="w-3.5 h-3.5 text-teal-600 dark:text-teal-300" />
              <span>{copy.mockBadgeLabel}</span>
            </div>

            <div className="rounded-3xl border border-[#e5e3dc] dark:border-[#1c2d3d] bg-white dark:bg-[#0f1d2b] p-6 sm:p-7 shadow-xl shadow-slate-900/5 dark:shadow-black/30">
              <div className="flex items-start justify-between gap-3 pb-4 border-b border-dashed border-[#e5e3dc] dark:border-[#1c2d3d]">
                <div>
                  <div className="text-xs font-bold tracking-wider uppercase text-[#5b6b7a] dark:text-[#93a4b3]">
                    {copy.mockInvoiceLabel}
                  </div>
                  <div className="mt-1 text-xl sm:text-2xl font-extrabold tracking-tight">
                    {copy.mockTotalValue}
                  </div>
                </div>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-teal-500/15 text-[#0f7b6c] dark:text-[#2dd4bf]">
                  {copy.mockTopBadge}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-4 py-4 border-b border-dashed border-[#e5e3dc] dark:border-[#1c2d3d] text-xs">
                <div>
                  <span className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockFromLabel}</span>
                  <div className="font-bold text-sm mt-0.5">{copy.mockFromCompany}</div>
                  <div className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockFromId}</div>
                </div>
                <div>
                  <span className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockToLabel}</span>
                  <div className="font-bold text-sm mt-0.5">{copy.mockToCompany}</div>
                  <div className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockToId}</div>
                </div>
              </div>

              <div className="divide-y divide-[#e5e3dc]/70 dark:divide-[#1c2d3d] text-xs sm:text-sm">
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockLine1}</span>
                  <span className="font-semibold">{copy.mockLine1Amount}</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockLine2}</span>
                  <span className="font-semibold">{copy.mockLine2Amount}</span>
                </div>
                <div className="flex items-center justify-between py-2.5">
                  <span className="text-[#5b6b7a] dark:text-[#93a4b3]">{copy.mockVatRow}</span>
                  <span className="font-semibold text-[#0f7b6c] dark:text-[#2dd4bf]">
                    {copy.mockVatAmount}
                  </span>
                </div>
              </div>

              <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-[#0b1b2b] dark:bg-[#050c13] text-white px-4 py-3.5">
                <div>
                  <div className="text-[11px] text-slate-300">{copy.mockTotalMeta}</div>
                  <div className="text-lg sm:text-xl font-extrabold tracking-tight">
                    {copy.mockTotalValue}
                  </div>
                </div>
                <Link
                  href={`/${activeLocale}/dashboard`}
                  className="px-3.5 py-2 rounded-xl bg-teal-500 hover:bg-teal-400 text-[#04211d] text-xs sm:text-sm font-bold transition shrink-0"
                >
                  {copy.mockActionLabel}
                </Link>
              </div>
            </div>

            <div className="mt-3 inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-white dark:bg-[#0f1d2b] border border-[#e5e3dc] dark:border-[#1c2d3d] text-xs font-semibold shadow-sm">
              <Building2 className="w-3.5 h-3.5 text-teal-600 dark:text-teal-300" />
              <span>{copy.mockBottomBadge}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Capability Strip */}
      <div className="border-b border-[#e5e3dc] dark:border-[#1c2d3d] bg-white/60 dark:bg-[#0f1d2b]/50 py-5">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-center gap-x-8 gap-y-2.5 text-xs sm:text-sm font-semibold text-[#5b6b7a] dark:text-[#93a4b3]">
          {copy.stripItems.map((label) => (
            <span key={label}>{label}</span>
          ))}
        </div>
      </div>

      {/* Bento Grid Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 sm:py-20">
        <div className="max-w-2xl space-y-3">
          <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#0f7b6c] dark:text-[#2dd4bf]">
            {copy.eyebrow}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            {copy.bentoTitle}
          </h2>
          <p className="text-base text-[#5b6b7a] dark:text-[#93a4b3]">{copy.bentoSubtitle}</p>
        </div>

        <div className="mt-10 grid grid-cols-1 md:grid-cols-6 gap-5">
          {copy.bentoCards.map((card) => {
            const isDark = card.span === 'darkWide';
            const spanClass =
              card.span === 'darkWide'
                ? 'md:col-span-4 bg-[#0b1b2b] dark:bg-[#050c13] text-white border-[#0b1b2b] dark:border-[#1c2d3d]'
                : card.span === 'half'
                ? 'md:col-span-3 bg-white dark:bg-[#0f1d2b] border-[#e5e3dc] dark:border-[#1c2d3d]'
                : 'md:col-span-2 bg-white dark:bg-[#0f1d2b] border-[#e5e3dc] dark:border-[#1c2d3d]';

            return (
              <div
                key={card.title}
                className={`rounded-3xl border p-6 sm:p-7 transition hover:-translate-y-0.5 hover:border-teal-500/50 ${spanClass}`}
              >
                <div
                  className={`w-11 h-11 rounded-2xl flex items-center justify-center mb-4 ${
                    isDark ? 'bg-white/10' : 'bg-teal-500/10'
                  }`}
                >
                  <CardGlyph kind={card.icon} isDark={isDark} />
                </div>

                <h3 className="text-lg font-bold tracking-tight mb-2">{card.title}</h3>
                <p
                  className={`text-sm leading-relaxed ${
                    isDark ? 'text-slate-300' : 'text-[#5b6b7a] dark:text-[#93a4b3]'
                  }`}
                >
                  {card.description}
                </p>

                {card.showVatPills && (
                  <div className="mt-5 flex flex-wrap gap-2">
                    {['25%', '15%', '12%', '6%', '0%'].map((rate, idx) => (
                      <span
                        key={rate}
                        className={`px-3 py-1 rounded-full text-xs font-bold ${
                          idx === 0
                            ? 'bg-teal-400 text-[#04211d]'
                            : 'bg-white/10 text-slate-100'
                        }`}
                      >
                        {rate}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </section>

      {/* Three-Step Workflow */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16 sm:pb-20">
        <div className="max-w-2xl space-y-2 mb-10">
          <div className="text-xs font-bold tracking-[0.14em] uppercase text-[#0f7b6c] dark:text-[#2dd4bf]">
            {copy.stepsEyebrow}
          </div>
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight leading-tight">
            {copy.stepsTitle}
          </h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {copy.steps.map((step, index) => (
            <div
              key={step.title}
              className="rounded-3xl border border-[#e5e3dc] dark:border-[#1c2d3d] bg-white dark:bg-[#0f1d2b] p-7"
            >
              <div className="font-serif text-4xl font-semibold text-teal-600 dark:text-teal-300 mb-3">
                0{index + 1}
              </div>
              <h3 className="text-lg font-bold mb-2">{step.title}</h3>
              <p className="text-sm leading-relaxed text-[#5b6b7a] dark:text-[#93a4b3]">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* Closing CTA Banner */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 pb-16">
        <div className="rounded-3xl bg-gradient-to-br from-[#0b1b2b] via-[#0d3533] to-[#0f4f49] text-white px-6 py-12 sm:px-12 text-center shadow-xl">
          <h2 className="font-serif text-3xl sm:text-4xl font-semibold tracking-tight max-w-2xl mx-auto">
            {copy.ctaTitle}
          </h2>
          <p className="mt-3 text-sm sm:text-base text-slate-200 max-w-xl mx-auto">
            {copy.ctaSubtitle}
          </p>
          <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
            <Link
              href={`/${activeLocale}/dashboard`}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-teal-400 hover:bg-teal-300 text-[#04211d] text-sm sm:text-base font-bold transition"
            >
              <AppWindow className="w-4 h-4" />
              <span>{copy.ctaPrimary}</span>
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center justify-center px-5 py-3 rounded-xl border border-white/30 hover:bg-white/10 text-white text-sm sm:text-base font-semibold transition"
            >
              {copy.ctaWebApp}
            </Link>
          </div>
        </div>
      </section>

      {/* Clean Footer */}
      <footer className="border-t border-[#e5e3dc] dark:border-[#1c2d3d] py-8 text-xs sm:text-sm text-[#5b6b7a] dark:text-[#93a4b3]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
          <span>{copy.footerNote}</span>
          <div className="flex flex-wrap items-center gap-5 font-medium">
            <Link href={`/${activeLocale}/dashboard`} className="hover:text-[#0b1b2b] dark:hover:text-white">
              {copy.webAppCta}
            </Link>
            <Link href="/dashboard/clients" className="hover:text-[#0b1b2b] dark:hover:text-white">
              {activeLocale === 'sv' ? 'Kunder' : activeLocale === 'ar' ? 'العملاء' : activeLocale === 'ku' ? 'کڕیاران' : 'Clients'}
            </Link>
            <Link href="/pricing" className="hover:text-[#0b1b2b] dark:hover:text-white">
              {copy.pricingCta}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
}


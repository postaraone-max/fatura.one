import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { Providers } from './providers';
import SupportFooter from '@/components/SupportFooter';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Fatura.one — Free Offline PDF Invoice Generator | EN, SV, AR, KU',
  description: 'Create professional B2B VAT invoices in seconds—even offline. Export clean PDFs with QR codes and share via WhatsApp in English, Swedish, Arabic, and Kurdish.',
  manifest: '/manifest.webmanifest',
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className={inter.className}>
        <LanguageProvider>
          <Providers>
            <div className="min-h-screen flex flex-col">
              <div className="flex-1">{children}</div>
              <SupportFooter />
            </div>
          </Providers>
        </LanguageProvider>
      </body>
    </html>
  );
}


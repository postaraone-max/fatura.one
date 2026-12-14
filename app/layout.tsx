import type { Metadata } from 'next';
import { Inter } from 'next/font/google';
import './globals.css';
import { LanguageProvider } from '@/context/LanguageContext';
import { Providers } from './providers';
import SupportFooter from '@/components/SupportFooter';

const inter = Inter({ subsets: ['latin'] });

export const metadata: Metadata = {
  title: 'Fatura.one - Invoice Management',
  description: 'Create and manage invoices easily',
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
